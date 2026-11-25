<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * Ensure only full administrators can manage users.
     */
    protected function authorizeAdmin(Request $request): void
    {
        if (! $request->user() || ! $request->user()->isAdmin()) {
            abort(response()->json(['message' => 'Forbidden. Administrator privileges required.'], 403));
        }
    }

    /**
     * List all users with search, role, status filtering and pagination.
     */
    public function index(Request $request)
    {
        $this->authorizeAdmin($request);

        $q = User::query()->orderBy('id', 'desc');

        if ($search = trim($request->get('search', ''))) {
            $q->where(function ($sub) use ($search) {
                $sub->where('name', 'like', "%{$search}%")
                    ->orWhere('username', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($role = $request->get('role')) {
            if ($role !== 'all') {
                $q->where('role', $role);
            }
        }

        if ($status = $request->get('status')) {
            if ($status !== 'all') {
                $q->where('status', $status);
            }
        }

        $perPage = (int) $request->get('per_page', 15);
        $users = $q->paginate($perPage);

        return response()->json($users);
    }

    /**
     * Get single user.
     */
    public function show(Request $request, $id)
    {
        $this->authorizeAdmin($request);
        $user = User::findOrFail($id);
        return response()->json($user);
    }

    /**
     * Create a new user.
     */
    public function store(Request $request)
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'name'       => ['required', 'string', 'max:255'],
            'username'   => ['required', 'string', 'alpha_dash', 'min:3', 'max:50', 'unique:users,username'],
            'email'      => ['required', 'email', 'max:255', 'unique:users,email'],
            'password'   => ['required', 'string', 'min:8'],
            'role'       => ['required', 'string', Rule::in(['admin', 'staff', 'guest'])],
            'status'     => ['nullable', 'string', Rule::in(['active', 'banned'])],
            'ban_reason' => ['nullable', 'string', 'max:255'],
        ]);

        $status = $data['status'] ?? 'active';
        $bannedAt = $status === 'banned' ? now() : null;

        $user = User::create([
            'name'       => $data['name'],
            'username'   => strtolower($data['username']),
            'email'      => strtolower($data['email']),
            'password'   => Hash::make($data['password']),
            'role'       => $data['role'],
            'status'     => $status,
            'banned_at'  => $bannedAt,
            'ban_reason' => $status === 'banned' ? ($data['ban_reason'] ?? 'Banned by admin') : null,
        ]);

        return response()->json([
            'message' => "User '{$user->name}' created successfully.",
            'user'    => $user,
        ], 201);
    }

    /**
     * Update an existing user.
     */
    public function update(Request $request, $id)
    {
        $this->authorizeAdmin($request);
        $user = User::findOrFail($id);
        $currentUser = $request->user();

        $data = $request->validate([
            'name'       => ['required', 'string', 'max:255'],
            'username'   => ['required', 'string', 'alpha_dash', 'min:3', 'max:50', Rule::unique('users', 'username')->ignore($user->id)],
            'email'      => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password'   => ['nullable', 'string', 'min:8'],
            'role'       => ['required', 'string', Rule::in(['admin', 'staff', 'guest'])],
            'status'     => ['nullable', 'string', Rule::in(['active', 'banned'])],
            'ban_reason' => ['nullable', 'string', 'max:255'],
        ]);

        // Safety check: Cannot demote or ban your own logged-in account
        if ($currentUser->id === $user->id) {
            if ($data['role'] !== 'admin') {
                throw ValidationException::withMessages([
                    'role' => ['You cannot remove admin rights from your own account.'],
                ]);
            }
            if (($data['status'] ?? 'active') === 'banned') {
                throw ValidationException::withMessages([
                    'status' => ['You cannot ban your own account.'],
                ]);
            }
        }

        $user->name     = $data['name'];
        $user->username = strtolower($data['username']);
        $user->email    = strtolower($data['email']);
        $user->role     = $data['role'];

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }

        if (isset($data['status'])) {
            $newStatus = $data['status'];
            if ($newStatus === 'banned' && $user->status !== 'banned') {
                $user->status     = 'banned';
                $user->banned_at  = now();
                $user->ban_reason = $data['ban_reason'] ?? 'Banned by admin';
                $user->tokens()->delete(); // invalidate active logins
            } elseif ($newStatus === 'active') {
                $user->status     = 'active';
                $user->banned_at  = null;
                $user->ban_reason = null;
            }
        }

        $user->save();

        return response()->json([
            'message' => "User '{$user->name}' updated successfully.",
            'user'    => $user,
        ]);
    }

    /**
     * Delete a user.
     */
    public function destroy(Request $request, $id)
    {
        $this->authorizeAdmin($request);
        $user = User::findOrFail($id);
        $currentUser = $request->user();

        if ($currentUser->id === $user->id) {
            return response()->json([
                'message' => 'You cannot delete your own account.',
            ], 422);
        }

        // Reassign any blog posts authored by this user to the deleting admin so content is never lost
        Post::where('user_id', $user->id)->update([
            'user_id' => $currentUser->id,
        ]);

        $user->tokens()->delete();
        $name = $user->name;
        $user->delete();

        return response()->json([
            'message' => "User '{$name}' deleted successfully.",
        ]);
    }

    /**
     * Toggle ban status on a user.
     */
    public function toggleBan(Request $request, $id)
    {
        $this->authorizeAdmin($request);
        $user = User::findOrFail($id);
        $currentUser = $request->user();

        if ($currentUser->id === $user->id) {
            return response()->json([
                'message' => 'You cannot ban your own account.',
            ], 422);
        }

        $reason = $request->input('reason', 'Banned by admin');

        if ($user->status === 'banned') {
            $user->status     = 'active';
            $user->banned_at  = null;
            $user->ban_reason = null;
            $user->save();

            return response()->json([
                'message' => "User '{$user->name}' has been unbanned.",
                'user'    => $user,
            ]);
        } else {
            $user->status     = 'banned';
            $user->banned_at  = now();
            $user->ban_reason = $reason;
            $user->tokens()->delete(); // Immediately revoke all tokens
            $user->save();

            return response()->json([
                'message' => "User '{$user->name}' has been banned.",
                'user'    => $user,
            ]);
        }
    }
}

