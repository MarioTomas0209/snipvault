<?php

namespace App\Console\Commands;

use App\Models\Snippet;
use App\Models\User;
use Illuminate\Console\Command;

class SnippetList extends Command
{
    protected $signature = 'snippet:list {--user= : Filtrar por nombre de usuario} {--lang= : Filtrar por lenguaje} {--favorites : Solo favoritos}';
    protected $description = 'Listar todos los snippets';

    public function handle(): void
    {
        $query = Snippet::with('tags', 'user:id,name');

        if ($this->option('user')) {
            $user = User::where('name', 'like', '%' . $this->option('user') . '%')->first();
            if (!$user) {
                $this->error('Usuario no encontrado.');
                return;
            }
            $query->where('user_id', $user->id);
        }

        if ($this->option('lang')) {
            $query->where('language', $this->option('lang'));
        }

        $snippets = $query->latest()->get();

        if ($snippets->isEmpty()) {
            $this->warn('No hay snippets.');
            return;
        }

        $this->info("Total: {$snippets->count()} snippets\n");

        $this->table(
            ['ID', 'Título', 'Lenguaje', 'Tags', 'Usuario', 'Público', 'Creado'],
            $snippets->map(fn($s) => [
                $s->id,
                str($s->title)->limit(35),
                $s->language,
                $s->tags->pluck('name')->join(', ') ?: '—',
                $s->user->name,
                $s->is_public ? 'Sí' : 'No',
                $s->created_at->format('d/m/Y'),
            ])
        );
    }
}
