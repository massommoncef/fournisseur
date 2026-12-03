<?php

namespace App\Enums;

enum Role: string
{
    case Admin = 'admin';
    case Manager = 'manager';
    case Agent = 'agent';
    case Director = 'director';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrateur',
            self::Manager => 'Responsable',
            self::Agent => 'Agent',
            self::Director => 'Direction',
        };
    }
}
