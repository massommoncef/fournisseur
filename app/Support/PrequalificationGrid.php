<?php

namespace App\Support;

use App\Enums\BusinessType;
use App\Enums\LotPart;
use App\Models\Supplier;
use App\Models\SupplierDocument;

/**
 * Barème de l'analyse technique du cahier des charges de préqualification n° ENCC/DCA/001/2026 (article 17).
 *
 * Deux grilles sur 100 points : « Prestations » (travaux, services et études) et « Fourniture ».
 * L'application calcule les critères mesurables à partir de la fiche ; la qualité de l'offre et la capacité
 * financière (10 points chacune) restent appréciées par la COPEO. Un soumissionnaire est retenu à 30/100.
 */
class PrequalificationGrid
{
    public const MIN_SCORE = 30;

    public const COPEO_POINTS = 20;

    /**
     * Une grille par partie de lot du fournisseur (prestations et/ou fourniture).
     *
     * @return list<array{grid: string, label: string, criteria: list<array{label: string, points: float|null, max: int, detail: string}>, computed: float, computed_max: int}>
     */
    public static function evaluate(Supplier $supplier): array
    {
        $supplier->loadMissing('lots', 'documents');
        $parts = $supplier->lots->pluck('part')->filter()->unique(fn (LotPart $part) => $part->value);

        $grids = [];

        if ($parts->contains(fn (LotPart $part) => ! $part->isSupply())) {
            $grids[] = self::services($supplier);
        }

        if ($parts->contains(fn (LotPart $part) => $part->isSupply())) {
            $grids[] = self::supplies($supplier);
        }

        return $grids;
    }

    /**
     * @return array<string, mixed>
     */
    private static function services(Supplier $supplier): array
    {
        $years = $supplier->yearsOfExistence();
        $references = self::references($supplier);

        $qualification = match (true) {
            $supplier->business_type === BusinessType::EngineeringOffice => [20, "Bureau d'études agréé"],
            $supplier->qualification_class === null => [null, 'Classe de qualification non renseignée'],
            $supplier->qualification_class >= 6 => [20, "Qualification de classe {$supplier->qualification_class}"],
            $supplier->qualification_class >= 3 => [15, "Qualification de classe {$supplier->qualification_class}"],
            default => [10, "Qualification de classe {$supplier->qualification_class}"],
        };

        return self::grid('prestations', 'Prestations : travaux, services et études', [
            self::criterion('Expérience', match (true) {
                $years === null => null,
                $years > 10 => 14,
                $years >= 6 => 10,
                $years >= 3 => 5,
                default => 0,
            }, 14, $years === null ? 'Date de création non renseignée' : "{$years} ans d'existence"),
            self::criterion('Références professionnelles', min(16, $references * 2), 16, "{$references} attestation(s) de bonne exécution, 2 points chacune"),
            self::criterion('Moyens humains', $supplier->staff_count === null ? null : min(15, $supplier->staff_count * 2.5), 15,
                $supplier->staff_count === null ? 'Effectif non renseigné' : "{$supplier->staff_count} personne(s), 2,5 points chacune"),
            self::criterion('Moyens matériels', $supplier->equipment_count === null ? null : min(15, $supplier->equipment_count * 2.5), 15,
                $supplier->equipment_count === null ? 'Moyens matériels non renseignés' : "{$supplier->equipment_count} article(s), 2,5 points chacun"),
            self::criterion('Qualifications et classifications', $qualification[0], 20, $qualification[1]),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private static function supplies(Supplier $supplier): array
    {
        $years = $supplier->yearsOfExistence();
        $references = self::references($supplier);

        $qualification = match ($supplier->business_type) {
            BusinessType::Manufacturer => [20, 'Fabricant'],
            BusinessType::Reseller => [15, 'Fournisseur'],
            null => [null, 'Nature (fabricant ou fournisseur) non renseignée'],
            default => [15, $supplier->business_type->label()],
        };

        return self::grid('fourniture', 'Fourniture', [
            self::criterion('Expérience', match (true) {
                $years === null => null,
                $years > 8 => 15,
                $years > 5 => 10,
                $years >= 3 => 5,
                default => 0,
            }, 15, $years === null ? 'Date de création non renseignée' : "{$years} ans d'existence"),
            self::criterion('Références professionnelles', min(25, $references * 5), 25, "{$references} attestation(s) de bonne exécution, 5 points chacune"),
            self::criterion('Moyens humains', $supplier->staff_count === null ? null : min(20, $supplier->staff_count * 4), 20,
                $supplier->staff_count === null ? 'Effectif non renseigné' : "{$supplier->staff_count} personne(s), 4 points chacune"),
            self::criterion('Qualifications et classifications', $qualification[0], 20, $qualification[1]),
        ]);
    }

    private static function references(Supplier $supplier): int
    {
        return $supplier->documents->whereNull('replaced_at')->where('type', SupplierDocument::REFERENCE)->count();
    }

    /**
     * @return array{label: string, points: float|null, max: int, detail: string}
     */
    private static function criterion(string $label, int|float|null $points, int $max, string $detail): array
    {
        return ['label' => $label, 'points' => $points === null ? null : (float) $points, 'max' => $max, 'detail' => $detail];
    }

    /**
     * @param  list<array{label: string, points: float|null, max: int, detail: string}>  $criteria
     * @return array<string, mixed>
     */
    private static function grid(string $key, string $label, array $criteria): array
    {
        return [
            'grid' => $key,
            'label' => $label,
            'criteria' => $criteria,
            'computed' => (float) array_sum(array_map(fn (array $criterion) => $criterion['points'] ?? 0, $criteria)),
            'computed_max' => 100 - self::COPEO_POINTS,
        ];
    }
}
