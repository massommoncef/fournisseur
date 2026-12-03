<?php

namespace App\Enums;

/**
 * Nature d'un engagement passé avec un fournisseur.
 * - Bon de commande : petits achats, sans mise en concurrence formalisée.
 * - Consultation : achat après demande de factures proforma.
 * - Marché : achat important passé par appel d'offres.
 */
enum ProcurementType: string
{
    case PurchaseOrder = 'purchase_order';
    case Consultation = 'consultation';
    case Contract = 'contract';

    public function label(): string
    {
        return match ($this) {
            self::PurchaseOrder => 'Bon de commande',
            self::Consultation => 'Consultation',
            self::Contract => 'Marché',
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
