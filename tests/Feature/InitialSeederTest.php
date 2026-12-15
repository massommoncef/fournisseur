<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\Lot;
use App\Models\User;
use Database\Seeders\InitialSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class InitialSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_real_installation_creates_only_the_administrator_and_the_lots()
    {
        $this->seed(InitialSeeder::class);
        $this->seed(InitialSeeder::class); // relançable sans doublon

        $this->assertSame(1, User::count());
        $admin = User::firstOrFail();
        $this->assertSame('admin@encc.dz', $admin->email);
        $this->assertSame(Role::Admin, $admin->role);
        $this->assertNotNull($admin->email_verified_at);
        $this->assertTrue(Hash::check('admin-d-2026', $admin->password));

        // Les domaines de travail ne sont pas des lots : chaque lot est numéroté et rangé dans un domaine.
        $this->assertSame(60, Lot::count());
        $this->assertSame(0, Lot::whereNull('part')->orWhereNull('number')->count());
    }
}
