<?php

namespace Database\Seeders;

use App\Enums\LotPart;
use App\Enums\ProcurementState;
use App\Enums\ProcurementType;
use App\Enums\Role;
use App\Enums\SupplierCategory;
use App\Models\ActivityLog;
use App\Models\Lot;
use App\Models\Supplier;
use App\Models\SupplierDocument;
use App\Models\User;
use App\Support\PrequalificationGrid;
use Database\Seeders\Support\DemoDocuments;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

/**
 * Version de test : fournisseurs réels du fichier fournisseurs central 2022 (coordonnées et lots),
 * lots du cahier des charges de préqualification n° ENCC/DCA/001/2026.
 *
 * Ce que ces documents ne donnent pas est SIMULÉ pour la démonstration et signalé comme tel :
 * classement dans les fichiers 1, 2 ou 3, statut, date de création, capacités, pièces (PDF marqués « document
 * fictif »), bons de commande, consultations, marchés et appréciations. Le journal des actions est vidé à la fin.
 * Ne jamais exécuter en production.
 */
class DatabaseSeeder extends Seeder
{
    public const PASSWORD = 'Encc-Demo-2026';

    public const DATA_FILE = __DIR__.'/data/fichier-fournisseurs-2022.php';

    /**
     * Hypothèses de démonstration par fournisseur :
     * fichier, statut, profil de comportement, années d'existence, nature, classe de qualification.
     * Les profils (ponctuel, en retard, cher, peu réactif...) génèrent un historique simulé et donc un classement parlant.
     */
    public const DEMO = [
        // Lot 35 : fichier de type 3 (présélection), type 2 (étrangers et revendeurs), un candidat en attente.
        'LAD TRADE SA' => ['type_2', 'active', 'good', 15, 'fournisseur', null],
        'SARL FLUIDEX EQUIPEMENTS & SERVICES' => ['type_3', 'active', 'good', 12, 'fournisseur', null],
        'SARL GENIE HYDRAULIQUE ET HYDROCARBURE' => ['type_3', 'active', 'average', 9, 'entreprise', 4],
        'NATRA INTERNATIONAL SPA' => ['type_3', 'active', 'excellent', 18, 'fournisseur', null],
        'EPE ANABIB SPA' => ['type_3', 'active', 'late', 30, 'fabricant', null],
        'PRIMEX STEEL TRADING GMBH' => ['type_2', 'active', 'expensive', 20, 'fournisseur', null],
        'HYDRO-INDUSTRIE SARL' => ['type_3', 'pending', 'new', 4, 'fabricant', null],
        'METALLIUM BF' => ['type_1', 'archived', 'average', 10, 'fournisseur', null],
        'TUXOR SPA' => ['type_2', 'active', 'unresponsive', 25, 'fabricant', null],
        'VAN LEEUWEN TUBES SAS' => ['type_2', 'active', 'average', 30, 'fournisseur', null],
        'TROUVAY ET CAUVIN SPA' => ['type_3', 'active', 'excellent', 22, 'fournisseur', null],
        'TUBE AND FITTING INTERNATIONAL GMBH' => ['type_2', 'suspended', 'late', 14, 'fournisseur', null],
        'COMMERCIALE TUBI ACCIAIO SPA' => ['type_2', 'active', 'good', 20, 'fournisseur', null],
        'SARL PRO-DISTRIBUTEUR' => ['type_2', 'active', 'good', 11, 'fournisseur', null],
        // GPL, hydrocarbures, automatisation, instrumentation.
        'KSB ALGERIE EURL' => ['type_3', 'active', 'good', 16, 'fournisseur', null],
        'ARMATURY GROUP AS' => ['type_2', 'active', 'expensive', 25, 'fabricant', null],
        'PETROLAND POMPA SANAYI VE TIC AS' => ['type_2', 'pending', 'new', 15, 'fabricant', null],
        'PIERO FIORENTINI' => ['type_3', 'active', 'good', 30, 'fabricant', null],
        'HMT RUBBAGLAS LTD' => ['type_2', 'active', 'average', 20, 'fabricant', null],
        'ALPHAS POMPES' => ['type_3', 'active', 'average', 8, 'fournisseur', null],
        'KC PROSUPPLY' => ['type_1', 'active', 'unresponsive', 10, 'fournisseur', null],
        'PROFOAM INTERNATIONAL' => ['type_2', 'active', 'good', 18, 'fabricant', null],
        'ISOIL IMPIANTI' => ['type_2', 'active', 'excellent', 30, 'fabricant', null],
        'EURL EL AHRASSIA GRANDS TRAVAUX ET CARRIERES' => ['type_3', 'active', 'late', 7, 'entreprise', 5],
        'SIEMENS SPA' => ['type_3', 'active', 'expensive', 25, 'fournisseur', null],
        'SARL STC CO' => ['type_3', 'active', 'good', 10, 'entreprise', 6],
        'SOFLU-TECH' => ['type_1', 'active', 'average', 6, 'fournisseur', null],
        'SEGITEC PROCESS AUTOMATION' => ['type_3', 'active', 'new', 4, 'entreprise', 2],
        // Concassage, feu et gaz, hydraulique, bardage.
        'LIEBHERR EXPORT AG' => ['type_2', 'active', 'excellent', 40, 'fabricant', null],
        'SARL PI MAKINA' => ['type_2', 'active', 'good', 12, 'fabricant', null],
        'EURL LAKELEC' => ['type_3', 'active', 'good', 9, 'entreprise', 4],
        'MATEX SERVICES SA' => ['type_1', 'active', 'average', 15, 'fournisseur', null],
        'INDUSTRIE SERVICES INTERNATIONAL (I.S.I)' => ['type_1', 'active', 'late', 8, 'fournisseur', null],
        'INPROTEC SRL' => ['type_1', 'archived', 'unresponsive', 20, 'fournisseur', null],
        'SARL AQUA CONFORTHERM' => ['type_1', 'active', 'average', 6, 'fournisseur', null],
        'SARL SOUIPANEL' => ['type_3', 'active', 'excellent', 12, 'fabricant', null],
        'BATI COMPOS SPA' => ['type_3', 'active', 'good', 10, 'fabricant', null],
        // Levage, soudage, EPI, quincaillerie.
        'EURL DMAA' => ['type_2', 'active', 'good', 7, 'fournisseur', null],
        'SARL LES FRERES FARAH' => ['type_1', 'active', 'new', 3, 'fournisseur', null],
        'BOAT LIFT S.R.L' => ['type_2', 'active', 'expensive', 20, 'fabricant', null],
        'BIETMI' => ['type_2', 'active', 'late', 14, 'fabricant', null],
        'INDUSTRIAS ELECTROMECANICAS GH S.A' => ['type_2', 'active', 'excellent', 40, 'fabricant', null],
        'SARL SAYAL CRANE SYSTEME' => ['type_2', 'suspended', 'unresponsive', 15, 'fabricant', null],
        'MAISON SOUDAGE' => ['type_1', 'active', 'excellent', 12, 'fournisseur', null],
        'EURL HOSNA KAMEL' => ['type_1', 'active', 'good', 8, 'fournisseur', null],
        'AFRICA PROTECTION' => ['type_1', 'active', 'good', 10, 'fabricant', null],
        'SARL BATIVERT' => ['type_1', 'active', 'late', 6, 'fournisseur', null],
        'FRIKAT CONFECTION ETS HAMROUZE' => ['type_1', 'active', 'expensive', 9, 'fabricant', null],
        'KALTENBACH SAS' => ['type_2', 'active', 'expensive', 30, 'fabricant', null],
        'EURL PPG ALGERIE PEINTURES ET REVETEMENTS' => ['type_2', 'active', 'good', 10, 'fabricant', null],
        // Traitement des eaux, bureautique, pièces de rechange.
        'ENVEX SPA' => ['type_2', 'active', 'average', 12, 'fournisseur', null],
        'METITO OVERSEAS LIMITED' => ['type_2', 'active', 'good', 15, 'fournisseur', null],
        'SARL IONIX ALGERIE' => ['type_2', 'pending', 'new', 2, 'fournisseur', null],
        'SARL ALGEMATIC' => ['type_1', 'active', 'excellent', 14, 'fournisseur', null],
        'EURL SMART LINK IT SOLUTIONS' => ['type_1', 'active', 'good', 6, 'fournisseur', null],
        'PAPETERIE AN-NASR' => ['type_1', 'active', 'unresponsive', 20, 'fournisseur', null],
        'SARL TECHNIQUE ALGERIE SERVICE (TAS)' => ['type_2', 'active', 'average', 11, 'fournisseur', null],
        'ETS YAZID MESSAOUD' => ['type_1', 'active', 'new', 3, 'fournisseur', null],
    ];

