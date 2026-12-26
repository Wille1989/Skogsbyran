<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_images', function (Blueprint $table): void {
            $table->string('slot', 64)->primary();
            $table->string('disk', 32);
            $table->string('thumb');
            $table->string('medium');
            $table->string('large');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_images');
    }
};
