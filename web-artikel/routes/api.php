<?php

use App\Http\Controllers\Api\V1\CmsController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')
    ->middleware(['cms.api_key'])
    ->group(function () {
        Route::get('/health', [CmsController::class, 'health']);
        Route::get('/sync', [CmsController::class, 'sync']);

        Route::get('/posts', [CmsController::class, 'posts']);
        Route::get('/posts/{slug}', [CmsController::class, 'post']);

        Route::get('/pages', [CmsController::class, 'pages']);
        Route::get('/pages/{slug}', [CmsController::class, 'page']);

        Route::get('/tags', [CmsController::class, 'tags']);
        Route::get('/faqs', [CmsController::class, 'faqs']);
        Route::get('/libraries', [CmsController::class, 'libraries']);
        Route::get('/navigations', [CmsController::class, 'navigations']);
    });
