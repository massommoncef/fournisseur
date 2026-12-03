<?php

namespace Database\Seeders;

use App\Enums\LotPart;
use App\Models\Lot;
use Illuminate\Database\Seeder;

/**
 * Référentiel des lots de l'article 02 du cahier des charges de préqualification n° ENCC/DCA/001/2026
 * « Mise en place d'un fichier central fournisseur de l'ENCC ». Relançable sans doublon (clé : numéro du lot) ;
 * peut aussi être exécuté seul en production : php artisan db:seed --class=CdcLotSeeder.
 *
 * La liste des moyens matériels est cochée pour tous les lots : le dossier technique (article 12, pièce 04)
 * l'exige de chaque soumissionnaire, quelle que soit la partie.
 */
class CdcLotSeeder extends Seeder
{
    /**
     * Numéro => [nom, précision].
     *
     * @var array<int, array{0: string, 1: string|null}>
     */
    public const LOTS = [
        // A. Travaux
        1 => ['Travaux publics, VRD et hydraulique', 'Annexe 5 : travaux de terrassement en grande masse'],
        2 => ['Travaux de génie civil (gros œuvre)', null],
        3 => ['Travaux de bâtiment tous corps d’état secondaires', 'Maçonnerie, plomberie, chauffage, électricité'],
        4 => ['Travaux d’étanchéité', null],
        5 => ['Travaux de menuiserie aluminium, métallique et bois', null],
        6 => ['Réseaux et systèmes anti-incendie', null],
        7 => ['Travaux de réseaux informatiques', null],
        8 => ['Travaux de montage industriel', 'Charpente, chaudronnerie, tuyauterie'],
        9 => ['Travaux de sablage et peinture', null],
        10 => ['Protection cathodique (fourniture et installation)', null],
        11 => ['Télésurveillance, téléphonie, télégestion et contrôle d’accès', 'Fourniture et installation de systèmes, y compris information'],
        12 => ['Centrales de climatisation, introduction et extraction d’air', 'Fourniture et installation'],
        13 => ['Centrales de détection incendie et explosion', 'Installation'],
        14 => ['Équipements électriques et instrumentation (fourniture et montage)', 'Câbles, armoires, transformateurs, groupes électrogènes, BT, MT, paratonnerres, protection contre la foudre'],
        // B. Services et études
        15 => ['Études industrielles', 'Charpente, chaudronnerie, tuyauterie'],
        16 => ['Essais, analyses et étalonnage', null],
        17 => ['Topographie', null],
        18 => ['Bobinage', null],
        19 => ['Réparation et maintenance', 'Machines industrielles, grues, véhicules lourds et légers'],
        20 => ['Études d’électricité', 'Bâtiment, industrielle'],
        21 => ['Études d’organisation d’entreprise et de systèmes d’information', null],
        22 => ['Études et analyses de sol', null],
        23 => ['Contrôle non destructif (CND)', 'Annexe 5 : contrôle radiographique'],
        24 => ['Montage mécanique', 'Équipements, tuyauterie et accessoires'],
        25 => ['Études de danger, d’impact sur l’environnement et HAZOP', null],
        26 => ['Certification et homologation (contrôle technique)', null],
        27 => ['Location de véhicules, levage, manutention et transport', 'Transport de marchandises'],
        28 => ['Télé-jaugeage (étude, fourniture et montage)', null],
        29 => ['Communication', 'Conception, supports'],
        30 => ['Transit', null],
        31 => ['Études d’architecture', null],
        32 => ['Études de génie civil', null],
        33 => ['Études HVAC', null],
        34 => ['Études FTC', null],
        // C. Fournitures
        35 => ['Produits sidérurgiques', 'Tôles métalliques, profilés, fonds bombés, caillebotis'],
        36 => ['Stockage du GPL (systèmes, équipements et services)', null],
        37 => ['Stockage des hydrocarbures (systèmes, équipements et services)', 'Dépôts pétroliers et stockage de carburant'],
        38 => ['Automatisation de procédés industriels', 'Solutions et contrôle'],
        39 => ['Instrumentation et contrôle (procédé et sécurité)', null],
        40 => ['Systèmes d’étalonnage pour instrumentation de procédé', null],
        41 => ['Systèmes de détection feu et gaz', null],
        42 => ['Précommissioning, commissioning et mise en service', null],
        43 => ['Équipements de concassage', null],
        44 => ['Équipements hydrauliques', 'Centrales, pompes, vérins, accessoires'],
        45 => ['Bardage et couverture', 'Tôles prélaquées, translucides et panneaux sandwich'],
        46 => ['Étanchéité bâtiment et calorifugeage chaud et froid', null],
        47 => ['Équipements de levage, manutention et pièces de rechange', null],
        48 => ['Équipements de soudage et consommables', null],
        49 => ['Équipements de protection individuelle', null],
        50 => ['Quincaillerie et outillage professionnel', 'Boulonnerie, peintures, outillage, éléments de clôture, détergents et accessoires'],
        51 => ['Articles de bureautique et matériels informatiques', null],
        52 => ['Pièces de rechange et d’usure pour équipements de production', null],
        53 => ['Équipements électriques', null],
        54 => ['Peinture industrielle et produits de traitement de surface', null],
        55 => ['Motorisation', null],
        56 => ['Gaz industriels', null],
        57 => ['Ascenseurs', null],
        58 => ['Huiles et lubrifiants', null],
        59 => ['Équipements et machines industriels', null],
        60 => ['Équipements hydrauliques et d’irrigation', 'Pompes, robinetterie, brides, ventouses'],
    ];

    public static function partOf(int $number): LotPart
    {
        return match (true) {
            $number <= 14 => LotPart::Works,
            $number <= 34 => LotPart::Services,
            default => LotPart::Supplies,
        };
    }

    public function run(): void
    {
        foreach (self::LOTS as $number => [$name, $description]) {
            Lot::updateOrCreate(['number' => $number], [
                'part' => self::partOf($number),
                'name' => $name,
                'description' => $description,
                'requires_equipment_list' => true,
                'is_active' => true,
            ]);
        }
    }
}
