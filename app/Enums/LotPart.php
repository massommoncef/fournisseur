<?php

namespace App\Enums;

/**
 * Les trois parties de l'article 02 du cahier des charges de préqualification :
 * A. Travaux (lots 1 à 14), B. Services et études (lots 15 à 34), C. Fournitures (lots 35 à 60).
 * La partie détermine le barème de l'analyse technique : « Prestations » pour A et B, « Fourniture » pour C.
 */
enum LotPart: string
{
    case Works = 'travaux';
    case Services = 'services';
    case Supplies = 'fournitures';

    public function label(): string
    {
        return match ($this) {
            self::Works => 'A. Travaux',
            self::Services => 'B. Services et études',
            self::Supplies => 'C. Fournitures',
        };
    }

    public function isSupply(): bool
    {
        return $this === self::Supplies;
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $part) => ['value' => $part->value, 'label' => $part->label()], self::cases());
    }
}
