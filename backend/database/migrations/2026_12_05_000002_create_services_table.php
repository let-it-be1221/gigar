<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('icon', 50)->nullable()->default('toolbox');
            $table->string('line', 150);
            $table->string('short_title', 80)->nullable();
            $table->string('title', 200);
            $table->string('tagline', 300)->nullable();
            $table->text('description');
            $table->string('cover_image', 500)->nullable();
            $table->json('highlights')->nullable();
            $table->boolean('show_on_home')->default(true);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
