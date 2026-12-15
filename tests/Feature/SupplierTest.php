<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Enums\SupplierStatus;
use App\Models\ActivityLog;
use App\Models\Supplier;
use App\Models\SupplierDocument;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SupplierTest extends TestCase
{
    use RefreshDatabase;

    private function as(Role $role): User
    {
        $user = User::factory()->create(['role' => $role]);
        $this->actingAs($user);

        return $user;
    }

    private function supplier(array $attributes = []): Supplier
    {
        return Supplier::create(['name' => 'Fournisseur Test', ...$attributes]);
    }

    public function test_guests_cannot_see_suppliers()
    {
        $this->get(route('suppliers.index'))->assertRedirect(route('login'));
    }

    public function test_search_matches_every_word_across_fields_and_treats_wildcards_literally()
    {
        $this->supplier(['name' => 'Acier Un', 'wilaya' => 'Alger']);
        $this->supplier(['name' => 'Acier Deux', 'wilaya' => 'Oran']);

        $this->assertSame(['Acier Un'], Supplier::search('acier  alger')->pluck('name')->all());
        $this->assertCount(2, Supplier::search('acier')->get());
        $this->assertCount(0, Supplier::search('%')->get());
    }

    public function test_new_suppliers_wait_for_validation_and_are_logged()
    {
        $this->as(Role::AgentDca);

        $this->post(route('suppliers.store'), ['name' => 'Nouveau', 'tax_id' => 'NIF-1'])->assertRedirect();

        $supplier = Supplier::firstWhere('name', 'Nouveau');
        $this->assertSame(SupplierStatus::Pending, $supplier->status);
        $this->assertDatabaseHas('activity_logs', ['action' => 'created', 'subject_type' => 'Supplier', 'subject_id' => $supplier->id]);
    }

    public function test_direction_can_read_but_not_create()
    {
        $this->as(Role::Director);

        $this->get(route('suppliers.index'))->assertOk();
        $this->post(route('suppliers.store'), ['name' => 'Interdit'])->assertForbidden();
        $this->assertDatabaseMissing('suppliers', ['name' => 'Interdit']);
    }

    public function test_duplicate_tax_id_is_rejected()
    {
        $this->as(Role::AgentDca);
        $this->supplier(['tax_id' => 'NIF-1']);

        $this->post(route('suppliers.store'), ['name' => 'Doublon', 'tax_id' => 'NIF-1'])->assertSessionHasErrors('tax_id');
    }

    public function test_duplicate_name_is_rejected_even_without_identifiers()
    {
        $this->as(Role::AgentDca);
        $existing = $this->supplier(['name' => 'Grue Fictive EURL']);

        $this->post(route('suppliers.store'), ['name' => '  Grue   Fictive EURL '])->assertSessionHasErrors('name');
        $this->assertSame(1, Supplier::where('name', 'Grue Fictive EURL')->count());

        $this->put(route('suppliers.update', $existing), ['name' => 'Grue Fictive EURL', 'phone' => '0550'])->assertSessionHasNoErrors();
    }

    public function test_a_manager_can_delete_a_pending_empty_record_and_it_is_logged()
    {
        $mistake = $this->supplier(['name' => 'Doublon']);

        $this->as(Role::AgentDca);
        $this->delete(route('suppliers.destroy', $mistake))->assertForbidden();
        $this->as(Role::Admin);
        $this->delete(route('suppliers.destroy', $mistake))->assertForbidden();

        $this->as(Role::ManagerDca);
        $this->delete(route('suppliers.destroy', $mistake))->assertRedirect(route('suppliers.index'));
        $this->assertDatabaseMissing('suppliers', ['id' => $mistake->id]);
        $this->assertDatabaseHas('activity_logs', ['action' => 'deleted', 'subject_id' => $mistake->id, 'subject_label' => 'Doublon']);
    }

    public function test_validated_or_used_records_cannot_be_deleted()
    {
        $active = $this->supplier(['name' => 'Actif', 'status' => 'active']);
        $withHistory = $this->supplier(['name' => 'Avec affaire']);
        $withHistory->procurements()->create(['type' => 'contract', 'reference' => 'M-1', 'title' => 'Test', 'state' => 'awarded']);

        $this->as(Role::ManagerDca);
        foreach ([$active, $withHistory] as $supplier) {
            $this->delete(route('suppliers.destroy', $supplier))->assertRedirect(route('suppliers.show', $supplier));
            $this->assertDatabaseHas('suppliers', ['id' => $supplier->id]);
        }
    }

    public function test_only_a_manager_can_change_status_and_a_reason_is_required()
    {
        $supplier = $this->supplier();
        $payload = ['status' => 'active', 'status_reason' => 'Dossier complet'];

        foreach ([Role::AgentDca, Role::Admin, Role::Director] as $role) {
            $this->as($role);
            $this->patch(route('suppliers.status', $supplier), $payload)->assertForbidden();
        }

        $this->as(Role::ManagerDca);
        $this->patch(route('suppliers.status', $supplier), ['status' => 'active'])->assertSessionHasErrors('status_reason');
        $this->patch(route('suppliers.status', $supplier), $payload)->assertRedirect();

        $this->assertSame(SupplierStatus::Active, $supplier->fresh()->status);
        $log = ActivityLog::where('action', 'updated')->latest('id')->first();
        $this->assertSame('pending', $log->changes['old']['status']);
        $this->assertSame('active', $log->changes['new']['status']);
    }

    public function test_documents_are_private_validated_and_replaced()
    {
        Storage::fake('local');
        $this->as(Role::AgentDca);
        $supplier = $this->supplier();

        $this->post(route('suppliers.documents.store', $supplier), [
            'type' => 'Attestation CNAS',
            'file' => UploadedFile::fake()->create('virus.exe', 10),
        ])->assertSessionHasErrors('file');

        foreach (['ancienne.pdf', 'nouvelle.pdf'] as $name) {
            $this->post(route('suppliers.documents.store', $supplier), [
                'type' => 'Attestation CNAS',
                'file' => UploadedFile::fake()->create($name, 10, 'application/pdf'),
            ])->assertSessionHasNoErrors();
        }

        $this->assertSame(1, $supplier->documents()->current()->count());
        $document = $supplier->documents()->current()->first();
        $this->assertSame('nouvelle.pdf', $document->original_name);
        Storage::disk('local')->assertExists($document->path);

        $this->get(route('documents.download', $document))->assertOk();
        $this->assertDatabaseHas('activity_logs', ['action' => 'downloaded', 'subject_id' => $document->id]);

        auth()->logout();
        $this->get(route('documents.download', $document))->assertRedirect(route('login'));
    }

    public function test_document_validity_is_computed_from_its_expiry_date()
    {
        $this->assertSame('expired', (new SupplierDocument(['expires_at' => today()->subDay()]))->validity());
        $this->assertSame('expiring', (new SupplierDocument(['expires_at' => today()->addDays(10)]))->validity());
        $this->assertSame('valid', (new SupplierDocument(['expires_at' => today()->addDays(90)]))->validity());
        $this->assertSame('permanent', (new SupplierDocument)->validity());
    }

    public function test_activity_log_is_limited_to_administrators()
    {
        $this->as(Role::AgentDca);
        $this->get(route('activity.index'))->assertForbidden();

        $this->as(Role::Admin);
        $this->get(route('activity.index'))->assertOk();
    }

    public function test_agents_are_sent_from_the_dashboard_to_the_supplier_list()
    {
        $this->as(Role::AgentDca);
        $this->get(route('dashboard'))->assertRedirect(route('suppliers.index'));
    }
}
