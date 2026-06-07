<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ShareToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'snippet_id',
        'token',
        'expires_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
    ];

    public function snippet()
    {
        return $this->belongsTo(Snippet::class);
    }

    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    public static function generate(Snippet $snippet, int $days = 7): self
    {
        return self::create([
            'snippet_id' => $snippet->id,
            'token'      => Str::random(64),
            'expires_at' => now()->addDays($days),
        ]);
    }
}