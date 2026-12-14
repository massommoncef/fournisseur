<?php

namespace App\Http\Controllers;

use App\Enums\LotPart;
use App\Enums\ProcurementState;
use App\Enums\ProcurementType;
use App\Enums\SupplierCategory;
use App\Enums\SupplierStatus;
use App\Models\Procurement;
use App\Models\Supplier;
use App\Models\SupplierDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        // Le profil Agent n'a pas accès aux tableaux de bord (matrice des droits).
        if ($request->user()->cannot('view-dashboard')) {
            return to_route('suppliers.index');
        }

        $alerts = SupplierDocument::needingAttention()
            ->whereHas('supplier', fn ($query) => $query->where('status', '!=', SupplierStatus::Archived))
            ->with('supplier:id,name')
            ->orderBy('expires_at')
            ->get();

        $statusCounts = Supplier::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        $openSuppliers = Supplier::query()
            ->whereIn('status', [SupplierStatus::Active, SupplierStatus::Pending])
            ->with(['documents:id,supplier_id,type,replaced_at', 'lots:id,requires_equipment_list'])
            ->get(['id', 'category']);

        $engagements = Procurement::query()->where('state', '!=', ProcurementState::Cancelled)
            ->selectRaw('type, count(*) as total, sum(amount) as amount')->groupBy('type')->get()->keyBy(fn ($row) => $row->type->value);

        return Inertia::render('dashboard', [
            'stats' => [
                'active' => (int) ($statusCounts[SupplierStatus::Active->value] ?? 0),
                'pending' => (int) ($statusCounts[SupplierStatus::Pending->value] ?? 0),
                'expired' => $alerts->filter(fn (SupplierDocument $document) => $document->validity() === 'expired')->count(),
                'expiring' => $alerts->filter(fn (SupplierDocument $document) => $document->validity() === 'expiring')->count(),
                'incomplete' => $openSuppliers->filter(fn (Supplier $supplier) => $supplier->missingDocumentTypes() !== [])->count(),
                'amount' => (float) Procurement::sum('amount'),
                // Engagements en cours dont la date prévue est dépassée (à relancer).
                'engagements_overdue' => Procurement::query()->whereNull('completed_at')
                    ->where('state', '!=', ProcurementState::Cancelled)->whereDate('due_at', '<', today())->count(),
                // Fournisseurs dont la présélection COPEO expire dans les 90 jours ou a expiré.
                'preselection_expiring' => Supplier::query()
                    ->where('status', SupplierStatus::Active)
                    ->whereNotNull('preselected_at')
                    ->whereDate('preselected_at', '<=', today()->addDays(90)->subYears(SupplierCategory::PRESELECTION_YEARS))
                    ->count(),
            ],
            // Engagements par type : bons de commande, consultations, marchés.
            'engagements' => collect(ProcurementType::cases())->map(fn (ProcurementType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
                'count' => (int) ($engagements[$type->value]->total ?? 0),
                'amount' => (float) ($engagements[$type->value]->amount ?? 0),
            ]),
            'statuses' => collect(SupplierStatus::cases())->map(fn (SupplierStatus $status) => [
                'value' => $status->value,
                'label' => $status->label(),
                'total' => (int) ($statusCounts[$status->value] ?? 0),
            ]),
            'alerts' => $alerts->take(8)->map(fn (SupplierDocument $document) => [
                'id' => $document->id,
                'type' => $document->type,
                'expires_at' => $document->expires_at->toDateString(),
                'validity' => $document->validity(),
                'supplier' => $document->supplier->only('id', 'name'),
            ])->values(),
            'topSuppliers' => Supplier::query()
                ->withSum(['procurements' => fn ($query) => $query->where('state', '!=', ProcurementState::Cancelled)], 'amount')
                ->orderByDesc('procurements_sum_amount')
                ->limit(8)
                ->get(['id', 'name'])
                ->filter(fn (Supplier $supplier) => $supplier->procurements_sum_amount > 0)
                ->map(fn (Supplier $supplier) => [
                    'id' => $supplier->id,
                    'name' => $supplier->name,
                    'amount' => (float) $supplier->procurements_sum_amount,
                ])->values(),
            // Données des graphiques du bas de page : mis en commentaire avec les graphiques de resources/js/pages/dashboard.tsx.
            // 'analytics' => $this->analytics(),
        ]);
    }

    /**
     * Données des graphiques : évolution mensuelle, délais, qualité, domaines de travail, état des documents.
     *
     * @return array<string, mixed>
     */
    private function analytics(): array
    {
        $engagements = Procurement::query()->where('state', '!=', ProcurementState::Cancelled)
            ->get(['id', 'type', 'amount', 'awarded_at', 'due_at', 'completed_at', 'quality_rating', 'state']);

        // 12 derniers mois, mois en cours compris ; un mois sans engagement apparaît à zéro.
        $start = today()->startOfMonth()->subMonths(11);
        $months = collect(range(0, 11))->map(function (int $offset) use ($start, $engagements) {
            $month = $start->addMonths($offset);
            $inMonth = $engagements->filter(fn (Procurement $p) => $p->awarded_at?->format('Y-m') === $month->format('Y-m'));
            $row = ['month' => $month->format('Y-m'), 'label' => $month->locale('fr')->translatedFormat('M y')];
            foreach (ProcurementType::cases() as $type) {
                $ofType = $inMonth->where('type', $type);
                $row[$type->value.'_amount'] = (float) $ofType->sum('amount');
                $row[$type->value.'_count'] = $ofType->count();
            }

            return $row;
        });

        $timeliness = $engagements->countBy(fn (Procurement $p) => $p->timeliness());

        // Les 8 lots qui comptent le plus de fournisseurs actifs (avec leur domaine de travail).
        $lots = DB::table('lot_supplier')
            ->join('lots', 'lots.id', '=', 'lot_supplier.lot_id')
            ->join('suppliers', 'suppliers.id', '=', 'lot_supplier.supplier_id')
            ->where('suppliers.status', SupplierStatus::Active->value)
            ->groupBy('lots.id', 'lots.number', 'lots.name', 'lots.part')
            ->orderByDesc('total')
            ->orderBy('lots.number')
            ->limit(8)
            ->get(['lots.id', 'lots.number', 'lots.name', 'lots.part', DB::raw('count(distinct lot_supplier.supplier_id) as total')]);

        $documents = SupplierDocument::query()->whereNull('replaced_at')
            ->whereHas('supplier', fn ($query) => $query->where('status', '!=', SupplierStatus::Archived))
            ->get(['id', 'expires_at'])
            ->countBy(fn (SupplierDocument $document) => $document->validity());

        return [
            'months' => $months->values(),
            'types' => ProcurementType::options(),
            'timeliness' => [
                ['key' => 'on_time', 'label' => 'Achevés dans les délais', 'value' => $timeliness['on_time'] ?? 0],
                ['key' => 'late', 'label' => 'Achevés en retard', 'value' => $timeliness['late'] ?? 0],
                ['key' => 'overdue', 'label' => 'En retard, non réceptionnés', 'value' => $timeliness['overdue'] ?? 0],
                ['key' => 'running', 'label' => 'En cours', 'value' => $timeliness['running'] ?? 0],
            ],
            'quality' => collect(Procurement::QUALITY_LABELS)->map(fn (string $label, int $rating) => [
                'rating' => $rating,
                'label' => $label,
                'value' => $engagements->where('quality_rating', $rating)->count(),
            ])->values(),
            'average_quality' => $engagements->whereNotNull('quality_rating')->avg('quality_rating'),
            'lots' => $lots->map(fn ($lot) => [
                'key' => (string) $lot->id,
                'label' => sprintf('Lot %02d', $lot->number),
                'name' => $lot->name,
                'domain' => LotPart::tryFrom((string) $lot->part)?->label(),
                'value' => (int) $lot->total,
            ])->values(),
            'documents' => [
                ['key' => 'valid', 'label' => 'Valides', 'value' => $documents['valid'] ?? 0],
                ['key' => 'permanent', 'label' => 'Sans expiration', 'value' => $documents['permanent'] ?? 0],
                ['key' => 'expiring', 'label' => 'Expirent sous 30 jours', 'value' => $documents['expiring'] ?? 0],
                ['key' => 'expired', 'label' => 'Expirés', 'value' => $documents['expired'] ?? 0],
            ],
        ];
    }
}
