<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Champs issus de l'ancien fichier fournisseurs central (2022) et du cahier des charges
 * de préqualification n° ENCC/DCA/001/2026 (annexes 4 et 8, barème de l'analyse technique).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('suppliers', function (Blueprint $table) {
            // Fichier 2022 : nombreux fournisseurs étrangers, et un numéro de fax pour chacun.
            $table->string('country', 80)->default('Algérie')->index()->after('wilaya');
            $table->string('fax', 30)->nullable()->after('phone');
            // Annexe 8 : « Nom & prénom de la personne à contacter, en qualité de ».
            $table->string('contact_title', 100)->nullable()->after('contact_name');
            // Annexe 4 : capital social et chiffre d'affaires annuel moyen.
            $table->decimal('share_capital', 16, 2)->nullable()->after('legal_form');
            $table->decimal('average_revenue', 18, 2)->nullable()->after('share_capital');
            // Barème de l'analyse technique : nature, classe de qualification, moyens humains et matériels.
            $table->string('business_type', 20)->nullable()->after('average_revenue');
            $table->unsignedTinyInteger('qualification_class')->nullable()->after('business_type');
            $table->unsignedSmallInteger('staff_count')->nullable()->after('qualification_class');
            $table->unsignedSmallInteger('equipment_count')->nullable()->after('staff_count');
            // Note technique attribuée par la COPEO (sur 100, 30 points minimum pour être retenu).
            $table->decimal('preselection_score', 5, 2)->nullable()->after('preselection_reference');
        });

        Schema::table('lots', function (Blueprint $table) {
            // Numéro du lot à l'article 02 du cahier des charges et partie (travaux, services et études, fournitures).
            $table->unsignedSmallInteger('number')->nullable()->unique()->after('id');
            $table->string('part', 20)->nullable()->index()->after('number');
        });
    }

    public function down(): void
    {
        Schema::table('lots', function (Blueprint $table) {
            $table->dropUnique(['number']);
            $table->dropIndex(['part']);
            $table->dropColumn(['number', 'part']);
        });

        Schema::table('suppliers', function (Blueprint $table) {
            $table->dropIndex(['country']);
            $table->dropColumn([
                'country', 'fax', 'contact_title', 'share_capital', 'average_revenue', 'business_type',
                'qualification_class', 'staff_count', 'equipment_count', 'preselection_score',
            ]);
        });
    }
};
