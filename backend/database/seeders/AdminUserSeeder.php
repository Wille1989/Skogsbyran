<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        if (! $this->command) {
            throw new RuntimeException('Run this seeder interactively.');
        }

        $email = $this->command->ask('Administratörens e-postadress');
        $username = $this->command->ask('Användarnamn');
        $password = $this->command->secret('Nytt lösenord (minst 12 tecken)', false);

        $data = validator([
            'email' => is_string($email) ? mb_strtolower(trim($email)) : null,
            'username' => is_string($username) ? trim($username) : null,
            'password' => $password,
        ], [
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'username' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:12'],
        ])->validate();

        // User hashes the password. Never reset an existing account when seeding.
        User::query()->create([...$data, 'admin' => true, 'email_verified_at' => now()]);
    }
}
