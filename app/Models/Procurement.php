<?php

namespace App\Models;

use App\Concerns\LogsActivity;
use App\Enums\ProcurementState;
use App\Enums\ProcurementType;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $supplier_id
 * @property string $reference
 * @property string $title
 * @property string $currency
 * @property string|null $amount
 * @property CarbonImmutable|null $awarded_at
 * @property CarbonImmutable|null $due_at
 * @property CarbonImmutable|null $completed_at
 * @property int|null $quality_rating
 * @property string|null $completion_note
 * @property ProcurementType $type
 * @property ProcurementState $state
 */
#[Fillable([
    'supplier_id', 'type', 'reference', 'title', 'amount', 'currency', 'awarded_at',
    'due_at', 'completed_at', 'quality_rating', 'completion_note', 'state', 'document_path', 'document_original_name', 'created_by',
])]
class Procurement extends Model
{
    use LogsActivity;

    public const QUALITY_LABELS = [
        1 => 'Insuffisante',
        2 => 'Passable',
        3 => 'Correcte',
        4 => 'Bonne',
        5 => 'Excellente',
    ];

    public function activityLabel(): string
    {
        return "{$this->reference} : {$this->title}";
    }

    /**
     * @param  Builder<Procurement>  $query
     */
    public function scopeSearch(Builder $query, string $term): void
    {
        foreach (preg_split('/\s+/', trim($term), -1, PREG_SPLIT_NO_EMPTY) ?: [] as $word) {
            $like = '%'.addcslashes($word, '%_\\').'%';

            $query->where(fn (Builder $inner) => $inner
                ->where('reference', 'like', $like)
                ->orWhere('title', 'like', $like)
                ->orWhereHas('supplier', fn (Builder $supplier) => $supplier->where('name', 'like', $like)));
        }
    }

    /**
     * Respect du délai contractuel :
     * - on_time / late : affaire achevée, avant ou après la date prévue ;
     * - overdue : pas encore achevée alors que la date prévue est dépassée ;
     * - running : en cours, dans les délais ; unknown : pas de délai renseigné ou affaire annulée.
     */
    public function timeliness(): string
    {
        if ($this->state === ProcurementState::Cancelled || $this->due_at === null) {
            return 'unknown';
        }

        if ($this->completed_at !== null) {
            return $this->completed_at->lte($this->due_at) ? 'on_time' : 'late';
        }

        return today()->gt($this->due_at) ? 'overdue' : 'running';
    }

    /**
     * Jours de retard (achèvement ou aujourd'hui, par rapport à la date prévue). Zéro si le délai est tenu.
     */
    public function delayDays(): int
    {
        if ($this->due_at === null) {
            return 0;
        }

        $end = $this->completed_at ?? today();

        return max(0, (int) $this->due_at->diffInDays($end, false));
    }

    /**
     * @return BelongsTo<Supplier, $this>
     */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    protected function casts(): array
    {
        return [
            'type' => ProcurementType::class,
            'state' => ProcurementState::class,
            'amount' => 'decimal:2',
            'awarded_at' => 'date',
            'due_at' => 'date',
            'completed_at' => 'date',
            'quality_rating' => 'integer',
        ];
    }
}
