<?php

namespace Database\Seeders\Support;

use App\Enums\ProcurementType;
use App\Models\Procurement;
use App\Models\Supplier;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Pièces PDF fictives de la démonstration, écrites sur le disque privé comme de vrais envois.
 */
final class DemoDocuments
{
    private const BUYER = 'ENCC - Direction de la commande et des achats';

    /**
     * Désignations proposées dans les proformas, par lot.
     */
    private const LINES = [
        'Fournitures' => [
            ['Électrodes de soudage E6013 (carton de 20 kg)', 'carton'],
            ['Disques à tronçonner 230 mm', 'unité'],
            ['Boulons HR 10.9 M20 x 80', 'lot'],
            ['Gants de manutention renforcés', 'paire'],
            ['Profilés IPE 200 (barre de 12 m)', 'barre'],
        ],
        'Prestations de service' => [
            ['Transport par semi-remorque surbaissée', 'voyage'],
            ['Location de grue mobile 50 t avec opérateur', 'jour'],
            ['Sablage et peinture anticorrosion', 'm²'],
            ['Mise à disposition de main-d\'œuvre qualifiée', 'jour'],
        ],
        'Travaux' => [
            ['Montage de charpente métallique', 'tonne'],
            ['Pose de couverture en bac acier', 'm²'],
            ['Réalisation de soudures sur site', 'ml'],
            ['Installation et repli de chantier', 'forfait'],
        ],
        'Génie civil' => [
            ['Terrassement en grande masse', 'm³'],
            ['Béton armé pour semelles et longrines', 'm³'],
            ['Dallage industriel 20 cm', 'm²'],
            ['Regards et réseaux enterrés', 'forfait'],
        ],
        'Études' => [
            ['Relevés et diagnostic de l\'existant', 'forfait'],
            ['Note de calcul et plans d\'exécution', 'forfait'],
            ['Étude géotechnique (sondages et rapport)', 'forfait'],
            ['Suivi technique des travaux', 'mois'],
        ],
    ];

    /**
     * Pièce d'un engagement : bon de commande, lettre de commande (consultation) ou extrait de marché.
     *
     * @return array{path: string, original_name: string}
     */
    public static function engagement(Procurement $procurement, Supplier $supplier, string $lotName): array
    {
        $kind = match ($procurement->type) {
            ProcurementType::PurchaseOrder => 'BON DE COMMANDE',
            ProcurementType::Consultation => 'LETTRE DE COMMANDE',
            ProcurementType::Contract => 'MARCHÉ - EXTRAIT',
        };
        $pdf = new DemoPdf;
        $pdf->header(self::BUYER, 'Entreprise Nationale de Charpente et de Chaudronnerie', $kind);
        $pdf->write("{$kind} N° {$procurement->reference}", 13, true, after: 10);
        $pdf->write("Fournisseur : {$supplier->name}", 11);
        $pdf->write('Adresse : '.self::location($supplier), 10, after: 10);
        $pdf->write("Objet : {$procurement->title}", 10);
        $pdf->write("Lot : {$lotName}", 10);
        $pdf->write('Date : '.$procurement->awarded_at?->format('d/m/Y'), 10);
        $pdf->write('Délai d\'exécution : '.($procurement->due_at ? 'au plus tard le '.$procurement->due_at->format('d/m/Y') : 'selon le cahier des charges'), 10, after: 10);

        $lines = self::LINES[array_key_first(self::LINES)];
        $total = (float) $procurement->amount;
        $share = [0.4, 0.25, 0.2, 0.15];
        foreach (array_slice($lines, 0, 4) as $i => [$label, $unit]) {
            $pdf->write(sprintf('%d. %s (%s) : %s DZD', $i + 1, $label, $unit, self::money($total * $share[$i])), 10);
        }
        $pdf->gap(8);
        $pdf->write('Montant total : '.self::money($total).' DZD (toutes taxes comprises)', 11, true, after: 16);
        $pdf->write('Le Directeur de la commande et des achats', 10, true);

        $path = "engagements/{$supplier->id}/".Str::random(32).'.pdf';
        Storage::disk('local')->put($path, $pdf->output());
        $slug = Str::slug($procurement->reference);

        return ['path' => $path, 'original_name' => "{$slug}.pdf"];
    }

    /**
     * Pièce administrative fictive (registre de commerce, attestation CNAS...).
     */
    public static function administrative(Supplier $supplier, string $type, ?string $issuedAt, ?string $expiresAt): string
    {
        $pdf = new DemoPdf;
        $pdf->header(self::issuerFor($type), 'République algérienne démocratique et populaire', mb_strtoupper(Str::limit($type, 34, '')));
        $pdf->write($type, 13, true, after: 12);
        $pdf->write("Entreprise : {$supplier->name}", 11);
        $pdf->write("Forme juridique : {$supplier->legal_form}", 10);
        $pdf->write('Adresse : '.self::location($supplier), 10);
        $pdf->write('NIF : '.($supplier->tax_id ?? 'à compléter').'    NIS : '.($supplier->statistical_id ?? 'à compléter').'    RC : '.($supplier->trade_register ?? 'à compléter'), 10, after: 12);
        $pdf->write('Délivré le : '.($issuedAt ? CarbonImmutable::parse($issuedAt)->format('d/m/Y') : '-'), 10);
        $pdf->write('Valable jusqu\'au : '.($expiresAt ? CarbonImmutable::parse($expiresAt)->format('d/m/Y') : 'sans limite de validité'), 10, after: 16);
        $pdf->write(self::bodyFor($type), 10);

        $path = "supplier-documents/{$supplier->id}/".Str::random(32).'.pdf';
        Storage::disk('local')->put($path, $pdf->output());

        return $path;
    }

    private static function location(Supplier $supplier): string
    {
        return implode(', ', array_filter([
            $supplier->address,
            $supplier->wilaya,
            $supplier->isNational() ? null : $supplier->country,
        ]));
    }

    private static function issuerFor(string $type): string
    {
        return match (true) {
            str_contains($type, 'CNAS') => 'CNAS (fictif)',
            str_contains($type, 'CASNOS') => 'CASNOS (fictif)',
            str_contains($type, 'Registre') => 'CNRC (fictif)',
            str_contains($type, 'NIF'), str_contains($type, 'rôle') => 'Administration fiscale (fictif)',
            str_contains($type, 'bancaire') => 'Banque de démonstration',
            default => 'Document du fournisseur',
        };
    }

    private static function bodyFor(string $type): string
    {
        return match (true) {
            str_contains($type, 'bancaire') => 'Nous attestons que l\'entreprise désignée ci-dessus est titulaire d\'un compte dans nos livres, qu\'elle fait face à ses engagements et qu\'elle ne connaît pas de difficulté financière à ce jour.',
            str_contains($type, 'bonne exécution') => 'Nous attestons que l\'entreprise désignée ci-dessus a réalisé pour notre compte des prestations similaires, exécutées conformément aux règles de l\'art et réceptionnées sans réserve.',
            str_contains($type, 'personnel') => "Encadrement : 1 directeur technique, 2 ingénieurs, 3 techniciens supérieurs.\nExécution : 12 soudeurs qualifiés, 8 monteurs, 4 conducteurs d'engins.",
            str_contains($type, 'matériels') => 'Grue mobile 50 t, camion-grue 20 t, 6 postes de soudure, 2 nacelles élévatrices, compresseurs et outillage de chantier.',
            default => 'Document établi pour servir et valoir ce que de droit.',
        };
    }

    private static function money(float $value): string
    {
        return number_format($value, 2, ',', ' ');
    }
}
