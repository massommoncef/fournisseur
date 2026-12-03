<?php

namespace App\Models;

use App\Concerns\LogsActivity;
use App\Enums\LotPart;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * Domaine d'activité par lequel on consulte : études, génie civil, fournitures...
 *
 * @property int $id
 * @property int|null $number
 * @property LotPart|null $part
 * @property string $name
 * @property string|null $description
 * @property bool $requires_equipment_list
 * @property bool $is_active
 * @property-read int|null $suppliers_count
 * @property-read int|null $active_suppliers_count
 */
#[Fillable(['number', 'part', 'name', 'description', 'requires_equipment_list', 'is_active'])]
class Lot extends Model
{
    use LogsActivity;

    protected $attributes = [
        'requires_equipment_list' => false,
        'is_active' => true,
    ];

    public function activityLabel(): string
    {
        return $this->label();
    }

    /**
     * « Lot 35 · Produits sidérurgiques » : le cahier des charges désigne les lots par leur numéro.
     */
    public function label(): string
    {
        return $this->number === null ? $this->name : sprintf('Lot %02d · %s', $this->number, $this->name);
    }

    /**
     * Lots numérotés dans l'ordre du cahier des charges, puis les autres par nom.
     *
     * @param  Builder<Lot>  $query
     */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderByRaw('number is null')->orderBy('number')->orderBy('name');
    }

    /**
     * @param  Builder<Lot>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }

    /**
     * @return BelongsToMany<Supplier, $this>
     */
    public function suppliers(): BelongsToMany
    {
        return $this->belongsToMany(Supplier::class);
    }

    protected function casts(): array
    {
        return [
            'part' => LotPart::class,
            'requires_equipment_list' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
