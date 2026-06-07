<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(User::select('id', 'name', 'email', 'role', 'is_active', 'created_at')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:100',
            'email'    => 'required|email|unique:users',
            'password' => 'required|min:8',
            'role'     => 'in:admin,user',
        ]);

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'role'     => $request->role ?? 'user',
        ]);

        return response()->json($user, 201);
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'name'      => 'sometimes|string|max:100',
            'email'     => 'sometimes|email|unique:users,email,' . $user->id,
            'password'  => 'sometimes|min:8',
            'role'      => 'sometimes|in:admin,user',
            'is_active' => 'sometimes|boolean',
        ]);

        $data = $request->only('name', 'email', 'role', 'is_active');
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        if ($request->has('is_active') && !$request->boolean('is_active')) {
            $user->tokens()->delete();
        }

        return response()->json($user);
    }

    public function destroy(User $user)
    {
        $hasSnippets = $user->snippets()->exists();

        if ($hasSnippets) {
            $user->update(['is_active' => false]);
            // Revocar todos sus tokens de Sanctum
            $user->tokens()->delete();
            return response()->json([
                'message'     => 'Usuario desactivado porque tiene snippets asociados.',
                'deactivated' => true,
            ]);
        }

        $user->delete();
        return response()->json([
            'message' => 'Usuario eliminado correctamente.',
            'deleted' => true,
        ]);
    }
}
