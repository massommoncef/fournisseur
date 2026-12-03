<?php

namespace App\Enums;

/**
 * Nature du soumissionnaire, telle que la note le critère « Qualifications et classifications professionnelles »
 * du cahier des charges de préqualification n° ENCC/DCA/001/2026 :
 * - fournitures : fournisseur 15 points, fabricant 20 points ;
 * - travaux, services et études : bureau d'études agréé 20 points, entreprise notée selon sa classe de qualification.
 */
enum BusinessType: string
{
    case Manufacturer = 'fabricant';
    case Reseller = 'fournisseur';
    case Contractor = 'entreprise';
    case EngineeringOffice = 'bet';

    public function label(): string
    {
        return match ($this) {
            self::Manufacturer => 'Fabricant',
            self::Reseller => 'Fournisseur (revendeur, distributeur)',
            self::Contractor => 'Entreprise de réalisation',
            self::EngineeringOffice => "Bureau d'études (BET)",
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $type) => ['value' => $type->value, 'label' => $type->label()], self::cases());
    }
}
