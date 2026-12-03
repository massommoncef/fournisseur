<?php

namespace App\Models;

use App\Concerns\LogsActivity;
use App\Enums\BusinessType;
use App\Enums\LotPart;
use App\Enums\SupplierCategory;
use App\Enums\SupplierStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string|null $code
 * @property string $name
 * @property SupplierStatus $status
 * @property SupplierCategory|null $category
 * @property CarbonImmutable|null $founded_at
 * @property CarbonImmutable|null $preselected_at
 * @property string|null $preselection_reference
 * @property string|null $preselection_score
 * @property string $country
 * @property BusinessType|null $business_type
 * @property int|null $qualification_class
 * @property int|null $staff_count
 * @property int|null $equipment_count
 * @property CarbonImmutable $created_at
 * @property-read string|null $procurements_sum_amount
 * @property-read int|null $attention_documents_count
 */
#[Fillable([
    'code', 'name', 'legal_form', 'trade_register', 'tax_id', 'statistical_id', 'tax_article',
    'address', 'wilaya', 'country', 'phone', 'fax', 'email', 'contact_name', 'contact_title', 'contact_phone',
    'contact_email', 'observation', 'activity', 'category', 'founded_at', 'status', 'status_reason',
    'share_capital', 'average_revenue', 'business_type', 'qualification_class', 'staff_count', 'equipment_count',
    'preselected_at', 'preselection_reference', 'preselection_score', 'created_by',
])]
class Supplier extends Model
{
    use LogsActivity;

    public const HOME_COUNTRY = 'Algérie';

    protected $attributes = [
        'status' => 'pending',
        'country' => self::HOME_COUNTRY,
    ];

    protected static function booted(): void
    {
        // Numéro fournisseur attribué automatiquement quand il n'est pas saisi.
        static::created(function (self $supplier) {
            if ($supplier->code === null) {
                $supplier->updateQuietly(['code' => sprintf('F-%05d', $supplier->id)]);
            }
        });
    }

    public function activityLabel(): string
    {
        return $this->name;
    }

    /**
     * Chaque mot doit figurer dans au moins un champ : « acier alger » trouve un fournisseur d'acier à Alger.
     *
     * @param  Builder<Supplier>  $query
     */
    public function scopeSearch(Builder $query, string $term): void
    {
        foreach (preg_split('/\s+/', trim($term), -1, PREG_SPLIT_NO_EMPTY) ?: [] as $word) {
            $like = '%'.addcslashes($word, '%_\\').'%';

            $query->where(fn (Builder $inner) => $inner
                ->where('name', 'like', $like)
                ->orWhere('code', 'like', $like)
                ->orWhere('tax_id', 'like', $like)
                ->orWhere('statistical_id', 'like', $like)
                ->orWhere('trade_register', 'like', $like)
                ->orWhere('activity', 'like', $like)
                ->orWhere('contact_name', 'like', $like)
                ->orWhere('wilaya', 'like', $like)
                ->orWhere('country', 'like', $like));
        }
    }

    /**
     * Fournisseurs à consulter obligatoirement pour un lot : tous les fournisseurs actifs qui ont ce lot.
     * (Réunion du 29/11/2026 : les fichiers de type 1, 2 et 3 sont abandonnés ; seul le domaine de travail compte.)
     *
     * @param  Builder<Supplier>  $query
     */
    public function scopeEligibleFor(Builder $query, int $lotId): void
    {
        $query->where('status', SupplierStatus::Active)
            ->whereHas('lots', fn (Builder $lots) => $lots->whereKey($lotId));
    }

    /**
     * Domaines de travail du fournisseur, déduits de ses lots (travaux, services et études, fournitures).
     *
     * @return list<LotPart>
     */
    public function domains(): array
    {
        return $this->lots->pluck('part')->filter()->unique(fn (LotPart $part) => $part->value)
            ->sortBy(fn (LotPart $part) => array_search($part, LotPart::cases(), true))
            ->values()->all();
    }

