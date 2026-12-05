<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Service extends Model
{
    protected $fillable = [
        'slug',
        'icon',
        'line',
        'short_title',
        'title',
        'tagline',
        'description',
        'cover_image',
        'highlights',
        'show_on_home',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'highlights'   => 'array',
        'show_on_home' => 'boolean',
        'is_active'    => 'boolean',
        'sort_order'   => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (Service $s) {
            if (empty($s->slug)) {
                $base = Str::slug($s->line ?: $s->title) ?: 'service';
                $slug = $base;
                $i = 1;
                while (static::where('slug', $slug)->exists()) {
                    $slug = $base . '-' . $i++;
                }
                $s->slug = $slug;
            }
        });
    }

    public function scopeActive($q)
    {
        return $q->where('is_active', true)->orderBy('sort_order')->orderBy('id');
    }
}