    /**
     * Cas de démonstration de la présélection COPEO (fichier de type 3), en mois depuis la décision.
     * Les autres fournisseurs de type 3 actifs et expérimentés sont présélectionnés il y a 4 à 6 mois.
     */
    private const PRESELECTION_MONTHS = [
        'EURL LAKELEC' => 22,                              // expire dans deux mois
        'SARL GENIE HYDRAULIQUE ET HYDROCARBURE' => 26,     // expirée : plus consulté
    ];

    // Candidats de type 3 jamais inscrits : société étrangère (article 05) et dossier incomplet.
    private const NOT_PRESELECTED = ['PIERO FIORENTINI', 'SEGITEC PROCESS AUTOMATION'];

    // Pièces volontairement absentes, pour montrer un dossier incomplet.
    private const MISSING_DOCUMENTS = [
        'SEGITEC PROCESS AUTOMATION' => ['Bilans des trois derniers exercices', 'Organigramme', 'Documentation technique (normes et exigences)'],
        'HYDRO-INDUSTRIE SARL' => ['Attestation de dépôt légal des comptes sociaux', 'Liste des moyens matériels'],
        'KC PROSUPPLY' => ['Extrait de rôle'],
        'SARL BATIVERT' => ['Extrait de rôle'],
        'ENVEX SPA' => ['Attestation CASNOS'],
    ];

