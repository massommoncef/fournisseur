<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Premiers « lots » créés avant le cahier des charges : ce sont en réalité des domaines, pas des lots.
     */
    private const LEGACY_LOTS = ['Études', 'Génie civil', 'Travaux', 'Fournitures', 'Prestations de service'];

    public function up(): void
    {
        // Deux directions (DCA et DUS) : les comptes responsable et agent existants sont rattachés à la DCA.
        DB::table('users')->where('role', 'manager')->update(['role' => 'manager_dca']);
        DB::table('users')->where('role', 'agent')->update(['role' => 'agent_dca']);

        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('agent_dca')->change();
        });

        // Les anciens « lots » sans numéro ni domaine disparaissent ; s'ils sont encore rattachés à un fournisseur,
        // ils sont seulement désactivés pour ne pas perdre cette information.
        $legacy = DB::table('lots')->whereNull('number')->whereNull('part')->whereIn('name', self::LEGACY_LOTS);
        $used = DB::table('lot_supplier')->distinct()->pluck('lot_id');

        (clone $legacy)->whereNotIn('id', $used)->delete();
        (clone $legacy)->whereIn('id', $used)->update(['is_active' => false]);
    }

    public function down(): void
    {
        DB::table('users')->whereIn('role', ['manager_dca', 'manager_dus'])->update(['role' => 'manager']);
        DB::table('users')->whereIn('role', ['agent_dca', 'agent_dus'])->update(['role' => 'agent']);

        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('agent')->change();
        });
    }
};
