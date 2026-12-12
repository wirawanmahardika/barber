<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\BookingController;
use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/cek-jadwal', [PublicController::class, 'checkSchedule'])->name('schedule.check');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.submit');

    Route::middleware('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

        Route::get('/', [BookingController::class, 'index'])->name('bookings.index');
        Route::post('/bookings', [BookingController::class, 'store'])->name('bookings.store');
        Route::put('/bookings/{booking}', [BookingController::class, 'update'])->name('bookings.update');
        Route::patch('/bookings/{booking}/status', [BookingController::class, 'updateStatus'])->name('bookings.status');
        Route::delete('/bookings/{booking}', [BookingController::class, 'destroy'])->name('bookings.destroy');

        Route::get('/barbers', [CatalogController::class, 'barbers'])->name('barbers.index');
        Route::post('/barbers', [CatalogController::class, 'storeBarber'])->name('barbers.store');
        Route::put('/barbers/{barber}', [CatalogController::class, 'updateBarber'])->name('barbers.update');
        Route::patch('/barbers/{barber}/toggle', [CatalogController::class, 'toggleBarber'])->name('barbers.toggle');
        Route::delete('/barbers/{barber}', [CatalogController::class, 'destroyBarber'])->name('barbers.destroy');
    });
});

Route::redirect('/dashboard', '/admin')->name('dashboard');

require __DIR__.'/settings.php';
