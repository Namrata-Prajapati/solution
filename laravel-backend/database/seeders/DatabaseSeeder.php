<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Project;
use App\Models\Task;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create Admin
        $admin = User::create([
            'name'     => 'Admin User',
            'email'    => 'admin@taskmanager.com',
            'password' => Hash::make('password123'),
            'role'     => 'admin',
        ]);

        // Create Member
        $member = User::create([
            'name'     => 'John Member',
            'email'    => 'member@taskmanager.com',
            'password' => Hash::make('password123'),
            'role'     => 'member',
        ]);

        // Create a sample project
        $project = Project::create([
            'name'        => 'Website Redesign',
            'description' => 'Complete overhaul of the company website',
            'created_by'  => $admin->id,
        ]);

        // Create sample tasks
        Task::create([
            'project_id'  => $project->id,
            'title'       => 'Design homepage mockup',
            'description' => 'Create wireframes and high-fidelity designs for the homepage',
            'status'      => 'TODO',
            'priority'    => 'HIGH',
            'due_date'    => now()->addDays(7)->toDateString(),
            'assigned_to' => $member->id,
        ]);

        Task::create([
            'project_id'  => $project->id,
            'title'       => 'Setup project repository',
            'description' => 'Initialize GitHub repo and CI/CD pipeline',
            'status'      => 'DONE',
            'priority'    => 'HIGH',
            'due_date'    => now()->subDays(2)->toDateString(),
            'assigned_to' => $member->id,
        ]);

        Task::create([
            'project_id'  => $project->id,
            'title'       => 'Write unit tests',
            'description' => 'Tests for all core modules',
            'status'      => 'OVERDUE',
            'priority'    => 'MEDIUM',
            'due_date'    => now()->subDays(5)->toDateString(),
            'assigned_to' => $member->id,
        ]);
    }
}
