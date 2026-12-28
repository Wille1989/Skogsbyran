<?php

declare(strict_types=1);

use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AreaController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\DetailsController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\ImageController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\MapImageController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\SiteTextController;
use App\Http\Middleware\EnsurePropertyVisible;
use App\Http\Middleware\UseExistingSession;

use Illuminate\Support\Facades\Route;

use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

/*
|--------------------------------------------------------------------------
| Auth
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::get('/auth/me', [AuthController::class, 'me'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class)
    ->middleware([UseExistingSession::class, 'auth:web']);

Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth:web');

/*
|--------------------------------------------------------------------------
| Public content and properties
|--------------------------------------------------------------------------
*/
Route::get('/site-texts', [SiteTextController::class, 'index'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class);

Route::get('/properties', [PropertyController::class, 'index'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class);

Route::get('/property/{property}', [PropertyController::class, 'show'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class)
    ->middleware([UseExistingSession::class, EnsurePropertyVisible::class]);

/*
|--------------------------------------------------------------------------
| Administration
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:web', 'admin'])->group(function (): void {
    Route::patch('/site-texts', [SiteTextController::class, 'update']);
    Route::get('/admin/properties', [PropertyController::class, 'adminIndex']);
    Route::post('/admin/map-images/authorize', MapImageController::class)->middleware('throttle:6,1');
    Route::get('/activity', [ActivityController::class, 'index']);

    Route::post('/property', [PropertyController::class, 'store']);
    Route::delete('/property/{property}', [PropertyController::class, 'destroy'])->withTrashed();

    /*
    |--------------------------------------------------------------------------
    | Details
    |--------------------------------------------------------------------------
    */
    Route::patch('/property/{property}/details', [DetailsController::class, 'update']);

    /*
    |--------------------------------------------------------------------------
    | Location
    |--------------------------------------------------------------------------
    */
    Route::put('/property/{property}/location', [LocationController::class, 'update']);

    /*
    |--------------------------------------------------------------------------
    | Images
    |--------------------------------------------------------------------------
    */
    Route::post('/property/{property}/images', [ImageController::class, 'store']);
    Route::patch('/property/{property}/images', [ImageController::class, 'update']);
    Route::delete('/property/{property}/images', [ImageController::class, 'destroy']);

    /*
    |--------------------------------------------------------------------------
    | Documents
    |--------------------------------------------------------------------------
    */
    Route::post('/property/{property}/documents', [DocumentController::class, 'store']);
    Route::put('/property/{property}/documents/{document}', [DocumentController::class, 'update']);
    Route::delete('/property/{property}/documents/{document}', [DocumentController::class, 'destroy']);

    /*
    |--------------------------------------------------------------------------
    | Areas
    |--------------------------------------------------------------------------
    */
    Route::post('/property/{property}/area', [AreaController::class, 'store']);
    Route::put('/property/{property}/area/{area}/update', [AreaController::class, 'update']);
    Route::delete('/property/{property}/area/{area}/delete', [AreaController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Areas
|--------------------------------------------------------------------------
*/
Route::get('/property/{property}/areas', [AreaController::class, 'index'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class)
    ->middleware([UseExistingSession::class, EnsurePropertyVisible::class]);
Route::get('/property/{property}/area/{area}', [AreaController::class, 'show'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class)
    ->middleware([UseExistingSession::class, EnsurePropertyVisible::class]);

// Anonymous event ingestion must not start a session or persist visitor identifiers.
Route::post('/analytics/events', [AnalyticsController::class, 'store'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class);

Route::get('/analytics/statistics', [AnalyticsController::class, 'statistics'])
    ->middleware(['auth:web', 'admin']);

// Public contact submissions use rate limiting and validation without a login session.
Route::post('/contact', [ContactController::class, 'store'])
    ->withoutMiddleware(EnsureFrontendRequestsAreStateful::class)
    ->middleware('throttle:contact');
