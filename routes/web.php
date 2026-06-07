<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Api\AuthController;

Route::post('/login', [AuthController::class, 'loginWeb'])->name('login.web');
Route::post('/logout', [AuthController::class, 'logoutWeb'])->name('logout.web')->middleware('auth');

Route::get('/shared/{token}', fn(string $token) => Inertia::render('Shared', ['token' => $token]))->name('shared');

Route::middleware('guest')->group(function () {
    Route::get('/login', fn() => Inertia::render('Login'))->name('login');
});

Route::middleware('auth')->group(function () {
    Route::get('/', fn() => Inertia::render('Dashboard'))->name('dashboard');
    Route::get('/snippets', fn() => Inertia::render('Snippets/Index'))->name('snippets.index');
    Route::get('/snippets/create', fn() => Inertia::render('Snippets/Create'))->name('snippets.create');
    Route::get('/snippets/{id}/edit', fn() => Inertia::render('Snippets/Edit', ['id' => request()->id]))->name('snippets.edit');
    Route::get('/users', fn() => Inertia::render('Users/Index'))->name('users.index');
    Route::get('/profile', fn() => Inertia::render('Profile'))->name('profile');
});

