<?php

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
 * Mot de passe oublié sans envoi d'e-mail : réinitialisation depuis le serveur.
 *   php artisan compte:mot-de-passe nom@encc.dz   → change le mot de passe du compte
 *   php artisan compte:mot-de-passe --hash        → affiche seulement le hash, à coller dans la colonne users.password
 * Le mot de passe est saisi masqué (il n'apparaît ni à l'écran ni dans l'historique du terminal).
 */
Artisan::command('compte:mot-de-passe {email? : Adresse e-mail du compte} {--hash : Afficher seulement le hash, sans rien modifier}', function () {
    $email = $this->argument('email');
    $user = null;

    if (! $this->option('hash')) {
        $email ??= $this->ask('Adresse e-mail du compte');
        $user = User::where('email', $email)->first();

        if (! $user) {
            $this->error("Aucun compte avec l'adresse {$email}.");

            return 1;
        }

        $this->info("Compte : {$user->name} ({$user->role->label()})");
    }

    $password = (string) $this->secret('Nouveau mot de passe (saisie masquée)');
    $confirmation = (string) $this->secret('Confirmez le mot de passe');

    if ($password !== $confirmation) {
        $this->error('Les deux mots de passe ne correspondent pas. Rien n\'a été modifié.');

        return 1;
    }

    if (mb_strlen($password) < 8) {
        $this->error('Le mot de passe doit contenir au moins 8 caractères. Rien n\'a été modifié.');

        return 1;
    }

    if ($this->option('hash')) {
        $this->line('Hash à coller dans la colonne « password » de la table « users » :');
        $this->line(Hash::make($password));

        return 0;
    }

    $user->forceFill(['password' => Hash::make($password), 'remember_token' => null])->save();
    ActivityLog::record('updated', $user, ['old' => [], 'new' => ['password' => 'modifié (console serveur)']], $user);

    $this->info("Mot de passe de {$user->name} modifié. Communiquez-le à l'utilisateur.");

    return 0;
})->purpose("Réinitialiser le mot de passe d'un compte (ou afficher seulement son hash)");
