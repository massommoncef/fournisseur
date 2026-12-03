<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('name')->index();
            $table->string('legal_form', 50)->nullable();
            $table->string('trade_register', 50)->nullable()->unique();
            $table->string('tax_id', 50)->nullable()->unique();
            $table->string('statistical_id', 50)->nullable();
            $table->string('tax_article', 50)->nullable();
            $table->string('address')->nullable();
            $table->string('wilaya', 80)->nullable()->index();
            $table->string('phone', 30)->nullable();
            $table->string('email')->nullable();
            $table->string('activity')->nullable()->index();
            $table->string('status')->default('pending')->index();
            $table->string('status_reason')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('suppliers');
    }
};
