<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'subject',
        'message',
        'is_read',
        'read_at',
        'mail_sent',
        'mail_error',
        'recipients_snapshot',
    ];

    protected $casts = [
        'is_read'             => 'boolean',
        'read_at'             => 'datetime',
        'mail_sent'           => 'boolean',
        'recipients_snapshot' => 'array',
    ];
}
