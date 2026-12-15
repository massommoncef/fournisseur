<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_page_is_displayed()
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get(route('profile.edit'))->assertOk();
    }

    public function test_only_the_name_can_be_changed_from_the_profile()
    {
        $user = User::factory()->create(['email' => 'agent@encc.dz']);

        $this->actingAs($user)
            ->patch(route('profile.update'), ['name' => 'Nouveau Nom', 'email' => 'autre@encc.dz'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile.edit'));

        $user->refresh();
        $this->assertSame('Nouveau Nom', $user->name);
        // L'adresse e-mail est gérée par l'administrateur : elle ne change pas, et le compte reste vérifié.
        $this->assertSame('agent@encc.dz', $user->email);
        $this->assertNotNull($user->email_verified_at);
    }

    public function test_users_cannot_delete_their_own_account()
    {
        $user = User::factory()->create();

        $this->actingAs($user)->delete('/settings/profile', ['password' => 'password'])->assertStatus(405);

        $this->assertNotNull($user->fresh());
    }
}
