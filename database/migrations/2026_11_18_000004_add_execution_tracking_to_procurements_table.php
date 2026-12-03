<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Suivi de l'exécution d'une affaire : délai contractuel, date réelle d'achèvement et appréciation de la prestation.
 * Ces données alimentent le classement des fournisseurs (respect des délais, qualité).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('procurements', function (Blueprint $table) {
            $table->date('due_at')->nullable()->after('awarded_at');
            $table->date('completed_at')->nullable()->after('due_at');
            $table->unsignedTinyInteger('quality_rating')->nullable()->after('completed_at');
            $table->string('completion_note')->nullable()->after('quality_rating');
        });
    }

    public function down(): void
    {
        Schema::table('procurements', function (Blueprint $table) {
            $table->dropColumn(['due_at', 'completed_at', 'quality_rating', 'completion_note']);
        });
    }
};
