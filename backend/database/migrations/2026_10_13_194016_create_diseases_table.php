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
    Schema::create('diseases', function (Blueprint $table) {
        $table->id();
        $table->string('disease_key')->unique();   // Tomato___Late_blight
        $table->string('crop_key')->index();       // tomato
        $table->string('problem_key')->nullable()->index(); // late_blight (null إلا كانت النبتة healthy)
        $table->boolean('is_healthy')->default(false);
        $table->string('name_en');
        $table->string('name_fr')->nullable();
        $table->string('name_ar')->nullable();
        $table->string('name_darija')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('diseases');
    }
};
