<?php

namespace App\Http\Controllers;

use App\Enums\LotPart;
use App\Enums\SupplierStatus;
use App\Models\Lot;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Référentiel des lots. Un lot n'est jamais supprimé : il est désactivé pour garder l'historique des fiches fournisseurs.
 */
class LotController extends Controller
{
    public function index(): Response
    {
        $counts = Lot::query()
            ->withCount([
                'suppliers as suppliers_count',
                'suppliers as active_suppliers_count' => fn ($query) => $query->where('status', SupplierStatus::Active),
            ])
            ->ordered()
            ->get();

        return Inertia::render('lots/index', [
            'lots' => $counts->map(fn (Lot $lot) => [
                'id' => $lot->id,
                'number' => $lot->number,
                'part' => $lot->part?->value,
                'part_label' => $lot->part?->label(),
                'name' => $lot->name,
                'description' => $lot->description,
                'requires_equipment_list' => $lot->requires_equipment_list,
                'is_active' => $lot->is_active,
                'suppliers_count' => $lot->suppliers_count,
                'active_suppliers_count' => $lot->active_suppliers_count,
            ]),
            'parts' => LotPart::options(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('manage-lots');

        // La liste des moyens matériels fait partie du dossier technique de chaque lot.
        Lot::create([...$this->validated($request), 'requires_equipment_list' => true]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lot ajouté.']);

        return to_route('lots.index');
    }

    public function update(Request $request, Lot $lot): RedirectResponse
    {
        Gate::authorize('manage-lots');

        $lot->update([...$this->validated($request, $lot), 'is_active' => $request->boolean('is_active')]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Lot mis à jour.']);

        return to_route('lots.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Lot $lot = null): array
    {
        if (is_string($request->input('name'))) {
            $request->merge(['name' => Str::squish($request->input('name'))]);
        }

        $validated = $request->validate([
            'number' => ['nullable', 'integer', 'between:1,999', Rule::unique('lots')->ignore($lot?->id)],
            'part' => ['required', Rule::enum(LotPart::class)],
            'name' => ['required', 'string', 'max:120', Rule::unique('lots')->ignore($lot?->id)],
            'description' => ['nullable', 'string', 'max:255'],
        ], [
            'name.unique' => 'Ce lot existe déjà.',
            'number.unique' => 'Ce numéro de lot est déjà attribué.',
            'part.required' => 'Choisissez le domaine de travail du lot.',
        ]);

        return $validated;
    }
}
