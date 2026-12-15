<?php

namespace App\Http\Controllers;

use App\Enums\ProcurementState;
use App\Enums\SupplierCategory;
use App\Enums\SupplierStatus;
use App\Models\ActivityLog;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    private const FIELDS = [
        'name' => 'Raison sociale',
        'legal_form' => 'Forme juridique',
        'trade_register' => 'Registre de commerce',
        'tax_id' => 'NIF',
        'statistical_id' => 'NIS',
        'tax_article' => 'Article d\'imposition',
        'address' => 'Adresse',
        'wilaya' => 'Wilaya',
        'phone' => 'Téléphone',
        'email' => 'E-mail',
        'account_name' => 'Nom',
        'role' => 'Profil',
        'password' => 'Mot de passe',
        'activity' => 'Domaine d\'activité',
        'status' => 'Statut',
        'status_reason' => 'Motif',
        'replaced_at' => 'Remplacé le',
        'code' => 'Numéro fournisseur',
        'category' => 'Fichier (ancien)',
        'domain' => 'Domaine de travail',
        'founded_at' => 'Date de création',
        'contact_name' => 'Personne à contacter',
        'contact_phone' => 'Téléphone du contact',
        'contact_email' => 'E-mail du contact',
        'observation' => 'Observation',
        'preselected_at' => 'Présélection',
        'preselection_reference' => 'Référence de la décision de présélection',
        'reference' => 'Référence',
        'title' => 'Objet',
        'requesting_unit' => 'Unité demandeuse',
        'deadline_at' => 'Date limite',
        'amount' => 'Montant',
        'received_at' => 'Reçue le',
        'document_original_name' => 'Pièce jointe',
        'type' => 'Type',
        'due_at' => 'Date prévue',
        'completed_at' => 'Date réelle d\'achèvement',
        'quality_rating' => 'Appréciation',
        'note' => 'Remarque',
        'outcome' => 'Décision',
        'outcome_reason' => 'Motif de la décision',
        'is_active' => 'Actif',
        'requires_equipment_list' => 'Liste des moyens matériels exigée',
    ];

    // Champs techniques sans intérêt pour le lecteur du journal.
    private const HIDDEN_FIELDS = ['document_path', 'proforma_path', 'specs_path', 'path', 'recorded_by', 'decided_by', 'decided_at', 'awarded_offer_id'];

    public function index(): Response
    {
        Gate::authorize('view-activity');

        return Inertia::render('activity/index', [
            'logs' => ActivityLog::query()
                ->with('user:id,name')
                ->latest('id')
                ->paginate(15)
                ->through(fn (ActivityLog $log) => [
                    'id' => $log->id,
                    'action' => $log->action,
                    'subject_type' => $log->subject_type,
                    'subject_label' => $log->subject_label,
                    'user' => $log->user?->name,
                    'ip_address' => $log->ip_address,
                    'created_at' => $log->created_at->toIso8601String(),
                    'changes' => $this->describeChanges($log->changes),
                ]),
        ]);
    }

    /**
     * @param  array<string, array<string, mixed>>|null  $changes
     * @return list<array{field: string, old: mixed, new: mixed}>
     */
    private function describeChanges(?array $changes): array
    {
        return array_values(collect($changes['new'] ?? [])
            ->except(self::HIDDEN_FIELDS)
            ->map(fn ($new, string $field) => [
                'field' => self::FIELDS[$field] ?? $field,
                'old' => $this->displayValue($field, $changes['old'][$field] ?? null),
                'new' => $this->displayValue($field, $new),
            ])
            ->all());
    }

    private function displayValue(string $field, mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }

        return match ($field) {
            'status' => SupplierStatus::tryFrom($value)?->label()
                ?? ProcurementState::tryFrom($value)?->label()
                ?? $value,
            'category' => SupplierCategory::tryFrom($value)?->label() ?? $value,
                default => $value,
        };
    }
}
