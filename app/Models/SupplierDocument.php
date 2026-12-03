<?php

namespace App\Models;

use App\Concerns\LogsActivity;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $supplier_id
 * @property string $type
 * @property string $original_name
 * @property string $path
 * @property CarbonImmutable|null $issued_at
 * @property CarbonImmutable|null $expires_at
 * @property CarbonImmutable|null $replaced_at
 */
#[Fillable(['supplier_id', 'type', 'original_name', 'path', 'issued_at', 'expires_at', 'replaced_at', 'uploaded_by'])]
class SupplierDocument extends Model
{
    use LogsActivity;

    public const EQUIPMENT_LIST = 'Liste des moyens matériels';

    public const REFERENCE = 'Attestation de bonne exécution';

    public const CACOBATPH = 'Attestation CACOBATPH';

    // Pièces du dossier administratif et du dossier technique (article 12 du cahier des charges
    // de préqualification n° ENCC/DCA/001/2026), plus l'agrément des bureaux d'études.
    public const TYPES = [
        'Registre de commerce',
        'Carte NIF',
        'Statuts de la société',
        'Attestation CNAS',
        'Attestation CASNOS',
        self::CACOBATPH,
        'Extrait de rôle',
        'Bilans des trois derniers exercices',
        'Attestation de dépôt légal des comptes sociaux',
        'RIB',
        'Attestation bancaire de solvabilité',
        'Attestation de qualification professionnelle',
        'Agrément',
        self::REFERENCE,
        'Documentation technique (normes et exigences)',
        'Liste du personnel',
        self::EQUIPMENT_LIST,
        'Organigramme',
        'Cahier des charges paraphé et signé',
        'Fiche « Fichier fournisseurs » (annexe 7)',
        'Fiche d’identification du soumissionnaire (annexe 8)',
        'Déclaration de probité',
        'Autre',
    ];

    // Dossier administratif de base, exigé pour tous les fichiers.
    public const REQUIRED_TYPES = [
        'Registre de commerce',
        'Carte NIF',
        'Attestation CNAS',
        'Attestation CASNOS',
        'Extrait de rôle',
    ];

    // Fichier de type 3 : pièces obligatoires du cahier des charges de préqualification (article 12).
    // Dossier administratif : statuts, bilans certifiés, dépôt légal des comptes, RIB et attestation de solvabilité.
    // Dossier technique : références, documentation technique (pièce éliminatoire, article 16),
    // moyens humains, organigramme, qualification professionnelle, fiche « Fichier fournisseurs » (annexe 7)
    // et fiche d'identification (annexe 8) ; le cahier des charges paraphé et signé est la pièce 01 du dossier.
    // La liste des moyens matériels s'ajoute selon le lot (case « liste des moyens matériels exigée ») et
    // l'attestation CACOBATPH pour les lots de travaux (caisse du bâtiment et des travaux publics).
    public const TYPE_3_REQUIRED_TYPES = [
        'Statuts de la société',
        'Bilans des trois derniers exercices',
        'Attestation de dépôt légal des comptes sociaux',
        'RIB',
        'Attestation bancaire de solvabilité',
        'Attestation de qualification professionnelle',
        self::REFERENCE,
        'Documentation technique (normes et exigences)',
        'Liste du personnel',
        'Organigramme',
        'Cahier des charges paraphé et signé',
        'Fiche « Fichier fournisseurs » (annexe 7)',
        'Fiche d’identification du soumissionnaire (annexe 8)',
    ];

    // Ces pièces s'accumulent au lieu de se remplacer : un fournisseur peut produire plusieurs références.
    public const CUMULATIVE_TYPES = [
        self::REFERENCE,
        'Autre',
    ];

    public const ALERT_DAYS = 30;

    public function activityLabel(): string
    {
        $this->loadMissing('supplier:id,name');

        return "{$this->type} : {$this->supplier?->name}";
    }

    /**
     * @param  Builder<SupplierDocument>  $query
     */
    public function scopeCurrent(Builder $query): void
    {
        $query->whereNull('replaced_at');
    }

    /**
     * Documents expirés ou proches de l'expiration.
     *
     * @param  Builder<SupplierDocument>  $query
     */
    public function scopeNeedingAttention(Builder $query): void
    {
        $query->current()
            ->whereNotNull('expires_at')
            ->whereDate('expires_at', '<=', today()->addDays(self::ALERT_DAYS));
    }

    public function validity(): string
    {
        if ($this->expires_at === null) {
            return 'permanent';
        }

        if ($this->expires_at->lt(today())) {
            return 'expired';
        }

        return $this->expires_at->lte(today()->addDays(self::ALERT_DAYS)) ? 'expiring' : 'valid';
    }

    /**
     * @return BelongsTo<Supplier, $this>
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    protected function casts(): array
    {
        return [
            'issued_at' => 'date',
            'expires_at' => 'date',
            'replaced_at' => 'datetime',
        ];
    }
}
