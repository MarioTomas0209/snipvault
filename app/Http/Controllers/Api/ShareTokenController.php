<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ShareToken;
use App\Models\Snippet;
use Illuminate\Http\Request;

class ShareTokenController extends Controller
{
    public function generate(Request $request, Snippet $snippet)
    {
        if (!$request->user()->isAdmin() && $snippet->user_id !== $request->user()->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $days  = $request->input('days', 7);
        $token = ShareToken::generate($snippet, $days);

        return response()->json([
            'token'      => $token->token,
            'expires_at' => $token->expires_at,
            'url'        => url("/api/shared/{$token->token}"),
        ]);
    }

    public function show(string $token)
    {
        $shareToken = ShareToken::with('snippet.tags', 'snippet.user:id,name')
            ->where('token', $token)
            ->firstOrFail();

        if ($shareToken->isExpired()) {
            return response()->json(['message' => 'El link ha expirado'], 410);
        }

        return response()->json($shareToken->snippet);
    }
}
