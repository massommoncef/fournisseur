<?php

namespace App\Enums;

enum ProcurementState: string
{
    case InProgress = 'in_progress';
    case Awarded = 'awarded';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::InProgress => 'En cours',
            self::Awarded => 'Attribuée',
            self::Completed => 'Terminée',
            self::Cancelled => 'Annulée',
        };
    }
}
