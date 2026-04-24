<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskStatusRequest;
use App\Models\Task;
use App\Models\Project;
use Illuminate\Http\JsonResponse;

class TaskController extends Controller
{
    public function index(Project $project): JsonResponse
    {
        $user  = auth()->user();
        $tasks = $project->tasks()->with('assignedUser');

        // Members only see their own tasks
        if (!$user->isAdmin()) {
            $tasks = $tasks->where('assigned_to', $user->id);
        }

        return response()->json([
            'success' => true,
            'data'    => $tasks->get(),
        ]);
    }

    public function store(StoreTaskRequest $request, Project $project): JsonResponse
    {
        $task = Task::create([
            'project_id'  => $project->id,
            'title'       => $request->title,
            'description' => $request->description,
            'status'      => Task::STATUS_TODO,
            'priority'    => $request->priority,
            'due_date'    => $request->due_date,
            'assigned_to' => $request->assigned_to,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Task created successfully.',
            'data'    => $task->load('assignedUser'),
        ], 201);
    }

    public function show(Project $project, Task $task): JsonResponse
    {
        $user = auth()->user();

        if (!$user->isAdmin() && $task->assigned_to !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        return response()->json([
            'success' => true,
            'data'    => $task->load('assignedUser'),
        ]);
    }

    public function updateStatus(UpdateTaskStatusRequest $request, Project $project, Task $task): JsonResponse
    {
        $user      = auth()->user();
        $newStatus = $request->status;

        // Only admin or assigned user can update
        if (!$user->isAdmin() && $task->assigned_to !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        // Rule: OVERDUE tasks cannot move back to IN_PROGRESS
        if ($task->status === Task::STATUS_OVERDUE && $newStatus === Task::STATUS_IN_PROGRESS) {
            return response()->json([
                'success' => false,
                'message' => 'Overdue tasks cannot be moved back to IN_PROGRESS.',
            ], 422);
        }

        // Rule: Only admin can close (mark DONE) overdue tasks
        if ($task->status === Task::STATUS_OVERDUE && $newStatus === Task::STATUS_DONE && !$user->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Only admins can close overdue tasks.',
            ], 403);
        }

        $task->update(['status' => $newStatus]);

        return response()->json([
            'success' => true,
            'message' => 'Task status updated.',
            'data'    => $task->fresh()->load('assignedUser'),
        ]);
    }

    public function destroy(Project $project, Task $task): JsonResponse
    {
        $task->delete();

        return response()->json([
            'success' => true,
            'message' => 'Task deleted successfully.',
        ]);
    }

    public function allTasks(): JsonResponse
    {
        $user  = auth()->user();

        if ($user->isAdmin()) {
            $tasks = Task::with(['project', 'assignedUser'])->get();
        } else {
            $tasks = Task::with(['project', 'assignedUser'])
                ->where('assigned_to', $user->id)
                ->get();
        }

        return response()->json([
            'success' => true,
            'data'    => $tasks,
        ]);
    }
}
