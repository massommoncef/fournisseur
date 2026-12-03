<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Supplier;
use App\Models\SupplierDocument;
use App\Support\PrivateUpload;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SupplierDocumentController extends Controller
{
    public function store(Request $request, Supplier $supplier): RedirectResponse
    {
        Gate::authorize('manage-suppliers');

        $validated = $request->validate([
            'type' => ['required', Rule::in(SupplierDocument::TYPES)],
            'file' => PrivateUpload::rules(),
            'issued_at' => ['nullable', 'date', 'before_or_equal:today'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:issued_at'],
        ]);

        // Disque privé : le fichier n'est accessible que par la route de téléchargement contrôlée.
        $upload = PrivateUpload::store($request->file('file'), "supplier-documents/{$supplier->id}");

        DB::transaction(function () use ($request, $supplier, $validated, $upload) {
            // Un nouveau document du même type remplace le précédent, qui reste dans l'historique.
            // Les références (attestations de bonne exécution) s'accumulent.
            if (! in_array($validated['type'], SupplierDocument::CUMULATIVE_TYPES, true)) {
                $supplier->documents()
                    ->current()
                    ->where('type', $validated['type'])
                    ->get()
                    ->each(fn (SupplierDocument $document) => $document->update(['replaced_at' => now()]));
            }

            $supplier->documents()->create([
                'type' => $validated['type'],
                'original_name' => $upload['original_name'],
                'path' => $upload['path'],
                'issued_at' => $validated['issued_at'] ?? null,
                'expires_at' => $validated['expires_at'] ?? null,
                'uploaded_by' => $request->user()->id,
            ]);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Document ajouté.']);

        return to_route('suppliers.show', $supplier);
    }

    public function download(SupplierDocument $document): StreamedResponse
    {
        $response = PrivateUpload::download($document->path, $document->original_name);

        ActivityLog::record('downloaded', $document);

        return $response;
    }
}
