<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('icon', 50)->nullable()->default('box');
            $table->string('title', 200);
            $table->string('tagline', 300)->nullable();
            $table->text('description');
            $table->text('long_description')->nullable();
            $table->string('cover_image', 500)->nullable();
            $table->json('features')->nullable();
            $table->boolean('in_sidebar')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
