<?php

namespace App\Enums;

/**
 * Profils des comptes. Deux directions utilisent l'application (DCA et DUS) : chacune a ses propres comptes
 * responsable et agent, avec les mêmes droits. L'administrateur et la direction sont communs.
 */
enum Role: string
{
    case Admin = 'admin';
    case ManagerDca = 'manager_dca';
    case ManagerDus = 'manager_dus';
    case AgentDca = 'agent_dca';
    case AgentDus = 'agent_dus';
    case Director = 'director';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrateur',
            self::ManagerDca => 'Responsable DCA',
            self::ManagerDus => 'Responsable DUS',
            self::AgentDca => 'Agent DCA',
            self::AgentDus => 'Agent DUS',
            self::Director => 'Direction',
        };
    }

    /**
     * Responsable (de l'une ou l'autre direction) : saisit et décide.
     */
    public function isManager(): bool
    {
        return in_array($this, self::managers(), true);
    }

    /**
     * Agent (de l'une ou l'autre direction) : saisit, sans décision.
     */
    public function isAgent(): bool
    {
        return in_array($this, self::agents(), true);
    }

    /**
     * @return list<self>
     */
    public static function managers(): array
    {
        return [self::ManagerDca, self::ManagerDus];
    }

    /**
     * @return list<self>
     */
    public static function agents(): array
    {
        return [self::AgentDca, self::AgentDus];
    }
}
