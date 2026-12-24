<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pending_file_deletions', function (Blueprint $table): void {
            $table->id();
            $table->string('disk', 32);
            $table->string('storage_key', 1024);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        if (DB::table('pending_file_deletions')->exists()) {
            throw new RuntimeException('Complete pending file deletions before rolling back.');
        }

        Schema::dropIfExists('pending_file_deletions');
    }
};
