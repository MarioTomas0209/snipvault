<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tag;

class TagController extends Controller
{
    public function index()
    {
        return response()->json(
            Tag::withCount('snippets')->orderByDesc('snippets_count')->get()
        );
    }
}
