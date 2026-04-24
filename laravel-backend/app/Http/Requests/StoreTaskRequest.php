<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Task;

class StoreTaskRequest extends FormRequest
{
    public function authorize() { return true; }

    public function rules()
    {
        return [
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority'    => 'required|in:LOW,MEDIUM,HIGH',
            'due_date'    => 'required|date|after_or_equal:today',
            'assigned_to' => 'required|exists:users,id',
        ];
    }
}
