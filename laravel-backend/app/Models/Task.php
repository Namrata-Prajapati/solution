<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id', 'title', 'description',
        'status', 'priority', 'due_date', 'assigned_to',
    ];

    protected $casts = ['due_date' => 'date'];

    const STATUS_TODO        = 'TODO';
    const STATUS_IN_PROGRESS = 'IN_PROGRESS';
    const STATUS_DONE        = 'DONE';
    const STATUS_OVERDUE     = 'OVERDUE';

    const PRIORITY_LOW    = 'LOW';
    const PRIORITY_MEDIUM = 'MEDIUM';
    const PRIORITY_HIGH   = 'HIGH';

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function assignedUser()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
