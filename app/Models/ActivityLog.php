<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;

/**
 * @property int $id
 * @property string $action
 * @property array<string, array<string, mixed>>|null $changes
 * @property CarbonImmutable $created_at
 */
#[Fillable(['user_id', 'action', 'subject_type', 'subject_id', 'subject_label', 'changes', 'ip_address'])]
class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    /**
     * Enregistre une action dans le journal.
     *
     * @param  array<string, mixed>|null  $changes
     */
    public static function record(string $action, ?Model $subject = null, ?array $changes = null, ?User $user = null): self
    {
        return self::create([
            'user_id' => ($user ?? Auth::user())?->getKey(),
            'action' => $action,
            'subject_type' => $subject ? class_basename($subject) : null,
            'subject_id' => $subject?->getKey(),
            'subject_label' => $subject && method_exists($subject, 'activityLabel') ? $subject->activityLabel() : null,
            'changes' => $changes,
            'ip_address' => request()->ip(),
        ]);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected function casts(): array
    {
        return [
            'changes' => 'array',
        ];
    }
}
