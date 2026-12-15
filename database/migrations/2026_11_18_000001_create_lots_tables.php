<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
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

        // Plus de lots de départ : les lots du cahier des charges sont créés par CdcLotSeeder,
        // et les domaines (travaux, services et études, fournitures) sont fixes.
    }

    public function down(): void
    {
        Schema::dropIfExists('lot_supplier');
        Schema::dropIfExists('lots');
    }
};
