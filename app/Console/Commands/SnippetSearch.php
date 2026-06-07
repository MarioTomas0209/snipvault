<?php

namespace App\Console\Commands;

use App\Models\Snippet;
use Illuminate\Console\Command;

class SnippetSearch extends Command
{
    protected $signature = 'snippet:search {query : Término de búsqueda} {--lang= : Filtrar por lenguaje} {--tag= : Filtrar por tag}';
    protected $description = 'Buscar snippets desde la terminal';

    public function handle(): void
    {
        $query = Snippet::with('tags', 'user:id,name')
            ->where(function ($q) {
                $search = $this->argument('query');
                $q->where('title', 'like', "%$search%")
                    ->orWhere('code', 'like', "%$search%")
                    ->orWhere('description', 'like', "%$search%");
            });

        if ($this->option('lang')) {
            $query->where('language', $this->option('lang'));
        }

        if ($this->option('tag')) {
            $query->whereHas('tags', fn($q) => $q->where('name', $this->option('tag')));
        }

        $snippets = $query->latest()->get();

        if ($snippets->isEmpty()) {
            $this->warn('No se encontraron snippets.');
            return;
        }

        $this->table(
            ['ID', 'Título', 'Lenguaje', 'Tags', 'Usuario', 'Creado'],
            $snippets->map(fn($s) => [
                $s->id,
                str($s->title)->limit(40),
                $s->language,
                $s->tags->pluck('name')->join(', ') ?: '—',
                $s->user->name,
                $s->created_at->format('d/m/Y'),
            ])
        );

        if ($this->confirm('¿Ver el código de algún snippet?')) {
            $id = $this->ask('ID del snippet');
            $snippet = $snippets->firstWhere('id', $id);
            if ($snippet) {
                $this->line("\n--- {$snippet->title} ({$snippet->language}) ---");
                $this->line($snippet->code);
                $this->line('---');
            } else {
                $this->error('ID no encontrado en los resultados.');
            }
        }
    }
}
