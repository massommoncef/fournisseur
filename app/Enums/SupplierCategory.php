<?php

namespace App\Enums;

/**
 * Les trois fichiers fournisseurs, classés par seuil de montant.
 * Types 1 et 2 : consultations, validés par la commission de validation des offres de service.
 * Type 3 : appels d'offres, liste de présélection arrêtée par la COPEO et valable deux ans.
 */
enum SupplierCategory: string
{
    case Type1 = 'type_1';
    case Type2 = 'type_2';
    case Type3 = 'type_3';

    public const PRESELECTION_YEARS = 2;

    public const MIN_YEARS_OF_EXISTENCE = 3;

    public function label(): string
    {
        return match ($this) {
            self::Type1 => 'Type 1',
            self::Type2 => 'Type 2',
            self::Type3 => 'Type 3',
        };
    }

    public function procedureLabel(): string
    {
        return $this === self::Type3 ? "Appel d'offres" : 'Consultation';
    }

    public function requiresPreselection(): bool
    {
        return $this === self::Type3;
    }

    /**
     * @return list<array{value: string, label: string, procedure: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $category) => [
            'value' => $category->value,
            'label' => $category->label(),
            'procedure' => $category->procedureLabel(),
        ], self::cases());
    }
}
