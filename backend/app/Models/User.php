<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'role',
        'status',
        'banned_at',
        'ban_reason',
        'avatar',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'banned_at'         => 'datetime',
            'password'          => 'hashed',
        ];
    }

    /**
     * Admin check used by the `admin` middleware.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Staff check.
     */
    public function isStaff(): bool
    {
        return $this->role === 'staff';
    }

    /**
     * Determine if the user has access to the management portal.
     */
    public function canAccessAdminPanel(): bool
    {
        return in_array($this->role, ['admin', 'staff'], true) && ! $this->isBanned();
    }

    /**
     * Check if user account is banned.
     */
    public function isBanned(): bool
    {
        return $this->status === 'banned';
    }
}
