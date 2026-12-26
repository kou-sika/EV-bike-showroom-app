<?php
use App\Http\Controllers\{AuthController, PublicController, ModelController, VehicleController,
    DocumentController, DashboardController, TestRideController, SettingController};
use App\Http\Middleware\AdminOnly;
use Illuminate\Support\Facades\Route;

// ---- open (customer website)
Route::get('/public/home', [PublicController::class, 'home']);
Route::post('/public/test-ride', [PublicController::class, 'testRide'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// ---- admin and sales
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/models', [ModelController::class, 'index']);
    Route::get('/vehicles', [VehicleController::class, 'index']);

    Route::get('/documents', [DocumentController::class, 'index']);
    Route::post('/documents', [DocumentController::class, 'store']);
    Route::get('/documents/{document}', [DocumentController::class, 'show']);
    Route::get('/documents/{document}/pdf', [DocumentController::class, 'pdf']);
    Route::post('/documents/{document}/convert', [DocumentController::class, 'convert']);
    Route::post('/documents/{document}/cancel', [DocumentController::class, 'cancel']);

    Route::get('/test-rides', [TestRideController::class, 'index']);
    Route::patch('/test-rides/{testRide}', [TestRideController::class, 'update']);
    Route::get('/settings', [SettingController::class, 'show']);

    // ---- admin only
    Route::middleware(AdminOnly::class)->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);
        // POST (not PUT) for models because the photo is a multipart upload
        Route::post('/models', [ModelController::class, 'store']);
        Route::post('/models/{model}', [ModelController::class, 'update']);
        Route::delete('/models/{model}', [ModelController::class, 'destroy']);
        Route::post('/vehicles', [VehicleController::class, 'store']);
        Route::put('/vehicles/{vehicle}', [VehicleController::class, 'update']);
        Route::delete('/vehicles/{vehicle}', [VehicleController::class, 'destroy']);
        Route::put('/settings', [SettingController::class, 'update']);
        Route::get('/users', [SettingController::class, 'users']);
        Route::post('/users', [SettingController::class, 'addUser']);
        Route::delete('/users/{user}', [SettingController::class, 'removeUser']);
        Route::put('/documents/{document}', [DocumentController::class, 'update']);
    });
});
