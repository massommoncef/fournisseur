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
        foreach ([Role::Manager, Role::Agent, Role::Director] as $role) {
            $this->as($role);
            $this->get(route('users.index'))->assertForbidden();
            $this->post(route('users.store'), [])->assertForbidden();
        }

        $this->as(Role::Admin);
        $this->get(route('users.index'))->assertOk();
    }

    public function test_the_administrator_creates_an_account_and_it_is_logged()
    {
        $this->as(Role::Admin);

        $this->post(route('users.store'), [
            'name' => 'Nadia Benali',
            'email' => 'Nadia.Benali@encc.dz',
            'role' => 'agent',
            'password' => 'MotDePasse2026!',
            'password_confirmation' => 'MotDePasse2026!',
        ])->assertRedirect(route('users.index'));

        $account = User::where('email', 'nadia.benali@encc.dz')->firstOrFail();
        $this->assertSame(Role::Agent, $account->role);
        $this->assertNotNull($account->email_verified_at);
        $this->assertTrue(Hash::check('MotDePasse2026!', $account->password));
        $this->assertDatabaseHas('activity_logs', ['action' => 'created', 'subject_type' => 'User', 'subject_id' => $account->id]);
    }

    public function test_the_administrator_updates_an_account_without_changing_the_password()
    {
        $this->as(Role::Admin);
        $account = User::factory()->create(['role' => Role::Agent, 'password' => 'Ancien2026!']);

        $this->put(route('users.update', $account), [
            'name' => $account->name,
            'email' => $account->email,
            'role' => 'manager',
        ])->assertRedirect(route('users.index'));

        $account->refresh();
        $this->assertSame(Role::Manager, $account->role);
        $this->assertTrue(Hash::check('Ancien2026!', $account->password));
        $log = ActivityLog::where('action', 'updated')->latest('id')->first();
        $this->assertSame(['role' => Role::Manager->label()], $log->changes['new']);
    }

    public function test_the_administrator_cannot_change_their_own_role()
    {
        $admin = $this->as(Role::Admin);

        $this->put(route('users.update', $admin), [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'agent',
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
}
