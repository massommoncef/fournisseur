<?php

namespace App\Concerns;

use App\Models\ActivityLog;
use Illuminate\Support\Arr;

trait LogsActivity
{
    abstract public function activityLabel(): string;

    protected static function bootLogsActivity(): void
    {
        static::created(fn (self $model) => ActivityLog::record('created', $model));

        static::updated(function (self $model) {
            $new = Arr::except($model->getChanges(), ['updated_at']);

            if ($new === []) {
                return;
            }

            $old = Arr::only($model->getRawOriginal(), array_keys($new));

            ActivityLog::record('updated', $model, ['old' => $old, 'new' => $new]);
        });

        static::deleted(fn (self $model) => ActivityLog::record('deleted', $model));
    }
}
