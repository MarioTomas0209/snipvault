<?php

namespace App\Console\Commands;

use App\Models\Snippet;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class SnippetImport extends Command
{
    protected $signature = 'snippet:import {file : Ruta al archivo JSON} {--user= : Email del usuario destino}';
    protected $description = 'Importar snippets desde un archivo JSON';

    public function handle(): void
    {
        $path = $this->argument('file');

        if (!file_exists($path)) {
            $this->error("Archivo no encontrado: $path");
            return;
        }

        $json = json_decode(file_get_contents($path), true);

        if (json_last_error() !== JSON_ERROR_NONE || !is_array($json)) {
            $this->error('El archivo no es un JSON válido.');
            return;
        }

        $email = $this->option('user') ?? $this->ask('Email del usuario destino');
        $user  = User::where('email', $email)->first();

        if (!$user) {
            $this->error('Usuario no encontrado.');
            return;
        }

        $this->info("Importando " . count($json) . " snippets para {$user->name}...\n");
        $bar = $this->output->createProgressBar(count($json));
        $bar->start();

        $imported = 0;
        foreach ($json as $data) {
            if (empty($data['title']) || empty($data['code']) || empty($data['language'])) {
                continue;
            }

            $snippet = $user->snippets()->create([
                'title'       => $data['title'],
                'code'        => $data['code'],
                'language'    => strtolower($data['language']),
                'description' => $data['description'] ?? null,
                'is_public'   => false,
            ]);

            if (!empty($data['tags']) && is_array($data['tags'])) {
                $tagIds = collect($data['tags'])->map(
                    fn($name) =>
                    Tag::firstOrCreate(['name' => strtolower(trim($name))])->id
                );
                $snippet->tags()->sync($tagIds);
            }

            $imported++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("\n✓ $imported snippets importados exitosamente.");
    }
}
