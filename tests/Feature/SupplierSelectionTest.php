<?php

namespace Tests\Feature;

use App\Enums\LotPart;
use App\Enums\Role;
use App\Enums\SupplierCategory;
use App\Enums\SupplierStatus;
use App\Models\Lot;
use App\Models\Supplier;
use App\Models\SupplierDocument;
use App\Models\User;
use App\Support\PrequalificationGrid;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Règles du fichier fournisseur : numéro, lots, pièces exigées par fichier, présélection (type 3).
 */
class SupplierSelectionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Quelques lots numérotés et rangés dans leur domaine de travail.
        Lot::create(['name' => 'Études', 'number' => 15, 'part' => LotPart::Services]);
        Lot::create(['name' => 'Fournitures', 'number' => 40, 'part' => LotPart::Supplies]);
        Lot::create(['name' => 'Travaux', 'number' => 1, 'part' => LotPart::Works, 'requires_equipment_list' => true]);
    }

    private function as(Role $role): User
    {
        $user = User::factory()->create(['role' => $role]);
        $this->actingAs($user);

        return $user;
    }

    private function attach(Supplier $supplier, array $types): void
    {
        foreach ($types as $type) {
            $supplier->documents()->create(['type' => $type, 'original_name' => 'piece.pdf', 'path' => 'x/piece.pdf']);
        }
    }

    private function type3Candidate(array $lots = ['Études']): Supplier
    {
        $supplier = Supplier::create([
            'name' => 'Candidat Type 3',
            'status' => SupplierStatus::Active,
            'category' => SupplierCategory::Type3,
            'founded_at' => today()->subYears(5),
        ]);
        $supplier->lots()->sync(Lot::whereIn('name', $lots)->pluck('id'));

        return $supplier;
    }

    public function test_a_supplier_gets_an_automatic_number_lots_and_a_contact_person()
    {
        $this->as(Role::AgentDca);
        $lots = Lot::whereIn('name', ['Études', 'Fournitures'])->pluck('id')->all();

        $this->post(route('suppliers.store'), [
            'name' => 'Bureau Exemple',
            'contact_name' => 'M. Contact',
            'contact_phone' => '0550 00 00 00',
            'contact_email' => 'contact@exemple.test',
            'observation' => 'Recommandé par l\'unité',
            'lots' => $lots,
        ])->assertSessionHasNoErrors();

        $supplier = Supplier::firstWhere('name', 'Bureau Exemple');
        $this->assertSame(sprintf('F-%05d', $supplier->id), $supplier->code);
        $this->assertEqualsCanonicalizing($lots, $supplier->lots()->pluck('lots.id')->all());

        // Un numéro saisi est conservé, un doublon est refusé, un numéro effacé ne disparaît pas.
        $this->post(route('suppliers.store'), ['name' => 'Autre', 'code' => 'ANCIEN-12'])->assertSessionHasNoErrors();
        $this->post(route('suppliers.store'), ['name' => 'Doublon', 'code' => 'ANCIEN-12'])->assertSessionHasErrors('code');
        $this->post(route('suppliers.store'), ['name' => 'Bizarre', 'code' => '<script>'])->assertSessionHasErrors('code');

        $this->put(route('suppliers.update', $supplier), ['name' => 'Bureau Exemple', 'code' => ''])->assertSessionHasNoErrors();
        $this->assertSame(sprintf('F-%05d', $supplier->id), $supplier->fresh()->code);
        $this->assertSame([], $supplier->fresh()->lots()->pluck('lots.id')->all());
    }

    public function test_unknown_lots_and_future_creation_dates_are_rejected()
    {
        $this->as(Role::AgentDca);

        $this->post(route('suppliers.store'), ['name' => 'X', 'lots' => [999]])->assertSessionHasErrors('lots.0');
        $this->post(route('suppliers.store'), ['name' => 'Z', 'founded_at' => today()->addDay()->toDateString()])->assertSessionHasErrors('founded_at');
    }

    public function test_every_supplier_needs_the_basic_file_and_the_copeo_file_depends_on_works_lots()
    {
        // Depuis le 29/11/2026 : un seul dossier de base pour tous ; le dossier COPEO complet est facultatif.
        $supplier = Supplier::create(['name' => 'Fournisseur']);
        $this->assertSame(SupplierDocument::REQUIRED_TYPES, $supplier->requiredDocumentTypes());

        $studies = $this->type3Candidate(['Études']);
        $this->assertSame(SupplierDocument::REQUIRED_TYPES, $studies->requiredDocumentTypes());
        $this->assertSame([...SupplierDocument::REQUIRED_TYPES, ...SupplierDocument::TYPE_3_REQUIRED_TYPES], $studies->prequalificationDocumentTypes());
        $this->assertNotContains(SupplierDocument::CACOBATPH, $studies->prequalificationDocumentTypes());

        Lot::where('name', 'Travaux')->update(['part' => LotPart::Works]);
        $works = $this->type3Candidate(['Travaux']);
        $works->update(['name' => 'Entreprise de travaux']);
        $this->assertContains(SupplierDocument::EQUIPMENT_LIST, $works->fresh()->prequalificationDocumentTypes());
        // Article 12, pièce 08 : la caisse du bâtiment et des travaux publics concerne les lots de travaux.
        $this->assertContains(SupplierDocument::CACOBATPH, $works->fresh()->prequalificationDocumentTypes());
    }

    public function test_good_execution_certificates_accumulate_instead_of_replacing_each_other()
    {
        Storage::fake('local');
        $this->as(Role::AgentDca);
        $supplier = Supplier::create(['name' => 'Références']);

        foreach (['projet-a.pdf', 'projet-b.pdf'] as $name) {
            $this->post(route('suppliers.documents.store', $supplier), [
                'type' => 'Attestation de bonne exécution',
                'file' => UploadedFile::fake()->create($name, 10, 'application/pdf'),
            ])->assertSessionHasNoErrors();
        }

        $this->assertSame(2, $supplier->documents()->current()->where('type', 'Attestation de bonne exécution')->count());
    }

    public function test_copeo_preselection_is_reserved_to_managers_and_checks_the_criteria()
    {
        $supplier = $this->type3Candidate();
        $payload = ['preselected_at' => today()->toDateString(), 'preselection_reference' => 'PV COPEO 01/2026', 'preselection_score' => 62];

        $this->as(Role::AgentDca);
        $this->patch(route('suppliers.preselection', $supplier), $payload)->assertForbidden();

        $this->as(Role::ManagerDca);
        $this->patch(route('suppliers.preselection', $supplier), $payload)->assertSessionHasErrors('preselection');

        $this->attach($supplier, [...SupplierDocument::REQUIRED_TYPES, ...SupplierDocument::TYPE_3_REQUIRED_TYPES]);
        $supplier->update(['founded_at' => today()->subYears(2)]);
        $this->patch(route('suppliers.preselection', $supplier), $payload)->assertSessionHasErrors('preselection');

        $supplier->update(['founded_at' => today()->subYears(3)]);
        $this->patch(route('suppliers.preselection', $supplier), $payload)->assertSessionHasNoErrors();

        $supplier->refresh();
        $this->assertSame('valid', $supplier->preselectionStatus());
        $this->assertTrue($supplier->preselectionExpiresAt()->equalTo(today()->addYears(2)));
        $this->assertDatabaseHas('activity_logs', ['action' => 'updated', 'subject_type' => 'Supplier', 'subject_id' => $supplier->id]);
    }

    public function test_preselection_requires_a_national_company_and_a_score_of_at_least_30()
    {
        $supplier = $this->type3Candidate();
        $this->attach($supplier, [...SupplierDocument::REQUIRED_TYPES, ...SupplierDocument::TYPE_3_REQUIRED_TYPES]);
        $payload = ['preselected_at' => today()->toDateString(), 'preselection_reference' => 'PV COPEO 02/2026'];
        $this->as(Role::ManagerDca);

        // Article 18 du cahier des charges : moins de 30/100, le soumissionnaire n'est pas retenu.
        $this->patch(route('suppliers.preselection', $supplier), [...$payload, 'preselection_score' => 29.5])
            ->assertSessionHasErrors('preselection');

        // Article 05 : seules les entreprises nationales ou de droit algérien sont admises.
        $supplier->update(['country' => 'Italie']);
        $this->patch(route('suppliers.preselection', $supplier), [...$payload, 'preselection_score' => 70])
            ->assertSessionHasErrors('preselection');

        $supplier->update(['country' => Supplier::HOME_COUNTRY]);
        $this->patch(route('suppliers.preselection', $supplier), [...$payload, 'preselection_score' => 30])
            ->assertSessionHasNoErrors();
        $this->assertEquals(30, $supplier->fresh()->preselection_score);
    }

    public function test_prequalification_grid_scores_the_measurable_criteria_of_the_specifications()
    {
        $supply = Lot::create(['name' => 'Produits sidérurgiques', 'number' => 35, 'part' => 'fournitures']);
        $works = Lot::create(['name' => 'Montage industriel', 'number' => 8, 'part' => 'travaux']);
        $supplier = Supplier::create([
            'name' => 'Barème', 'category' => 'type_3', 'founded_at' => today()->subYears(12),
            'business_type' => 'fabricant', 'staff_count' => 3, 'equipment_count' => 10, 'qualification_class' => 4,
        ]);
        $supplier->lots()->sync([$supply->id, $works->id]);
        $this->attach($supplier, [SupplierDocument::REFERENCE, SupplierDocument::REFERENCE]);

        $grids = collect(PrequalificationGrid::evaluate($supplier->fresh()))->keyBy('grid');

        // Fourniture : expérience 15 + références 2 x 5 + humains 3 x 4 + fabricant 20.
        $this->assertSame(57.0, $grids['fourniture']['computed']);
        // Prestations : expérience 14 + références 2 x 2 + humains 3 x 2,5 + matériels plafonnés à 15 + classe 4 => 15.
        $this->assertSame(55.5, $grids['prestations']['computed']);
        $this->assertSame(80, $grids['prestations']['computed_max']);
    }

    public function test_the_supplier_form_accepts_the_prequalification_fields()
    {
        $this->as(Role::AgentDca);

        $this->post(route('suppliers.store'), [
            'name' => 'Société étrangère', 'country' => 'Italie', 'fax' => '+39 011 812 9000',
            'contact_name' => 'FERRERO Giuseppe', 'contact_title' => 'Directeur export',
            'share_capital' => '1 500 000,50', 'business_type' => 'fabricant', 'qualification_class' => 6,
            'staff_count' => 12, 'equipment_count' => 4,
        ])->assertSessionHasNoErrors();

        $supplier = Supplier::firstWhere('name', 'Société étrangère');
        $this->assertFalse($supplier->isNational());
        $this->assertEquals(1500000.50, $supplier->share_capital);

        $this->post(route('suppliers.store'), ['name' => 'Sans pays'])->assertSessionHasNoErrors();
        $this->assertTrue(Supplier::firstWhere('name', 'Sans pays')->isNational());

        $this->post(route('suppliers.store'), ['name' => 'Classe 12', 'qualification_class' => 12])
            ->assertSessionHasErrors('qualification_class');
    }

    public function test_preselection_expires_after_two_years_and_is_kept_when_the_card_is_edited()
    {
        $supplier = $this->type3Candidate();
        $supplier->update(['preselected_at' => today()->subYears(2), 'preselection_reference' => 'PV ancien']);
        $this->assertSame('expired', $supplier->preselectionStatus());

        $this->as(Role::AgentDca);
        $this->put(route('suppliers.update', $supplier), ['name' => $supplier->name])->assertSessionHasNoErrors();

        $supplier->refresh();
        $this->assertNotNull($supplier->preselected_at);
        $this->assertSame('expired', $supplier->preselectionStatus());
    }

    public function test_a_supplier_with_an_engagement_cannot_be_deleted()
    {
        $supplier = Supplier::create(['name' => 'Avec historique', 'status' => SupplierStatus::Pending]);
        $supplier->procurements()->create(['type' => 'purchase_order', 'reference' => 'BC-1', 'title' => 'Achat', 'state' => 'awarded']);

        $this->assertFalse($supplier->fresh()->isDeletable());
    }

    public function test_only_managers_and_admins_manage_lots_and_names_stay_unique()
    {
        $this->as(Role::AgentDca);
        $this->get(route('lots.index'))->assertOk();
        $this->post(route('lots.store'), ['name' => 'Électricité', 'part' => 'travaux'])->assertForbidden();

        $this->as(Role::ManagerDca);
        // Le domaine de travail est obligatoire : il se choisit dans la liste fixe.
        $this->post(route('lots.store'), ['name' => 'Électricité'])->assertSessionHasErrors('part');
        $this->post(route('lots.store'), ['name' => 'Électricité', 'part' => 'autre'])->assertSessionHasErrors('part');
        $this->post(route('lots.store'), ['name' => '  Électricité  ', 'part' => 'travaux'])->assertSessionHasNoErrors();
        $this->post(route('lots.store'), ['name' => 'Électricité', 'part' => 'travaux'])->assertSessionHasErrors('name');

        $lot = Lot::firstWhere('name', 'Électricité');
        $this->assertSame(LotPart::Works, $lot->part);
        $this->assertTrue($lot->requires_equipment_list);

        $this->put(route('lots.update', $lot), ['name' => 'Électricité', 'part' => 'travaux', 'is_active' => '0'])->assertSessionHasNoErrors();
        $this->assertFalse($lot->fresh()->is_active);
        $this->assertTrue($lot->fresh()->requires_equipment_list);
    }

    public function test_supplier_list_filters_by_lot_and_work_domain_and_pages_render()
    {
        $this->as(Role::Director);
        Lot::where('name', 'Études')->update(['part' => LotPart::Services]);
        $supplier = $this->type3Candidate();

        $this->get(route('suppliers.index', ['domain' => 'services', 'lot' => Lot::firstWhere('name', 'Études')->id]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('suppliers.total', 1)->where('suppliers.data.0.domains', ['B. Services et études']));
        $this->get(route('suppliers.index', ['domain' => 'travaux']))
            ->assertInertia(fn ($page) => $page->where('suppliers.total', 0));
        $this->get(route('suppliers.show', $supplier))->assertOk();
        $this->get(route('dashboard'))->assertOk();
    }

    public function test_supplier_list_filters_by_wilaya_and_documents_counts_statuses_and_only_accepts_known_sorts()
    {
        $this->as(Role::AgentDca);
        Supplier::create(['name' => 'Alpha Oran', 'wilaya' => 'Oran', 'status' => SupplierStatus::Active]);
        Supplier::create(['name' => 'Beta Alger', 'wilaya' => 'Alger', 'status' => SupplierStatus::Pending]);
        $this->travel(1)->minutes();
        Supplier::create(['name' => 'Gamma Alger', 'wilaya' => 'Alger', 'status' => SupplierStatus::Active]);

        $this->get(route('suppliers.index', ['wilaya' => 'Alger']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('suppliers.total', 2)
                ->where('statusCounts.active', 1)
                ->where('statusCounts.pending', 1)
                ->where('wilayas', ['Alger', 'Oran']));

        // Le compteur par statut ignore le statut choisi, pour pouvoir passer d'un statut à l'autre.
        $this->get(route('suppliers.index', ['wilaya' => 'Alger', 'status' => 'active']))
            ->assertInertia(fn ($page) => $page
                ->where('suppliers.total', 1)
                ->where('statusCounts.pending', 1));

        $this->get(route('suppliers.index', ['documents' => 'attention']))
            ->assertInertia(fn ($page) => $page->where('suppliers.total', 0));
        $this->get(route('suppliers.index', ['documents' => 'ok']))
            ->assertInertia(fn ($page) => $page->where('suppliers.total', 3));

        // Un tri inconnu (tentative d'injection d'une colonne) retombe sur le tri par nom.
        $this->get(route('suppliers.index', ['sort' => 'password desc; --']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('suppliers.data.0.name', 'Alpha Oran'));
        $this->get(route('suppliers.index', ['sort' => 'recent']))
            ->assertInertia(fn ($page) => $page->where('suppliers.data.0.name', 'Gamma Alger'));
    }
}
