<?php

namespace App\Console\Commands;

use App\Models\Snippet;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Console\Command;

class SnippetAdd extends Command
{
    protected $signature = 'snippet:add';
    protected $description = 'Agregar un nuevo snippet desde la terminal';

    public function handle(): void
    {
        $users = User::pluck('name', 'id')->toArray();
        $userId = $this->choice('¿A qué usuario pertenece?', $users);
        $user = User::where('name', $userId)->first();

        $title    = $this->ask('Título del snippet');
        $language = $this->ask('Lenguaje (php, typescript, sql, etc)');
        $description = $this->ask('Descripción (opcional, Enter para omitir)');

        $this->info('Pega el código. Escribe END en una línea nueva para terminar:');
        $lines = [];
        while (true) {
            $line = $this->ask('');
            if (trim($line) === 'END') break;
            $lines[] = $line;
        }
        $code = implode("\n", $lines);

        $tagsInput = $this->ask('Tags separados por coma (opcional, Enter para omitir)');

        $snippet = $user->snippets()->create([
            'title'       => $title,
            'code'        => $code,
            'language'    => strtolower($language),
            'description' => $description ?: null,
            'is_public'   => false,
        ]);

        if ($tagsInput) {
            $tagIds = collect(explode(',', $tagsInput))->map(
                fn($name) =>
                Tag::firstOrCreate(['name' => strtolower(trim($name))])->id
            );
            $snippet->tags()->sync($tagIds);
        }

        $this->info("✓ Snippet '{$snippet->title}' creado con ID #{$snippet->id}");
    }
}
