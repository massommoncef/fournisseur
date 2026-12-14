<?php

namespace App\Providers;

use App\Enums\Role;
use App\Models\ActivityLog;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Login;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureAuthorization();
        $this->configureRateLimiting();

        Event::listen(Login::class, fn (Login $event) => ActivityLog::record(
            'login',
            user: $event->user instanceof User ? $event->user : null,
        ));
    }

    /**
     * Droits par profil, issus de la section 3 de la spécification.
     */
    protected function configureAuthorization(): void
    {
        // L'administrateur ne saisit rien : il gère les comptes et consulte le journal.
        Gate::define('manage-suppliers', fn (User $user) => $user->hasRole(Role::Manager, Role::Agent));
        Gate::define('change-supplier-status', fn (User $user) => $user->hasRole(Role::Manager));
        Gate::define('delete-suppliers', fn (User $user) => $user->hasRole(Role::Manager));
        Gate::define('view-dashboard', fn (User $user) => $user->hasRole(Role::Admin, Role::Manager, Role::Director));
        Gate::define('view-activity', fn (User $user) => $user->hasRole(Role::Admin));
        Gate::define('manage-users', fn (User $user) => $user->hasRole(Role::Admin));

        // Les décisions (statut d'un fournisseur, présélection COPEO) sont réservées au responsable.
        Gate::define('record-preselection', fn (User $user) => $user->hasRole(Role::Manager));
        Gate::define('manage-lots', fn (User $user) => $user->hasRole(Role::Manager));
    }

    /**
     * Limite les envois de fichiers et les saisies répétées pour protéger le serveur.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('uploads', fn (Request $request) => Limit::perMinute(30)->by($request->user()?->id ?: $request->ip()));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        // Hors production, toute requête cachée (chargement paresseux, source des lenteurs « N+1 »)
        // ou tout attribut inexistant lève une erreur : les tests les détectent avant la mise en service.
        Model::shouldBeStrict(! app()->isProduction());

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
