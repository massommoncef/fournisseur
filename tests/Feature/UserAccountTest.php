<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserAccountTest extends TestCase
{
    use RefreshDatabase;

    private function as(Role $role): User
    {
        $user = User::factory()->create(['role' => $role]);
        $this->actingAs($user);

        return $user;
    }

    public function test_only_the_administrator_reaches_the_accounts_page()
    {
        foreach ([Role::ManagerDca, Role::AgentDca, Role::Director] as $role) {
            $this->as($role);
            $this->get(route('users.index'))->assertForbidden();
            $this->post(route('users.store'), [])->assertForbidden();
        }

        $this->as(Role::Admin);
        $this->get(route('users.index'))->assertOk();
    }

    public function test_the_two_directions_have_their_own_manager_and_agent_profiles_with_the_same_rights()
    {
        foreach ([Role::ManagerDca, Role::ManagerDus] as $role) {
            $user = $this->as($role);
            $this->assertTrue($user->can('change-supplier-status'));
            $this->assertTrue($user->can('manage-lots'));
            $this->assertTrue($user->can('view-dashboard'));
        }

        foreach ([Role::AgentDca, Role::AgentDus] as $role) {
            $user = $this->as($role);
            $this->assertTrue($user->can('manage-suppliers'));
            $this->assertFalse($user->can('change-supplier-status'));
            $this->assertFalse($user->can('view-dashboard'));
        }

        $this->as(Role::Admin);
        $this->get(route('users.index'))->assertInertia(fn ($page) => $page
            ->has('roles', 6)
            ->where('roles.0.label', 'Responsable DCA')
            ->where('roles.1.label', 'Responsable DUS'));
    }

    public function test_only_the_administrator_deletes_an_account_and_never_his_own()
    {
        $account = User::factory()->create(['role' => Role::AgentDus]);

        $this->as(Role::ManagerDca);
        $this->delete(route('users.destroy', $account))->assertForbidden();

        $admin = $this->as(Role::Admin);
        $this->delete(route('users.destroy', $admin))->assertRedirect(route('users.index'));
        $this->assertNotNull($admin->fresh());

        $this->delete(route('users.destroy', $account))->assertRedirect(route('users.index'));
        $this->assertNull($account->fresh());
        $this->assertDatabaseHas('activity_logs', ['action' => 'deleted', 'subject_type' => 'User', 'subject_id' => $account->id]);
    }

    public function test_the_administrator_creates_an_account_and_it_is_logged()
    {
        $this->as(Role::Admin);

        $this->post(route('users.store'), [
            'name' => 'Nadia Benali',
            'email' => 'Nadia.Benali@encc.dz',
            'role' => 'agent_dca',
            'password' => 'MotDePasse2026!',
            'password_confirmation' => 'MotDePasse2026!',
        ])->assertRedirect(route('users.index'));

        $account = User::where('email', 'nadia.benali@encc.dz')->firstOrFail();
        $this->assertSame(Role::AgentDca, $account->role);
        $this->assertNotNull($account->email_verified_at);
        $this->assertTrue(Hash::check('MotDePasse2026!', $account->password));
        $this->assertDatabaseHas('activity_logs', ['action' => 'created', 'subject_type' => 'User', 'subject_id' => $account->id]);
    }

    public function test_the_administrator_updates_an_account_without_changing_the_password()
    {
        $this->as(Role::Admin);
        $account = User::factory()->create(['role' => Role::AgentDca, 'password' => 'Ancien2026!']);

        $this->put(route('users.update', $account), [
            'name' => $account->name,
            'email' => $account->email,
            'role' => 'manager_dca',
        ])->assertRedirect(route('users.index'));

        $account->refresh();
        $this->assertSame(Role::ManagerDca, $account->role);
        $this->assertTrue(Hash::check('Ancien2026!', $account->password));
        $log = ActivityLog::where('action', 'updated')->latest('id')->first();
        $this->assertSame(['role' => Role::ManagerDca->label()], $log->changes['new']);
    }

    public function test_the_administrator_cannot_change_their_own_role()
    {
        $admin = $this->as(Role::Admin);

        $this->put(route('users.update', $admin), [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'agent_dca',
        ])->assertSessionHasErrors('role');

        $this->assertSame(Role::Admin, $admin->fresh()->role);
    }

    public function test_the_administrator_no_longer_enters_data()
    {
        $this->as(Role::Admin);

        $this->get(route('suppliers.create'))->assertForbidden();
        $this->post(route('suppliers.store'), ['name' => 'Essai'])->assertForbidden();
        $this->post(route('lots.store'), ['number' => 99, 'name' => 'Essai'])->assertForbidden();
        $this->get(route('activity.index'))->assertOk();
    }

    public function test_a_forgotten_password_is_reset_from_the_server_console()
    {
        $user = User::factory()->create(['email' => 'agent@encc.dz', 'role' => Role::AgentDca]);

        $this->artisan('compte:mot-de-passe', ['email' => 'agent@encc.dz'])
            ->expectsQuestion('Nouveau mot de passe (saisie masquée)', 'Nouveau-Pass-2026')
            ->expectsQuestion('Confirmez le mot de passe', 'Nouveau-Pass-2026')
            ->assertSuccessful();

        $this->assertTrue(Hash::check('Nouveau-Pass-2026', $user->fresh()->password));
        $this->assertSame(1, ActivityLog::where('subject_id', $user->id)->where('subject_type', 'User')->count());

        $this->artisan('compte:mot-de-passe', ['email' => 'agent@encc.dz'])
            ->expectsQuestion('Nouveau mot de passe (saisie masquée)', 'Autre-Pass-2026')
            ->expectsQuestion('Confirmez le mot de passe', 'different')
            ->assertFailed();
        $this->assertTrue(Hash::check('Nouveau-Pass-2026', $user->fresh()->password));

        $this->artisan('compte:mot-de-passe', ['email' => 'inconnu@encc.dz'])->assertFailed();

        $this->artisan('compte:mot-de-passe', ['--hash' => true])
            ->expectsQuestion('Nouveau mot de passe (saisie masquée)', 'Nouveau-Pass-2026')
            ->expectsQuestion('Confirmez le mot de passe', 'Nouveau-Pass-2026')
            ->assertSuccessful();
    }
}
