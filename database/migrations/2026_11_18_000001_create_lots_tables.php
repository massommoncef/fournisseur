<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Lots (domaines) de départ. La liste reste modifiable depuis l'écran « Lots ».
     * Les lots de travaux exigent la liste des moyens matériels pour un fournisseur de type 3.
     */
    private const DEFAULT_LOTS = [
        ['Études', false],
        ['Génie civil', true],
        ['Travaux', true],
        ['Fournitures', false],
        ['Prestations de service', false],
    ];

    public function up(): void
    {
        Schema::create('lots', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120)->unique();
            $table->string('description')->nullable();
            $table->boolean('requires_equipment_list')->default(false);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('lot_supplier', function (Blueprint $table) {
            $table->foreignId('lot_id')->constrained()->restrictOnDelete();
            $table->foreignId('supplier_id')->constrained()->cascadeOnDelete();
            $table->primary(['lot_id', 'supplier_id']);
            $table->index('supplier_id');
        });

        DB::table('lots')->insert(array_map(fn (array $lot) => [
            'name' => $lot[0],
            'requires_equipment_list' => $lot[1],
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ], self::DEFAULT_LOTS));
    }

    public function down(): void
    {
        Schema::dropIfExists('lot_supplier');
        Schema::dropIfExists('lots');
    }
};
