<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Installation réelle (sans données de démonstration) :
 * - le seul compte administrateur ; les autres comptes (Responsable DCA/DUS, Agent DCA/DUS, Direction)
 *   sont créés ensuite par l'administrateur depuis la page « Comptes » ;
 * - les 60 lots du cahier des charges, rangés par domaine de travail.
 *
 *   php artisan db:seed --class=InitialSeeder
 *
 * Relançable sans doublon. Changez le mot de passe de l'administrateur après la première connexion.
 */
class InitialSeeder extends Seeder
{
    public const ADMIN_EMAIL = 'admin@encc.dz';

    public const ADMIN_PASSWORD = 'admin-d-2026';

    public function run(): void
    {
        $admin = User::firstOrNew(['email' => self::ADMIN_EMAIL]);
        $admin->forceFill([
            'name' => 'Administrateur',
            'role' => Role::Admin,
            'password' => self::ADMIN_PASSWORD,
            'email_verified_at' => now(),
        ])->save();

        $this->call(CdcLotSeeder::class);

        $this->command?->info('Compte administrateur : '.self::ADMIN_EMAIL.' (mot de passe '.self::ADMIN_PASSWORD.').');
    }
}
