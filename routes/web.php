<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LotController;
use App\Http\Controllers\ProcurementController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\SupplierDocumentController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Fichier fournisseur
    Route::resource('suppliers', SupplierController::class);
    Route::patch('suppliers/{supplier}/status', [SupplierController::class, 'updateStatus'])->name('suppliers.status');
    Route::patch('suppliers/{supplier}/preselection', [SupplierController::class, 'updatePreselection'])->name('suppliers.preselection');
    Route::post('suppliers/{supplier}/documents', [SupplierDocumentController::class, 'store'])
        ->middleware('throttle:uploads')
        ->name('suppliers.documents.store');
    Route::post('suppliers/{supplier}/procurements', [ProcurementController::class, 'store'])
        ->middleware('throttle:uploads')
        ->name('suppliers.procurements.store');
    Route::get('documents/{document}/download', [SupplierDocumentController::class, 'download'])->name('documents.download');

    // Lots, regroupés par domaine de travail
    Route::get('lots', [LotController::class, 'index'])->name('lots.index');
    Route::post('lots', [LotController::class, 'store'])->name('lots.store');
    Route::put('lots/{lot}', [LotController::class, 'update'])->name('lots.update');

    // Engagements : bons de commande, consultations et marchés passés avec les fournisseurs
    Route::get('procurements', [ProcurementController::class, 'index'])->name('procurements.index');
    Route::post('procurements/{procurement}', [ProcurementController::class, 'update'])
        ->middleware('throttle:uploads')
        ->name('procurements.update');
    Route::patch('procurements/{procurement}/completion', [ProcurementController::class, 'complete'])->name('procurements.complete');
    Route::get('procurements/{procurement}/document', [ProcurementController::class, 'downloadDocument'])->name('procurements.document');

    // Journal des actions
    Route::get('activity', [ActivityLogController::class, 'index'])->name('activity.index');

    // Comptes utilisateurs (administrateur).
    Route::get('users', [UserController::class, 'index'])->name('users.index');
    Route::post('users', [UserController::class, 'store'])->name('users.store');
    Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
});

require __DIR__.'/settings.php';
