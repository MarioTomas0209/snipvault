<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Snippet;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function toggle(Request $request, Snippet $snippet)
    {
        $user = $request->user();
        $user->favorites()->toggle($snippet->id);
        $isFavorited = $snippet->isFavoritedBy($user);

        return response()->json(['favorited' => $isFavorited]);
    }
}
