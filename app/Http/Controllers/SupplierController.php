<?php

namespace App\Http\Controllers;

use App\Enums\BusinessType;
use App\Enums\LotPart;
use App\Enums\ProcurementState;
use App\Enums\ProcurementType;
use App\Enums\SupplierCategory;
use App\Enums\SupplierStatus;
use App\Http\Requests\SupplierRequest;
use App\Models\ActivityLog;
use App\Models\Lot;
use App\Models\Procurement;
use App\Models\Supplier;
use App\Models\SupplierDocument;
use App\Support\PrequalificationGrid;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SupplierController extends Controller
{
    /**
     * Tris proposés dans la liste. Seules ces clés sont acceptées : la colonne n'est jamais lue depuis la requête.
     */
    private const SORTS = [
        'name' => ['name', 'asc'],
        'code' => ['code', 'asc'],
        'recent' => ['created_at', 'desc'],
        'amount' => ['procurements_sum_amount', 'desc'],
    ];

    public function index(Request $request): Response
    {
        $filters = array_filter(
            array_map(
                fn ($value) => is_string($value) ? mb_substr(trim($value), 0, 100) : null,
                $request->only('search', 'status', 'domain', 'lot', 'wilaya', 'documents', 'sort'),
            ),
            fn ($value) => $value !== null && $value !== '',
        );
        $lotId = filter_var($filters['lot'] ?? null, FILTER_VALIDATE_INT) ?: null;
        [$sortColumn, $sortDirection] = self::SORTS[$filters['sort'] ?? 'name'] ?? self::SORTS['name'];

        // Filtres communs à la liste et aux compteurs par statut (le statut lui-même mis à part).
        $filtered = fn () => Supplier::query()
            ->when($filters['search'] ?? null, fn ($query, string $search) => $query->search($search))
            ->when(LotPart::tryFrom($filters['domain'] ?? ''), fn ($query, LotPart $domain) => $query->inDomain($domain))
            ->when($lotId, fn ($query, int $id) => $query->whereHas('lots', fn ($lots) => $lots->whereKey($id)))
            ->when($filters['wilaya'] ?? null, fn ($query, string $wilaya) => $query->where('wilaya', $wilaya))
            ->when(($filters['documents'] ?? null) === 'attention', fn ($query) => $query->whereHas('documents', fn ($documents) => $documents->needingAttention()))
            ->when(($filters['documents'] ?? null) === 'ok', fn ($query) => $query->whereDoesntHave('documents', fn ($documents) => $documents->needingAttention()));

        $statusCounts = $filtered()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $suppliers = $filtered()
            ->when(SupplierStatus::tryFrom($filters['status'] ?? ''), fn ($query, SupplierStatus $status) => $query->where('status', $status))
            ->with('lots:id,number,name,part')
            ->withSum('procurements', 'amount')
            ->withCount(['documents as attention_documents_count' => fn ($query) => $query->needingAttention()])
            ->orderBy($sortColumn, $sortDirection)
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Supplier $supplier) => [
                'id' => $supplier->id,
                'code' => $supplier->code,
                'name' => $supplier->name,
                'tax_id' => $supplier->tax_id,
                // Fournisseur étranger : le pays remplace la wilaya.
                'wilaya' => $supplier->isNational() ? $supplier->wilaya : $supplier->country,
                'activity' => $supplier->activity,
                'domains' => array_map(fn (LotPart $domain) => $domain->label(), $supplier->domains()),
                'lots' => $supplier->lots->sortBy('number')->map->label()->values(),
                'status' => $supplier->status->value,
                'status_label' => $supplier->status->label(),
                'amount' => (float) $supplier->procurements_sum_amount,
                'attention_documents' => $supplier->attention_documents_count,
            ]);

        return Inertia::render('suppliers/index', [
            'suppliers' => $suppliers,
            'filters' => (object) $filters,
            'statuses' => $this->statusOptions(),
            'statusCounts' => (object) $statusCounts->map(fn ($total) => (int) $total)->all(),
            'domains' => LotPart::options(),
            'lots' => Lot::query()->ordered()->get(['id', 'number', 'name'])->map(fn (Lot $lot) => ['value' => (string) $lot->id, 'label' => $lot->label()]),
            'wilayas' => Supplier::query()->whereNotNull('wilaya')->where('wilaya', '!=', '')->distinct()->orderBy('wilaya')->pluck('wilaya'),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('manage-suppliers');

        return Inertia::render('suppliers/create', $this->formOptions());
    }

    public function store(SupplierRequest $request): RedirectResponse
    {
        $supplier = DB::transaction(function () use ($request) {
            $supplier = Supplier::create([...$request->supplierAttributes(), 'created_by' => $request->user()->id]);
            $supplier->lots()->sync($request->lotIds());

            return $supplier;
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => "Fournisseur {$supplier->code} créé. Il attend la validation d'un responsable."]);

        return to_route('suppliers.show', $supplier);
    }

    public function show(Request $request, Supplier $supplier): Response
    {
        $supplier->load([
            'creator:id,name',
            'lots:id,number,part,name,requires_equipment_list',
            'documents' => fn ($query) => $query->with('uploader:id,name')->orderByRaw('replaced_at is not null')->latest('id'),
            'procurements' => fn ($query) => $query->latest('awarded_at')->latest('id'),
        ]);

        return Inertia::render('suppliers/show', [
            'supplier' => [
                ...$supplier->only(
                    'id', 'code', 'name', 'legal_form', 'trade_register', 'tax_id', 'statistical_id', 'tax_article',
                    'address', 'wilaya', 'country', 'phone', 'fax', 'email', 'activity', 'status_reason',
                    'contact_name', 'contact_title', 'contact_phone', 'contact_email', 'observation', 'preselection_reference',
                    'qualification_class', 'staff_count', 'equipment_count',
                ),
                'share_capital' => $supplier->share_capital === null ? null : (float) $supplier->share_capital,
                'average_revenue' => $supplier->average_revenue === null ? null : (float) $supplier->average_revenue,
                'business_type' => $supplier->business_type?->value,
                'business_type_label' => $supplier->business_type?->label(),
                'is_national' => $supplier->isNational(),
                'preselection_score' => $supplier->preselection_score === null ? null : (float) $supplier->preselection_score,
                'status' => $supplier->status->value,
                'status_label' => $supplier->status->label(),
                'domains' => array_map(fn (LotPart $domain) => $domain->label(), $supplier->domains()),
                'founded_at' => $supplier->founded_at?->toDateString(),
                'years_of_existence' => $supplier->yearsOfExistence(),
                'meets_existence_requirement' => $supplier->meetsExistenceRequirement(),
                'preselection_status' => $supplier->preselectionStatus(),
                'preselected_at' => $supplier->preselected_at?->toDateString(),
                'preselection_expires_at' => $supplier->preselectionExpiresAt()?->toDateString(),
                'lots' => $supplier->lots->sortBy([['number', 'asc'], ['name', 'asc']])
                    ->map(fn (Lot $lot) => ['id' => $lot->id, 'name' => $lot->label()])->values(),
                'creator' => $supplier->creator?->name,
                'created_at' => $supplier->created_at->toDateString(),
                'deletable' => $supplier->status === SupplierStatus::Pending
                    && $supplier->documents->isEmpty()
                    && $supplier->procurements->isEmpty(),
            ],
            'documents' => $supplier->documents->map(fn (SupplierDocument $document) => [
                'id' => $document->id,
                'type' => $document->type,
                'original_name' => $document->original_name,
                'issued_at' => $document->issued_at?->toDateString(),
                'expires_at' => $document->expires_at?->toDateString(),
                'validity' => $document->validity(),
                'replaced' => $document->replaced_at !== null,
                'uploader' => $document->uploader?->name,
            ]),
            'requiredDocuments' => $supplier->requiredDocumentTypes(),
            'grids' => PrequalificationGrid::evaluate($supplier),
            'minScore' => PrequalificationGrid::MIN_SCORE,
            'missingDocuments' => $supplier->missingDocumentTypes(),
            // Pièces du dossier de préqualification COPEO (facultatif) encore absentes.
            'missingPrequalificationDocuments' => $supplier->missingPrequalificationDocumentTypes(),
            'procurements' => $supplier->procurements->map(fn (Procurement $procurement) => ProcurementController::present($procurement)),
            // Synthèse de l'historique : nombre et montant par type, respect des délais, qualité moyenne.
            'engagementSummary' => $this->engagementSummary($supplier),
            'qualityLabels' => Procurement::QUALITY_LABELS,
            'totalAmount' => (float) $supplier->procurements->sum('amount'),
            'documentTypes' => SupplierDocument::TYPES,
            'procurementTypes' => ProcurementType::options(),
            'procurementStates' => collect(ProcurementState::cases())->map(fn ($state) => ['value' => $state->value, 'label' => $state->label()]),
            'statuses' => $this->statusOptions(),
            'history' => $request->user()->can('view-activity')
                ? ActivityLog::query()
                    ->where('subject_type', 'Supplier')
                    ->where('subject_id', $supplier->id)
                    ->with('user:id,name')
                    ->latest('id')
                    ->limit(5)
                    ->get()
                    ->map(fn (ActivityLog $log) => [
                        'id' => $log->id,
                        'action' => $log->action,
                        'user' => $log->user?->name,
                        'created_at' => $log->created_at->toIso8601String(),
                    ])
                : [],
        ]);
    }

    public function edit(Supplier $supplier): Response
    {
        Gate::authorize('manage-suppliers');

        return Inertia::render('suppliers/edit', [
            ...$this->formOptions($supplier),
            'supplier' => [
                ...$supplier->only(
                    'id', 'code', 'name', 'legal_form', 'trade_register', 'tax_id', 'statistical_id', 'tax_article',
                    'address', 'wilaya', 'country', 'phone', 'fax', 'email', 'activity', 'contact_name', 'contact_title',
                    'contact_phone', 'contact_email', 'observation', 'qualification_class', 'staff_count', 'equipment_count',
                ),
                'share_capital' => $supplier->share_capital,
                'average_revenue' => $supplier->average_revenue,
                'business_type' => $supplier->business_type?->value,
                'founded_at' => $supplier->founded_at?->toDateString(),
                'lots' => $supplier->lots()->pluck('lots.id'),
            ],
        ]);
    }

    public function update(SupplierRequest $request, Supplier $supplier): RedirectResponse
    {
        $attributes = $request->supplierAttributes();

        // Un numéro effacé garde la valeur existante : le numéro fournisseur ne disparaît jamais.
        if (($attributes['code'] ?? null) === null) {
            unset($attributes['code']);
        }

        DB::transaction(function () use ($supplier, $attributes, $request) {
            $supplier->update($attributes);
            $supplier->lots()->sync($request->lotIds());
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fiche mise à jour.']);

        return to_route('suppliers.show', $supplier);
    }

    public function updateStatus(Request $request, Supplier $supplier): RedirectResponse
    {
        Gate::authorize('change-supplier-status');

        $validated = $request->validate([
            'status' => ['required', Rule::enum(SupplierStatus::class)],
            'status_reason' => ['required', 'string', 'max:255'],
        ]);

        $supplier->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Statut mis à jour.']);

        return to_route('suppliers.show', $supplier);
    }

    /**
     * Enregistre la décision de la COPEO (facultative depuis le 29/11/2026) : présélection valable deux ans
     * Les critères du cahier des charges sont vérifiés avant : entreprise nationale ou de droit
     * algérien (article 05), trois ans d'existence, dossier complet et note technique d'au moins 30/100 (article 18).
     */
    public function updatePreselection(Request $request, Supplier $supplier): RedirectResponse
    {
        Gate::authorize('record-preselection');

        $validated = $request->validate([
            'preselected_at' => ['required', 'date', 'before_or_equal:today'],
            'preselection_reference' => ['required', 'string', 'max:100'],
            'preselection_score' => ['required', 'numeric', 'between:0,100'],
        ], [
            'preselected_at.before_or_equal' => 'La date de la décision ne peut pas être dans le futur.',
        ]);

        $supplier->load('lots', 'documents');

        $problems = array_filter([
            $supplier->status !== SupplierStatus::Active ? 'Le fournisseur doit être actif.' : null,
            ! $supplier->isNational()
                ? "Seules les entreprises nationales et les sociétés de droit algérien sont admises à la préqualification (article 05 du cahier des charges) : ce fournisseur est enregistré en {$supplier->country}."
                : null,
            (float) $validated['preselection_score'] < PrequalificationGrid::MIN_SCORE
                ? 'Note technique inférieure à '.PrequalificationGrid::MIN_SCORE.'/100 : le soumissionnaire n\'est pas retenu (article 18 du cahier des charges).'
                : null,
            ! $supplier->meetsExistenceRequirement()
                ? 'Le fournisseur doit avoir au moins '.SupplierCategory::MIN_YEARS_OF_EXISTENCE." ans d'existence (renseignez la date de création)."
                : null,
            $supplier->missingPrequalificationDocumentTypes() !== []
                ? 'Dossier incomplet : '.implode(', ', $supplier->missingPrequalificationDocumentTypes()).'.'
                : null,
        ]);

        if ($problems !== []) {
            throw ValidationException::withMessages(['preselection' => implode(' ', $problems)]);
        }

        $supplier->update($validated);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Présélection COPEO enregistrée, valable jusqu\'au '.$supplier->preselectionExpiresAt()->format('d/m/Y').'.']);

        return to_route('suppliers.show', $supplier);
    }

    public function destroy(Supplier $supplier): RedirectResponse
    {
        Gate::authorize('delete-suppliers');

        if (! $supplier->isDeletable()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Seule une fiche en attente, sans document ni engagement, peut être supprimée. Archivez plutôt ce fournisseur.']);

            return to_route('suppliers.show', $supplier);
        }

        $supplier->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "La fiche « {$supplier->name} » a été supprimée."]);

        return to_route('suppliers.index');
    }

    /**
     * Synthèse des engagements du fournisseur (bons de commande, consultations, marchés).
     *
     * @return array<string, mixed>
     */
    private function engagementSummary(Supplier $supplier): array
    {
        $engagements = $supplier->procurements->where('state', '!=', ProcurementState::Cancelled);
        $measured = $engagements->filter(fn (Procurement $p) => in_array($p->timeliness(), ['on_time', 'late', 'overdue'], true));
        $rated = $engagements->whereNotNull('quality_rating');

        return [
            'by_type' => collect(ProcurementType::cases())->map(fn (ProcurementType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
                'count' => $engagements->where('type', $type)->count(),
                'amount' => (float) $engagements->where('type', $type)->sum('amount'),
            ])->values(),
            'count' => $engagements->count(),
            'amount' => (float) $engagements->sum('amount'),
            'on_time' => $measured->filter(fn (Procurement $p) => $p->timeliness() === 'on_time')->count(),
            'measured' => $measured->count(),
            'average_quality' => $rated->isNotEmpty() ? round((float) $rated->avg('quality_rating'), 1) : null,
            'rated' => $rated->count(),
            'last_awarded_at' => $engagements->max('awarded_at')?->toDateString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(?Supplier $supplier = null): array
    {
        // Un lot désactivé reste proposé au fournisseur qui l'a déjà, pour ne pas le perdre à l'enregistrement.
        $lots = Lot::query()
            ->where(fn ($query) => $query->active()
                ->when($supplier, fn ($inner) => $inner->orWhereHas('suppliers', fn ($suppliers) => $suppliers->whereKey($supplier->id))))
            ->ordered()
            ->get(['id', 'number', 'name']);

        return [
            'businessTypes' => BusinessType::options(),
            'lotOptions' => $lots->map(fn (Lot $lot) => ['value' => (string) $lot->id, 'label' => $lot->label()]),
        ];
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (SupplierStatus $status) => ['value' => $status->value, 'label' => $status->label()],
            SupplierStatus::cases(),
        );
    }
}
