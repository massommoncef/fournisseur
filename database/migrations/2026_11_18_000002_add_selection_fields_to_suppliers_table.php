<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('suppliers', function (Blueprint $table) {
            $table->string('code', 30)->nullable()->unique()->after('id');
            $table->string('category', 20)->nullable()->index()->after('activity');
            $table->date('founded_at')->nullable()->after('category');
            $table->string('contact_name', 150)->nullable()->after('email');
            $table->string('contact_phone', 30)->nullable()->after('contact_name');
            $table->string('contact_email')->nullable()->after('contact_phone');
            $table->text('observation')->nullable()->after('contact_email');
            // Décision de la COPEO pour le fichier de type 3 : la présélection vaut deux ans.
            $table->date('preselected_at')->nullable()->index()->after('status_reason');
            $table->string('preselection_reference', 100)->nullable()->after('preselected_at');
        });

        // Les fiches existantes reçoivent un numéro fournisseur dérivé de leur identifiant.
        DB::table('suppliers')->whereNull('code')->orderBy('id')->each(function (object $supplier) {
            DB::table('suppliers')->where('id', $supplier->id)->update(['code' => sprintf('F-%05d', $supplier->id)]);
        });
    }

    public function down(): void
    {
        Schema::table('suppliers', function (Blueprint $table) {
            $table->dropUnique(['code']);
            $table->dropIndex(['category']);
            $table->dropIndex(['preselected_at']);
            $table->dropColumn([
                'code', 'category', 'founded_at', 'contact_name', 'contact_phone', 'contact_email',
                'observation', 'preselected_at', 'preselection_reference',
            ]);
        });
    }
};
