<?php

namespace Tests\Feature;

use App\Enums\ProcurementState;
use App\Enums\ProcurementType;
use App\Enums\Role;
use App\Enums\SupplierStatus;
use App\Models\Procurement;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Historique des engagements d'un fournisseur : bons de commande, consultations et marchés (livrable V1).
 */
class EngagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    private function as(Role $role): User
    {
        $user = User::factory()->create(['role' => $role]);
        $this->actingAs($user);

        return $user;
    }

    private function supplier(): Supplier
    {
        return Supplier::create(['name' => 'Fournisseur Test', 'status' => SupplierStatus::Active]);
    }

    private function payload(array $override = []): array
    {
        return [
            'type' => 'purchase_order',
            'reference' => 'BC-2026-001',
            'title' => 'Électrodes de soudage',
            'amount' => '450000',
            'awarded_at' => today()->subDays(20)->toDateString(),
            'due_at' => today()->addDays(10)->toDateString(),
            'state' => 'awarded',
            ...$override,
        ];
    }

    public function test_the_three_types_of_engagement_exist()
    {
        $this->assertSame(['purchase_order', 'consultation', 'contract'], array_column(ProcurementType::options(), 'value'));
        $this->assertSame(['Bon de commande', 'Consultation', 'Marché'], array_column(ProcurementType::options(), 'label'));
    }

    public function test_an_agent_records_an_engagement_with_its_attachment()
    {
        $supplier = $this->supplier();
        $this->as(Role::AgentDca);

        $this->post(route('suppliers.procurements.store', $supplier), $this->payload([
            'document' => UploadedFile::fake()->create('bon-de-commande.pdf', 30, 'application/pdf'),
        ]))->assertSessionHasNoErrors()->assertRedirect();

        $engagement = $supplier->procurements()->sole();
        $this->assertSame(ProcurementType::PurchaseOrder, $engagement->type);
        $this->assertSame('bon-de-commande.pdf', $engagement->document_original_name);
        Storage::disk('local')->assertExists($engagement->document_path);
        // La pièce est stockée hors de l'espace public.
        $this->assertStringStartsWith("engagements/{$supplier->id}/", $engagement->document_path);
    }

    public function test_an_engagement_needs_a_known_type_a_reference_and_a_valid_attachment()
    {
        $supplier = $this->supplier();
        $this->as(Role::AgentDca);

        $this->post(route('suppliers.procurements.store', $supplier), $this->payload(['type' => 'type_3']))
            ->assertSessionHasErrors('type');
        $this->post(route('suppliers.procurements.store', $supplier), $this->payload(['reference' => '']))
            ->assertSessionHasErrors('reference');
        $this->post(route('suppliers.procurements.store', $supplier), $this->payload([
            'document' => UploadedFile::fake()->create('virus.exe', 10, 'application/octet-stream'),
        ]))->assertSessionHasErrors('document');
        $this->post(route('suppliers.procurements.store', $supplier), $this->payload([
            'awarded_at' => today()->toDateString(), 'due_at' => today()->subDay()->toDateString(),
        ]))->assertSessionHasErrors('due_at');

        $this->assertSame(0, Procurement::count());
    }

    public function test_an_engagement_can_be_corrected_and_its_attachment_replaced()
    {
        $supplier = $this->supplier();
        $this->as(Role::AgentDca);
        $this->post(route('suppliers.procurements.store', $supplier), $this->payload());
        $engagement = $supplier->procurements()->sole();

        $this->post(route('procurements.update', $engagement), $this->payload([
            'type' => 'contract',
            'reference' => 'MARCHE-2026-004',
            'document' => UploadedFile::fake()->create('contrat.pdf', 40, 'application/pdf'),
        ]))->assertSessionHasNoErrors();

        $engagement->refresh();
        $this->assertSame(ProcurementType::Contract, $engagement->type);
        $this->assertSame('MARCHE-2026-004', $engagement->reference);
        $this->assertSame('contrat.pdf', $engagement->document_original_name);
    }

    public function test_the_attachment_is_downloaded_through_the_application_and_logged()
    {
        $supplier = $this->supplier();
        $this->as(Role::AgentDca);
        $this->post(route('suppliers.procurements.store', $supplier), $this->payload([
            'document' => UploadedFile::fake()->create('bon.pdf', 10, 'application/pdf'),
        ]));
        $engagement = $supplier->procurements()->sole();

        $this->as(Role::Director);
        $this->get(route('procurements.document', $engagement))->assertOk()->assertDownload('bon.pdf');
        $this->assertDatabaseHas('activity_logs', ['action' => 'downloaded', 'subject_type' => 'Procurement', 'subject_id' => $engagement->id]);

        $this->post('/logout');
        $this->get(route('procurements.document', $engagement))->assertRedirect(route('login'));
    }

    public function test_read_only_profiles_cannot_record_or_change_an_engagement()
    {
        $supplier = $this->supplier();
        $engagement = $supplier->procurements()->create(['type' => 'consultation', 'reference' => 'C-1', 'title' => 'X', 'state' => 'awarded']);

        $this->as(Role::Director);
        $this->post(route('suppliers.procurements.store', $supplier), $this->payload())->assertForbidden();
        $this->post(route('procurements.update', $engagement), $this->payload())->assertForbidden();
        $this->patch(route('procurements.complete', $engagement), ['completed_at' => today()->toDateString(), 'quality_rating' => 4])->assertForbidden();
    }

    public function test_reception_feeds_the_summary_of_the_supplier_card()
    {
        $supplier = $this->supplier();
        $onTime = $supplier->procurements()->create([
            'type' => 'purchase_order', 'reference' => 'BC-1', 'title' => 'A', 'amount' => 100_000, 'state' => 'awarded',
            'awarded_at' => today()->subDays(30), 'due_at' => today()->subDays(5),
        ]);
        $supplier->procurements()->create([
            'type' => 'contract', 'reference' => 'M-1', 'title' => 'B', 'amount' => 900_000, 'state' => 'awarded',
            'awarded_at' => today()->subDays(60), 'due_at' => today()->subDays(10),
        ]);
        $supplier->procurements()->create([
            'type' => 'consultation', 'reference' => 'C-1', 'title' => 'Annulée', 'amount' => 50_000, 'state' => ProcurementState::Cancelled,
        ]);

        $this->as(Role::AgentDca);
        $this->patch(route('procurements.complete', $onTime), [
            'completed_at' => today()->subDays(6)->toDateString(),
            'quality_rating' => 5,
        ])->assertSessionHasNoErrors();

        $this->get(route('suppliers.show', $supplier))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('suppliers/show')
                // L'engagement annulé ne compte pas.
                ->where('engagementSummary.count', 2)
                ->where('engagementSummary.amount', 1_000_000)
                ->where('engagementSummary.by_type.0.label', 'Bon de commande')
                ->where('engagementSummary.by_type.0.count', 1)
                ->where('engagementSummary.by_type.2.label', 'Marché')
                ->where('engagementSummary.by_type.2.amount', 900_000)
                // Un à temps, un en retard non réceptionné.
                ->where('engagementSummary.on_time', 1)
                ->where('engagementSummary.measured', 2)
                ->where('engagementSummary.average_quality', 5)
                ->has('procurements', 3)
                ->where('procurements.0.has_document', false));
    }

    public function test_the_engagement_list_offers_the_suppliers_to_record_an_engagement()
    {
        $supplier = $this->supplier();
        Supplier::create(['name' => 'Ancien fournisseur', 'status' => SupplierStatus::Archived]);

        $this->as(Role::AgentDca);
        $this->get(route('procurements.index'))
            ->assertInertia(fn ($page) => $page
                ->has('suppliers', 1)
                ->where('suppliers.0.value', (string) $supplier->id)
                ->has('procurementStates'));

        $this->as(Role::Director);
        $this->get(route('procurements.index'))
            ->assertInertia(fn ($page) => $page->has('suppliers', 0));
    }

    public function test_the_engagement_list_filters_by_type_and_the_dashboard_counts_them()
    {
        $supplier = $this->supplier();
        foreach (['purchase_order', 'purchase_order', 'consultation', 'contract'] as $i => $type) {
            $supplier->procurements()->create(['type' => $type, 'reference' => "R-{$i}", 'title' => 'X', 'amount' => 1000, 'state' => 'awarded']);
        }

        $this->as(Role::ManagerDca);
        $this->get(route('procurements.index', ['type' => 'purchase_order']))
            ->assertInertia(fn ($page) => $page->where('procurements.total', 2)->where('procurements.data.0.type', 'purchase_order'));
        $this->get(route('procurements.index', ['type' => 'contract']))
            ->assertInertia(fn ($page) => $page->where('procurements.total', 1));

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('engagements.0.count', 2)
                ->where('engagements.1.count', 1)
                ->where('engagements.2.count', 1));
    }

    public function test_the_purchasing_workflow_of_v2_is_not_part_of_this_deliverable()
    {
        $this->as(Role::ManagerDca);

        $this->get('/consultations')->assertNotFound();
        $this->get('/classement')->assertNotFound();
    }
}
