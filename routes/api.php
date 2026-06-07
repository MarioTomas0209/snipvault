<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\ShareTokenController;
use App\Http\Controllers\Api\SnippetController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/shared/{token}', [ShareTokenController::class, 'show']);

// Públicas
Route::post('/login', [AuthController::class, 'login']);
Route::get('/shared/{token}', [ShareTokenController::class, 'show']);

// Autenticadas
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Snippets
    Route::apiResource('snippets', SnippetController::class);
    Route::post('/snippets/import', [SnippetController::class, 'import']);
    Route::post('/snippets/{snippet}/share', [ShareTokenController::class, 'generate']);
    Route::post('/snippets/{snippet}/favorite', [FavoriteController::class, 'toggle']);

    // Tags
    Route::get('/tags', [TagController::class, 'index']);

    // Usuarios (solo admin)
    Route::middleware('can:admin')->group(function () {
        Route::apiResource('users', UserController::class)->except('show');
    });
});
