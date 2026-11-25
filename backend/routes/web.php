<?php

use Illuminate\Support\Facades\Route;

// Health check endpoint used by the framework or uptime monitors
Route::get('/up', function () {
    return response()->json(['status' => 'ok', 'service' => 'Gigar API']);
});

// Catch-all: Serve the compiled React SPA for all non-API web routes
Route::get('/{any?}', function () {
    $indexPath = public_path('index.html');
    if (file_exists($indexPath)) {
        return response()->file($indexPath);
    }
    return response()->json([
        'status'  => 'ok',
        'service' => 'Gigar Trading API',
        'notice'  => 'React frontend build index.html not found in public directory.',
    ]);
})->where('any', '^(?!api).*$');