    /**
     * @param  Builder<Supplier>  $query
     */
    public function scopeInDomain(Builder $query, LotPart $domain): void
    {
        $query->whereHas('lots', fn (Builder $lots) => $lots->where('part', $domain));
    }

    /**
     * @return HasMany<SupplierDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(SupplierDocument::class);
    }

    /**
     * @return HasMany<Procurement, $this>
     */
    public function procurements(): HasMany
    {
        return $this->hasMany(Procurement::class);
    }

    /**
     * @return BelongsToMany<Lot, $this>
     */
    public function lots(): BelongsToMany
    {
        return $this->belongsToMany(Lot::class)->orderBy('name');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Seule une fiche créée par erreur peut être supprimée : jamais validée, sans document ni engagement.
     * Toute autre fiche doit être archivée pour garder son historique.
     */
    public function isDeletable(): bool
    {
        return $this->status === SupplierStatus::Pending
            && ! $this->documents()->exists()
            && ! $this->procurements()->exists();
    }

    /**
     * Pièces exigées de tout fournisseur (dossier de base).
     *
     * @return list<string>
     */
    public function requiredDocumentTypes(): array
    {
        return SupplierDocument::REQUIRED_TYPES;
    }

    /**
     * Pièces du dossier de préqualification COPEO (article 12 du cahier des charges), selon les lots du fournisseur.
     *
     * @return list<string>
     */
    public function prequalificationDocumentTypes(): array
    {
        $types = [...SupplierDocument::REQUIRED_TYPES, ...SupplierDocument::TYPE_3_REQUIRED_TYPES];

        if ($this->lots->contains('requires_equipment_list', true)) {
            $types[] = SupplierDocument::EQUIPMENT_LIST;
        }

        if ($this->lots->contains('part', LotPart::Works)) {
            $types[] = SupplierDocument::CACOBATPH;
        }

        return $types;
    }

    /**
     * Pièces du dossier de préqualification COPEO absentes.
     *
     * @return list<string>
     */
    public function missingPrequalificationDocumentTypes(): array
    {
        $present = $this->documents->whereNull('replaced_at')->pluck('type')->all();

        return array_values(array_diff($this->prequalificationDocumentTypes(), $present));
    }

    /**
     * Types de documents obligatoires absents du dossier.
     *
     * @return list<string>
     */
    public function missingDocumentTypes(): array
    {
        $present = $this->documents->whereNull('replaced_at')->pluck('type')->all();

        return array_values(array_diff($this->requiredDocumentTypes(), $present));
    }

    public function yearsOfExistence(): ?int
    {
        return $this->founded_at === null ? null : (int) floor($this->founded_at->diffInYears(today()));
    }

    public function meetsExistenceRequirement(): bool
    {
        return ($this->yearsOfExistence() ?? 0) >= SupplierCategory::MIN_YEARS_OF_EXISTENCE;
    }

    /**
     * Article 05 du cahier des charges : seules les entreprises nationales et les sociétés de droit algérien
     * sont admises à la préqualification.
     */
    public function isNational(): bool
    {
        return $this->country === self::HOME_COUNTRY;
    }

    public function preselectionExpiresAt(): ?CarbonImmutable
    {
        return $this->preselected_at?->addYears(SupplierCategory::PRESELECTION_YEARS);
    }

    /**
     * Présélection COPEO (facultative depuis le 29/11/2026).
     *
     * @return 'none'|'valid'|'expired'
     */
    public function preselectionStatus(): string
    {
        if ($this->preselected_at === null) {
            return 'none';
        }

        return $this->preselectionExpiresAt()->gt(today()) ? 'valid' : 'expired';
    }

    protected function casts(): array
    {
        return [
            'status' => SupplierStatus::class,
            'category' => SupplierCategory::class,
            'founded_at' => 'date',
            'preselected_at' => 'date',
            'business_type' => BusinessType::class,
            'share_capital' => 'decimal:2',
            'average_revenue' => 'decimal:2',
            'preselection_score' => 'decimal:2',
            'qualification_class' => 'integer',
            'staff_count' => 'integer',
            'equipment_count' => 'integer',
        ];
    }
}
