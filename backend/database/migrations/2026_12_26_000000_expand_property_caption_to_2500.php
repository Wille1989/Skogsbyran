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
        Schema::table('properties', function (Blueprint $table): void {
            $table->string('caption', 2500)->nullable()->change();
        });
    }

    public function down(): void
    {
        $length = DB::getDriverName() === 'sqlite' ? 'length' : 'char_length';

        if (DB::table('properties')->whereRaw("{$length}(caption) > 700")->exists()) {
            throw new RuntimeException('Det finns fastighetsbeskrivningar som är längre än 700 tecken.');
        }

        Schema::table('properties', function (Blueprint $table): void {
            $table->string('caption', 700)->nullable()->change();
        });
    }
};
