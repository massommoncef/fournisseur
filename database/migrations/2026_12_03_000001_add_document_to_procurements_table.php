<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Pièce jointe d'un engagement (bon de commande, contrat, PV de réception…), stockée hors de l'espace public.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('procurements', function (Blueprint $table) {
            $table->string('document_path')->nullable()->after('state');
            $table->string('document_original_name')->nullable()->after('document_path');
        });
    }

    public function down(): void
    {
        Schema::table('procurements', function (Blueprint $table) {
            $table->dropColumn(['document_path', 'document_original_name']);
        });
    }
};
