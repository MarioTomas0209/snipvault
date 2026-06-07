<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Snippet;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function toggle(Request $request, Snippet $snippet)
    {
        if (!$snippet->isVisibleTo($request->user())) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $user = $request->user();
        $user->favorites()->toggle($snippet->id);
        $isFavorited = $snippet->isFavoritedBy($user);

        return response()->json(['favorited' => $isFavorited]);
    }
}
