<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Gestion des comptes utilisateurs : réservée à l'administrateur.
 * L'administrateur crée les comptes et attribue les profils ; il ne saisit rien dans le fichier fournisseurs.
 */
class UserController extends Controller
{
    /**
     * Ce que chaque profil peut faire, affiché sur la page pour choisir le bon profil.
     */
    private const ROLE_DESCRIPTIONS = [
        'manager_dca' => 'DCA : saisit et décide (valide, suspend ou archive les fournisseurs).',
        'manager_dus' => 'DUS : saisit et décide (valide, suspend ou archive les fournisseurs).',
        'agent_dca' => 'DCA : saisit les fournisseurs, leurs documents et leur historique. Aucune décision.',
        'agent_dus' => 'DUS : saisit les fournisseurs, leurs documents et leur historique. Aucune décision.',
        'director' => 'Consulte tout en lecture seule, avec le tableau de bord.',
        'admin' => 'Crée les comptes et consulte le journal des actions. Aucune saisie.',
    ];

    public function index(): Response
    {
        Gate::authorize('manage-users');

        $lastLogins = ActivityLog::query()
            ->where('action', 'login')
            ->whereNotNull('user_id')
            ->groupBy('user_id')
            ->selectRaw('user_id, max(created_at) as last_login')
            ->pluck('last_login', 'user_id');

        return Inertia::render('users/index', [
            'users' => User::query()->orderBy('name')->get()->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role?->value,
                'role_label' => $user->role?->label(),
                'created_at' => $user->created_at?->toDateString(),
                'last_login' => isset($lastLogins[$user->id]) ? (string) $lastLogins[$user->id] : null,
            ]),
            'roles' => collect([Role::ManagerDca, Role::ManagerDus, Role::AgentDca, Role::AgentDus, Role::Director, Role::Admin])->map(fn (Role $role) => [
                'value' => $role->value,
                'label' => $role->label(),
                'description' => self::ROLE_DESCRIPTIONS[$role->value],
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-users');

        $validated = $this->validated($request);

        $user = new User([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'password' => $validated['password'],
        ]);
        // Le compte est créé par l'administrateur : l'adresse e-mail est considérée comme vérifiée.
        $user->forceFill(['email_verified_at' => now()])->save();

        ActivityLog::record('created', $user, ['new' => ['account_name' => $user->name, 'email' => $user->email, 'role' => $user->role->label()]]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Compte créé pour {$user->name}."]);

        return to_route('users.index');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('manage-users');

        $validated = $this->validated($request, $user);

        // Un administrateur ne change pas son propre profil : il risquerait de perdre l'accès à cette page.
        if ($user->is($request->user()) && $validated['role'] !== $user->role->value) {
            throw ValidationException::withMessages(['role' => 'Vous ne pouvez pas modifier votre propre profil.']);
        }

        $old = ['account_name' => $user->name, 'email' => $user->email, 'role' => $user->role->label()];
        $user->fill(collect($validated)->only('name', 'email', 'role')->all());
        if (! empty($validated['password'])) {
            $user->password = $validated['password'];
        }
        $user->save();

        $new = ['account_name' => $user->name, 'email' => $user->email, 'role' => $user->role->label()];
        $changes = array_diff_assoc($new, $old);
        if (! empty($validated['password'])) {
            $changes['password'] = 'modifié';
        }
        ActivityLog::record('updated', $user, ['old' => array_intersect_key($old, $changes), 'new' => $changes]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Compte de {$user->name} mis à jour."]);

        return to_route('users.index');
    }

    /**
     * Suppression d'un compte : réservée à l'administrateur, jamais sur son propre compte.
     * Les fiches, documents et engagements saisis par ce compte sont conservés ; le journal garde la trace de la suppression.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('manage-users');

        if ($user->is($request->user())) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Vous ne pouvez pas supprimer votre propre compte.']);

            return to_route('users.index');
        }

        ActivityLog::record('deleted', $user, ['old' => ['account_name' => $user->name, 'email' => $user->email, 'role' => $user->role->label()]]);
        $user->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Compte de {$user->name} supprimé."]);

        return to_route('users.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?User $user = null): array
    {
        if (is_string($request->input('email'))) {
            $request->merge(['email' => Str::lower(trim($request->input('email')))]);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user?->id)],
            'role' => ['required', Rule::enum(Role::class)],
            // Obligatoire à la création ; à la modification, laissé vide = mot de passe inchangé.
            'password' => [$user ? 'nullable' : 'required', 'confirmed', Password::defaults()],
        ], [
            'email.unique' => 'Un compte existe déjà avec cette adresse e-mail.',
            'password.confirmed' => 'Les deux mots de passe ne correspondent pas.',
        ]);
    }
}
