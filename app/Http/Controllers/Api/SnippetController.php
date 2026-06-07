<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Snippet;
use App\Models\Tag;
use Illuminate\Http\Request;

class SnippetController extends Controller
{
    public function index(Request $request)
    {
        $query = Snippet::with('tags', 'user:id,name')
            ->when(!$request->user()->isAdmin(), fn($q) => $q->where('user_id', $request->user()->id));

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(fn($q) => $q->where('title', 'like', "%$search%")
                ->orWhere('code', 'like', "%$search%")
                ->orWhere('language', 'like', "%$search%"));
        }

        if ($request->filled('language')) {
            $query->where('language', $request->language);
        }

        if ($request->filled('tag')) {
            $query->whereHas('tags', fn($q) => $q->where('name', $request->tag));
        }

        if ($request->boolean('favorites')) {
            $query->whereHas('favoritedBy', fn($q) => $q->where('user_id', $request->user()->id));
        }

        return response()->json($query->latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'title'       => 'required|string|max:150',
            'code'        => 'required|string',
            'language'    => 'required|string|max:50',
            'description' => 'nullable|string',
            'is_public'   => 'boolean',
            'tags'        => 'array',
            'tags.*'      => 'string|max:50',
        ]);

        $snippet = $request->user()->snippets()->create($request->only(
            'title',
            'code',
            'language',
            'description',
            'is_public'
        ));

        if ($request->filled('tags')) {
            $tagIds = collect($request->tags)->map(
                fn($name) =>
                Tag::firstOrCreate(['name' => strtolower(trim($name))])->id
            );
            $snippet->tags()->sync($tagIds);
        }

        return response()->json($snippet->load('tags'), 201);
    }

    public function show(Request $request, Snippet $snippet)
    {
        if (!$request->user()->isAdmin() && $snippet->user_id !== $request->user()->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        return response()->json($snippet->load('tags', 'user:id,name'));
    }

    public function update(Request $request, Snippet $snippet)
    {
        if (!$request->user()->isAdmin() && $snippet->user_id !== $request->user()->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $request->validate([
            'title'       => 'sometimes|string|max:150',
            'code'        => 'sometimes|string',
            'language'    => 'sometimes|string|max:50',
            'description' => 'nullable|string',
            'is_public'   => 'boolean',
            'tags'        => 'array',
            'tags.*'      => 'string|max:50',
        ]);

        $snippet->update($request->only('title', 'code', 'language', 'description', 'is_public'));

        if ($request->has('tags')) {
            $tagIds = collect($request->tags)->map(
                fn($name) =>
                Tag::firstOrCreate(['name' => strtolower(trim($name))])->id
            );
            $snippet->tags()->sync($tagIds);
        }

        return response()->json($snippet->load('tags'));
    }

    public function destroy(Request $request, Snippet $snippet)
    {
        if (!$request->user()->isAdmin() && $snippet->user_id !== $request->user()->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $snippet->delete();
        return response()->json(['message' => 'Snippet eliminado']);
    }

    public function import(Request $request)
    {
        $request->validate([
            'snippets'              => 'required|array|min:1',
            'snippets.*.title'      => 'required|string|max:150',
            'snippets.*.code'       => 'required|string',
            'snippets.*.language'   => 'required|string|max:50',
            'snippets.*.description' => 'nullable|string',
            'snippets.*.tags'       => 'array',
            'snippets.*.tags.*'     => 'string|max:50',
        ]);

        $created = collect($request->snippets)->map(function ($data) use ($request) {
            $snippet = $request->user()->snippets()->create([
                'title'       => $data['title'],
                'code'        => $data['code'],
                'language'    => $data['language'],
                'description' => $data['description'] ?? null,
                'is_public'   => false,
            ]);

            if (!empty($data['tags'])) {
                $tagIds = collect($data['tags'])->map(
                    fn($name) =>
                    Tag::firstOrCreate(['name' => strtolower(trim($name))])->id
                );
                $snippet->tags()->sync($tagIds);
            }

            return $snippet->load('tags');
        });

        return response()->json(['imported' => $created->count(), 'snippets' => $created], 201);
    }
}
