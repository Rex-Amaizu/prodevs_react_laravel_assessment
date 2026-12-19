<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            'Frontend Developer' => ['Ada Okafor', 'Marcus Chen', 'Imani Brooks', 'Noah Williams', 'Sofia Reyes', 'Tobi Adeyemi', 'Zara Ahmed', 'Leo Park'],
            'Backend Developer' => ['Chidi Obi', 'Elena Cruz', 'Amara Yusuf', 'Kai Tan', 'Oliver James', 'Fatima Bello', 'Ava Patel', 'Sam Rivers'],
        ];
        foreach ($roles as $title => $names) {
            if (DB::table('roles')->where('title', $title)->exists()) {
                continue;
            }
            $time = ['created_at' => now(), 'updated_at' => now()];
            $id = DB::table('roles')->insertGetId(['title' => $title] + $time);
            foreach ($names as $i => $name) {
                $status = match ($i) {
                    2, 6 => 'Shortlisted',
                    4 => 'Declined',
                    default => 'New',
                };
                DB::table('applications')->insert(['role_id' => $id, 'name' => $name, 'status' => $status] + $time);
            }
        }
    }
}
