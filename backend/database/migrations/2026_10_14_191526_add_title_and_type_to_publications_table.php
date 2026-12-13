<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::table('publications', function (Blueprint $table) {
        $table->string('title', 150)->nullable();
        $table->string('type', 20)->default('conseil'); // conseil | actualite | question
        $table->index('type');
    });
}

public function down(): void
{
    Schema::table('publications', function (Blueprint $table) {
        $table->dropIndex(['type']);
        $table->dropColumn(['title', 'type']);
    });
}
};
