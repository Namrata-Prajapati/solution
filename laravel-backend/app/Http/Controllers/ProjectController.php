<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectRequest;
use App\Models\Project;
use Illuminate\Http\JsonResponse;

class ProjectController extends Controller
{
    public function index(): JsonResponse
    {
        $projects = Project::with(['creator', 'tasks'])->get();

        return response()->json([
            'success' => true,
            'data'    => $projects,
        ]);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = Project::create([
            'name'        => $request->name,
            'description' => $request->description,
            'created_by'  => auth()->id(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Project created successfully.',
            'data'    => $project->load('creator'),
        ], 201);
    }

    public function show(Project $project): JsonResponse
    {
        $project->load(['creator', 'tasks.assignedUser']);

        return response()->json([
            'success' => true,
            'data'    => $project,
        ]);
    }

    public function update(StoreProjectRequest $request, Project $project): JsonResponse
    {
        $project->update($request->only('name', 'description'));

        return response()->json([
            'success' => true,
            'message' => 'Project updated successfully.',
            'data'    => $project,
        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Project deleted successfully.',
        ]);
    }
}