    // Fiche créée mais encore vide : seule une fiche sans pièce ni historique peut être supprimée.
    private const WITHOUT_DOCUMENTS = ['SARL IONIX ALGERIE'];

    /**
     * Lignes du fichier 2022 (coordonnées réelles). Vide si le fichier de données n'est pas présent.
     *
     * @return list<array<string, mixed>>
     */
    public static function rows(): array
    {
        return is_file(self::DATA_FILE) ? require self::DATA_FILE : [];
    }

    /**
     * @return array<string, string>
     */
    public static function profiles(): array
    {
        return array_map(fn (array $demo) => $demo[2], self::DEMO);
    }

    public function run(): void
    {
        Storage::disk('local')->deleteDirectory('supplier-documents');
        Storage::disk('local')->deleteDirectory('engagements');

        $admin = $this->user('Administrateur Démo', 'admin@encc.test', Role::Admin);
        $manager = $this->user('Responsable DCA Démo', 'responsable@encc.test', Role::ManagerDca);
        $agent = $this->user('Agent DCA Démo', 'agent@encc.test', Role::AgentDca);
        $this->user('Direction Démo', 'direction@encc.test', Role::Director);

        // Les lots génériques de l'installation sont remplacés par ceux du cahier des charges.
        Lot::query()->whereNull('number')->whereDoesntHave('suppliers')->delete();
        $this->call(CdcLotSeeder::class);
        $lots = Lot::query()->get()->keyBy('number');

        $rows = self::rows();

        if ($rows === []) {
            $this->command?->warn('Fichier '.self::DATA_FILE.' absent : aucun fournisseur créé.');

            return;
        }

        foreach ($rows as $index => $row) {
            [$category, $status, $profile, $years, $businessType, $qualificationClass] = self::DEMO[$row['name']]
                ?? ['type_1', 'pending', 'new', 3, null, null];
            Auth::setUser($agent);

            $supplier = Supplier::create([
                'name' => $row['name'],
                'legal_form' => $row['legal_form'],
                'category' => $category,
                'founded_at' => today()->subYears($years)->subMonths($index % 11),
                'address' => $row['address'],
                'wilaya' => $row['wilaya'],
                'country' => $row['country'],
                'phone' => $row['phones'][0] ?? null,
                'fax' => $row['fax'],
                'email' => $row['emails'][0] ?? null,
                'contact_name' => $row['contact'],
                'contact_phone' => $row['phones'][1] ?? null,
                'contact_email' => $row['emails'][1] ?? null,
                'activity' => $lots[$row['lots'][0]]->name,
                'observation' => $this->observation($row, $profile),
                'created_by' => $agent->id,
                ...$this->capacities($category, $businessType, $qualificationClass, $years, $index),
            ]);
            // Par numéro du cahier des charges (only() d'une collection Eloquent filtrerait sur l'identifiant).
            $supplier->lots()->sync(array_map(fn (int $number) => $lots[$number]->id, $row['lots']));
            $supplier->load('lots');

            if (! in_array($supplier->name, self::WITHOUT_DOCUMENTS, true)) {
                $this->addDocuments($supplier, $index, $agent);
            }

            if ($status !== 'pending') {
                Auth::setUser($manager);
                $supplier->update([
                    'status' => $status,
                    'status_reason' => match ($status) {
                        'active' => 'Repris du fichier central 2022, dossier vérifié',
                        'suspended' => 'Retards de livraison et relances sans réponse (simulation)',
                        default => 'Aucune réponse aux consultations depuis 2022, coordonnées à mettre à jour (simulation)',
                    },
                ]);

                $this->preselect($supplier, $profile, $index);
            }
        }

        Auth::setUser($agent);
        $this->engagements($agent);

        // Le journal des actions repart à zéro : la version de test commence propre.
        ActivityLog::query()->truncate();

        Auth::setUser($admin);
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function observation(array $row, string $profile): string
    {
        return implode("\n", array_filter([
            "Repris du fichier fournisseurs central 2022 ({$row['source']}). NIF, NIS et registre de commerce à compléter depuis le dossier.",
            // Le fichier 2022 donne parfois plus de deux numéros ou adresses : rien n'est perdu.
            count($row['phones']) > 2 ? 'Autres téléphones : '.implode(' ; ', array_slice($row['phones'], 2)).'.' : null,
            count($row['emails']) > 2 ? 'Autres e-mails : '.implode(' ; ', array_slice($row['emails'], 2)).'.' : null,
            'Date de création, capacités, pièces et historique : données de simulation.',
            match ($profile) {
                'late' => 'Retards répétés constatés sur les dernières affaires (simulation).',
                'expensive' => 'Bonne qualité, prix souvent au-dessus du marché (simulation).',
                'unresponsive' => 'Répond rarement aux consultations : relancer par téléphone (simulation).',
                default => null,
            },
        ]));
    }

    /**
     * Capacités simulées (barème de l'analyse technique). Une partie des fichiers 1 et 2 reste non renseignée.
     *
     * @return array<string, mixed>
     */
    private function capacities(string $category, ?string $businessType, ?int $qualificationClass, int $years, int $index): array
    {
        if ($category !== 'type_3' && $index % 3 === 0) {
            return ['business_type' => $businessType];
        }

        $size = $category === 'type_3' ? 2 : 1;

        return [
            'business_type' => $businessType,
            'qualification_class' => $qualificationClass,
            'staff_count' => $size * 3 + $index % 5,
            'equipment_count' => $size * 2 + $index % 4,
            'share_capital' => ($size * 5 + $index % 7) * 2_000_000,
            'average_revenue' => ($size * 40 + $years * 3 + $index % 9) * 1_500_000,
        ];
    }

    /**
     * Présélection COPEO : décision récente, proche de l'expiration, expirée, ou candidat pas encore inscrit.
     * La note technique reprend la partie calculée par l'application et ajoute l'appréciation de la COPEO.
     */
    private function preselect(Supplier $supplier, string $profile, int $index): void
    {
        if ($supplier->category !== SupplierCategory::Type3
            || $profile === 'new'
            || in_array($supplier->name, self::NOT_PRESELECTED, true)) {
            return;
        }

        $supplier->load('lots', 'documents');
        $computed = collect(PrequalificationGrid::evaluate($supplier))->max('computed') ?? 0;
        $monthsAgo = self::PRESELECTION_MONTHS[$supplier->name] ?? 4 + $index % 3;
        $decidedAt = today()->subMonths($monthsAgo);

        $supplier->update([
            'preselected_at' => $decidedAt,
            'preselection_reference' => sprintf('PV n° %03d/%d (simulation)', 10 + $index, $decidedAt->year),
            'preselection_score' => min(100, $computed + 12 + $index % 7),
        ]);
    }

    /**
     * Historique simulé : bons de commande, consultations et marchés des fournisseurs actifs, suspendus ou archivés.
     * Le profil de démonstration (ponctuel, en retard…) règle le respect des délais et l'appréciation.
     */
    private function engagements(User $agent): void
    {
        $profiles = collect(self::DEMO)->map(fn (array $demo) => $demo[2]);
        $types = [ProcurementType::PurchaseOrder, ProcurementType::Consultation, ProcurementType::PurchaseOrder, ProcurementType::Contract];
        $amounts = [
            ProcurementType::PurchaseOrder->value => [380_000, 950_000, 1_450_000],
            ProcurementType::Consultation->value => [2_400_000, 5_800_000, 9_700_000],
            ProcurementType::Contract->value => [24_000_000, 48_500_000, 87_000_000],
        ];
        $counter = 0;

        foreach (Supplier::query()->where('status', '!=', 'pending')->with('lots')->orderBy('id')->get() as $index => $supplier) {
            $profile = $profiles[$supplier->name] ?? 'average';
            $count = match ($profile) {
                'excellent' => 4,
                'good', 'late', 'expensive' => 3,
                'unresponsive' => 1,
                default => 2,
            };

            for ($k = 0; $k < $count; $k++) {
                $counter++;
                $type = $types[($index + $k) % count($types)];
                $lot = $supplier->lots->values()[$k % max(1, $supplier->lots->count())] ?? null;
                $awardedAt = today()->subDays(40 + (($index * 37 + $k * 71) % 520));
                $dueAt = $awardedAt->addDays([30, 45, 60, 90][($index + $k) % 4]);
                $prefix = match ($type) {
                    ProcurementType::PurchaseOrder => 'BC',
                    ProcurementType::Consultation => 'CONS',
                    ProcurementType::Contract => 'MARCHE',
                };
                $done = $dueAt->lt(today()) && ($k > 0 || $index % 4 !== 0);
                $late = $profile === 'late' || ($profile === 'average' && $k % 2 === 1);
                $completedAt = $done ? $dueAt->addDays($late ? 12 + $index % 20 : -($index % 9)) : null;
                $completedAt = $completedAt?->gt(today()) ? today() : $completedAt;

                $engagement = $supplier->procurements()->create([
                    'type' => $type,
                    'reference' => sprintf('%s-%d-%03d', $prefix, $awardedAt->year, $counter),
                    'title' => ($lot?->name ?? 'Fournitures diverses').' (simulation)',
                    'amount' => $amounts[$type->value][($index + $k) % 3] + ($index % 7) * 15_000,
                    'awarded_at' => $awardedAt,
                    'due_at' => $dueAt,
                    'completed_at' => $completedAt,
                    'quality_rating' => $completedAt ? match ($profile) {
                        'excellent' => 5,
                        'good' => 4,
                        'late' => 3,
                        'expensive' => 4,
                        default => 3,
                    } : null,
                    'completion_note' => $completedAt ? ($late ? 'Livré en retard, conforme (simulation)' : 'Conforme, réception sans réserve (simulation)') : null,
                    'state' => $completedAt ? ProcurementState::Completed : ProcurementState::Awarded,
                    'created_by' => $agent->id,
                ]);
                $document = DemoDocuments::engagement($engagement, $supplier, $lot?->label() ?? '-');
                $engagement->update(['document_path' => $document['path'], 'document_original_name' => $document['original_name']]);
            }
        }
    }

    private function user(string $name, string $email, Role $role): User
    {
        return User::factory()->create([
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'password' => self::PASSWORD,
        ]);
    }

    /**
     * Pièces PDF fictives. Les dates sont relatives à aujourd'hui pour que les alertes restent visibles.
     */
    private function addDocuments(Supplier $supplier, int $index, User $user): void
    {
        $expiries = [
            'Registre de commerce' => null,
            'Carte NIF' => null,
            'Attestation CNAS' => today()->addDays([200, -12, 18, 95, 8, 150, 240][$index % 7]),
            'Attestation CASNOS' => today()->addDays([120, 60, 240, 25, -40, 180, 300][$index % 7]),
            'Extrait de rôle' => today()->addDays([300, 45, 90, 210, 130, 70, 160][$index % 7]),
        ];

        if ($supplier->category === SupplierCategory::Type3) {
            $expiries += [
                'Statuts de la société' => null,
                'Bilans des trois derniers exercices' => null,
                'Attestation de dépôt légal des comptes sociaux' => today()->addMonths(7),
                'RIB' => null,
                // Article 05 : attestation de solvabilité de moins de deux mois.
                'Attestation bancaire de solvabilité' => today()->addDays([40, 12, 55, 25, -5][$index % 5]),
                'Attestation de qualification professionnelle' => today()->addYear(),
                'Documentation technique (normes et exigences)' => null,
                'Liste du personnel' => null,
                'Organigramme' => null,
                'Cahier des charges paraphé et signé' => null,
                'Fiche « Fichier fournisseurs » (annexe 7)' => null,
                'Fiche d’identification du soumissionnaire (annexe 8)' => null,
            ];

            if ($supplier->lots->contains('requires_equipment_list', true)) {
                $expiries[SupplierDocument::EQUIPMENT_LIST] = null;
            }

            if ($supplier->lots->contains('part', LotPart::Works)) {
                $expiries[SupplierDocument::CACOBATPH] = today()->addDays([150, 35, 210, 90, 270][$index % 5]);
            }
        }

        foreach (self::MISSING_DOCUMENTS[$supplier->name] ?? [] as $type) {
            unset($expiries[$type]);
        }

        foreach ($expiries as $type => $expiresAt) {
            $issuedAt = $type === 'Attestation bancaire de solvabilité' ? today()->subMonth() : today()->subMonths(5);
            $this->document($supplier, $type, $issuedAt->toDateString(), $expiresAt?->toDateString(), $user);
        }

        // Références : plusieurs attestations de bonne exécution, qui s'accumulent.
        if ($supplier->category === SupplierCategory::Type3) {
            foreach (array_slice([26, 19, 14, 7, 3], 0, 2 + $index % 4) as $monthsAgo) {
                $this->document($supplier, SupplierDocument::REFERENCE, today()->subMonths($monthsAgo)->toDateString(), null, $user);
            }
        }
    }

    private function document(Supplier $supplier, string $type, string $issuedAt, ?string $expiresAt, User $user): void
    {
        SupplierDocument::create([
            'supplier_id' => $supplier->id,
            'type' => $type,
            'original_name' => str($type)->slug().'.pdf',
            'path' => DemoDocuments::administrative($supplier, $type, $issuedAt, $expiresAt),
            'issued_at' => $issuedAt,
            'expires_at' => $expiresAt,
            'uploaded_by' => $user->id,
        ]);
    }
}
