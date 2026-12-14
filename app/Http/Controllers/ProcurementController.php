<?php

namespace App\Http\Controllers;

use App\Enums\ProcurementState;
use App\Enums\ProcurementType;
use App\Enums\SupplierStatus;
use App\Models\ActivityLog;
use App\Models\Procurement;
use App\Models\Supplier;
use App\Support\PrivateUpload;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProcurementController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = array_filter($request->only('search', 'type', 'execution'), fn ($value) => is_string($value) && $value !== '');

        return Inertia::render('procurements/index', [
            'filters' => (object) $filters,
            'types' => ProcurementType::options(),
            'executions' => [
                ['value' => 'running', 'label' => 'En cours'],
                ['value' => 'overdue', 'label' => 'En retard'],
                ['value' => 'done', 'label' => 'Achevées'],
            ],
            'qualityLabels' => Procurement::QUALITY_LABELS,
            // Pour la saisie d'un engagement depuis cette page : liste des fournisseurs (hors archivés) et états possibles.
            'suppliers' => $request->user()->can('manage-suppliers')
                ? Supplier::query()
                    ->where('status', '!=', SupplierStatus::Archived->value)
                    ->orderBy('name')
                    ->get(['id', 'name'])
                    ->map(fn (Supplier $supplier) => ['value' => (string) $supplier->id, 'label' => $supplier->name])
                : [],
            'procurementStates' => collect(ProcurementState::cases())->map(fn ($state) => ['value' => $state->value, 'label' => $state->label()]),
            'procurements' => Procurement::query()
                ->with('supplier:id,name')
                ->when($filters['search'] ?? null, fn ($query, string $search) => $query->search($search))
                ->when(ProcurementType::tryFrom($filters['type'] ?? ''), fn ($query, ProcurementType $type) => $query->where('type', $type))
                ->when(($filters['execution'] ?? null) === 'running', fn ($query) => $query->whereNull('completed_at')->where('state', '!=', ProcurementState::Cancelled->value)
                    ->where(fn ($inner) => $inner->whereNull('due_at')->orWhereDate('due_at', '>=', today())))
                ->when(($filters['execution'] ?? null) === 'overdue', fn ($query) => $query->whereNull('completed_at')->where('state', '!=', ProcurementState::Cancelled->value)
                    ->whereDate('due_at', '<', today()))
                ->when(($filters['execution'] ?? null) === 'done', fn ($query) => $query->whereNotNull('completed_at'))
                ->latest('awarded_at')
                ->latest('id')
                ->paginate(10)
                ->withQueryString()
                ->through(fn (Procurement $procurement) => self::present($procurement)),
        ]);
    }

    public function store(Request $request, Supplier $supplier): RedirectResponse
    {
        Gate::authorize('manage-suppliers');

        $validated = $this->validated($request);
        $attributes = [...collect($validated)->except('document')->all(), 'created_by' => $request->user()->id];

        if ($request->hasFile('document')) {
            $upload = PrivateUpload::store($request->file('document'), "engagements/{$supplier->id}");
            $attributes['document_path'] = $upload['path'];
            $attributes['document_original_name'] = $upload['original_name'];
        }

        $supplier->procurements()->create($attributes);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Engagement enregistré.']);

        return back();
    }

    /**
     * Correction d'un engagement (type, référence, montant, dates…) ou ajout / remplacement de sa pièce jointe.
     */
    public function update(Request $request, Procurement $procurement): RedirectResponse
    {
        Gate::authorize('manage-suppliers');

        $validated = $this->validated($request);
        $attributes = collect($validated)->except('document')->all();

        if ($request->hasFile('document')) {
            $upload = PrivateUpload::store($request->file('document'), "engagements/{$procurement->supplier_id}");
            $attributes['document_path'] = $upload['path'];
            $attributes['document_original_name'] = $upload['original_name'];
        }

        $procurement->update($attributes);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Engagement mis à jour.']);

        return back();
    }

    /**
     * Téléchargement de la pièce jointe d'un engagement (bon de commande, contrat, PV…). Chaque téléchargement est tracé.
     */
    public function downloadDocument(Procurement $procurement): StreamedResponse
    {
        $response = PrivateUpload::download($procurement->document_path, $procurement->document_original_name);

        ActivityLog::record('downloaded', $procurement);

        return $response;
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'type' => ['required', Rule::enum(ProcurementType::class)],
            'reference' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['nullable', 'numeric', 'min:0', 'max:9999999999999999'],
            'awarded_at' => ['nullable', 'date'],
            'due_at' => ['nullable', 'date', 'after_or_equal:awarded_at'],
            'state' => ['required', Rule::enum(ProcurementState::class)],
            // Bon de commande, contrat, PV de réception… (PDF, JPG ou PNG, 10 Mo au plus)
            'document' => PrivateUpload::rules(required: false),
        ], [
            'due_at.after_or_equal' => 'La date prévue d\'achèvement ne peut pas précéder la date de l\'engagement.',
            'reference.required' => 'Indiquez la référence (n° de bon de commande, de consultation ou de marché).',
        ]);
    }

    /**
     * Réception de l'engagement : date réelle d'achèvement et appréciation de la prestation.
     * Ces informations alimentent la synthèse de la fiche fournisseur (respect des délais, qualité).
     */
    public function complete(Request $request, Procurement $procurement): RedirectResponse
    {
        Gate::authorize('manage-suppliers');

        if ($procurement->state === ProcurementState::Cancelled) {
            throw ValidationException::withMessages(['completed_at' => 'Une affaire annulée ne peut pas être réceptionnée.']);
        }

        $validated = $request->validate([
            'completed_at' => [
                'required', 'date', 'before_or_equal:today',
                ...($procurement->awarded_at ? ['after_or_equal:'.$procurement->awarded_at->toDateString()] : []),
            ],
            'due_at' => ['nullable', 'date', ...($procurement->awarded_at ? ['after_or_equal:'.$procurement->awarded_at->toDateString()] : [])],
            'quality_rating' => ['required', 'integer', 'between:1,5'],
            'completion_note' => ['nullable', 'string', 'max:255'],
        ], [
            'completed_at.before_or_equal' => 'La date d\'achèvement ne peut pas être dans le futur.',
            'completed_at.after_or_equal' => 'La date d\'achèvement ne peut pas précéder l\'attribution.',
            'quality_rating.required' => 'Donnez une appréciation de la prestation.',
        ]);

        $procurement->update([
            ...$validated,
            // Le délai prévu, s'il était déjà connu, n'est pas effacé par un champ laissé vide.
            'due_at' => $validated['due_at'] ?? $procurement->due_at,
            'state' => ProcurementState::Completed,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Réception enregistrée : la synthèse du fournisseur est mise à jour.']);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    public static function present(Procurement $procurement): array
    {
        return [
            'id' => $procurement->id,
            'type_label' => $procurement->type->label(),
            'reference' => $procurement->reference,
            'title' => $procurement->title,
            'amount' => $procurement->amount === null ? null : (float) $procurement->amount,
            'currency' => $procurement->currency,
            'awarded_at' => $procurement->awarded_at?->toDateString(),
            'due_at' => $procurement->due_at?->toDateString(),
            'completed_at' => $procurement->completed_at?->toDateString(),
            'quality_rating' => $procurement->quality_rating,
            'completion_note' => $procurement->completion_note,
            'timeliness' => $procurement->timeliness(),
            'delay_days' => $procurement->delayDays(),
            'state' => $procurement->state->value,
            'state_label' => $procurement->state->label(),
            'type' => $procurement->type->value,
            'has_document' => $procurement->document_path !== null,
            'document_name' => $procurement->document_original_name,
            'supplier' => $procurement->relationLoaded('supplier') ? $procurement->supplier->only('id', 'name') : null,
        ];
    }
}
