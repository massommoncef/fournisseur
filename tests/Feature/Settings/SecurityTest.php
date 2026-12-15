<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_page_only_offers_the_password_change()
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('security.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/security')
                ->has('passwordRules')
                ->missing('canManageTwoFactor')
                ->missing('canManagePasskeys')
                ->missing('passkeys'));
    }

    public function test_two_factor_and_passkeys_no_longer_exist_on_the_server()
    {
        $this->assertFalse(Features::enabled(Features::twoFactorAuthentication()));
        $this->assertFalse(Features::enabled(Features::passkeys()));

        foreach (['two-factor.login', 'two-factor.enable', 'passkey.login', 'passkey.store', 'well-known.passkeys'] as $name) {
            $this->assertFalse(Route::has($name), "La route {$name} existe encore.");
        }

        $user = User::factory()->create();
        $this->actingAs($user);
        $this->post('/user/two-factor-authentication')->assertNotFound();
        $this->post('/two-factor-challenge')->assertNotFound();
        $this->get('/user/passkeys/options')->assertNotFound();
        $this->post('/passkeys/login')->assertNotFound();

        $this->assertFalse(Schema::hasTable('passkeys'));
        $this->assertFalse(Schema::hasColumn('users', 'two_factor_secret'));
    }

    public function test_password_can_be_updated()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from(route('security.edit'))
            ->put(route('user-password.update'), [
                'current_password' => 'password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('security.edit'));

        $this->assertTrue(Hash::check('new-password', $user->refresh()->password));
    }

    public function test_correct_password_must_be_provided_to_update_password()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from(route('security.edit'))
            ->put(route('user-password.update'), [
                'current_password' => 'wrong-password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasErrors('current_password')
            ->assertRedirect(route('security.edit'));
    }
}
