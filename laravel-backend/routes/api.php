<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\UserController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // All tasks for current user (dashboard)
    Route::get('/tasks', [TaskController::class, 'allTasks']);

    // Projects - list & show for all; create/update/delete for admin only
    Route::get('/projects',       [ProjectController::class, 'index']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);

    Route::middleware('admin')->group(function () {
        Route::post('/projects',              [ProjectController::class, 'store']);
        Route::put('/projects/{project}',     [ProjectController::class, 'update']);
        Route::delete('/projects/{project}',  [ProjectController::class, 'destroy']);
        Route::post('/projects/{project}/tasks', [TaskController::class, 'store']);
        Route::delete('/projects/{project}/tasks/{task}', [TaskController::class, 'destroy']);
        Route::get('/users', [UserController::class, 'index']);
    });

    // Task routes (members can view/update their own)
    Route::get('/projects/{project}/tasks',         [TaskController::class, 'index']);
    Route::get('/projects/{project}/tasks/{task}',  [TaskController::class, 'show']);
    Route::patch('/projects/{project}/tasks/{task}/status', [TaskController::class, 'updateStatus']);
});
