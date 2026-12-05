<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = [
        'slug',
        'icon',
        'title',
        'tagline',
        'description',
        'long_description',
        'cover_image',
        'features',
        'in_sidebar',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'features'   => 'array',
        'in_sidebar' => 'boolean',
        'is_active'  => 'boolean',
        'sort_order' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (Product $p) {
            if (empty($p->slug)) {
                $base = Str::slug($p->title) ?: 'product';
                $slug = $base;
                $i = 1;
                while (static::where('slug', $slug)->exists()) {
                    $slug = $base . '-' . $i++;
                }
                $p->slug = $slug;
            }
        });
    }

    public function scopeActive($q)
    {
        return $q->where('is_active', true)->orderBy('sort_order')->orderBy('id');
    }
}
