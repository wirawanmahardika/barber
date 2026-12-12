<?php

use App\Http\Controllers\Admin\AppearanceController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\BookingController;
use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Kapster\AuthController as KapsterAuthController;
use App\Http\Controllers\Kapster\TaskController as KapsterTaskController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/cek-jadwal', [PublicController::class, 'checkSchedule'])->name('schedule.check');
Route::get('/cek-jadwal/ketersediaan', [PublicController::class, 'availability'])->name('schedule.availability');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.submit');

    Route::middleware(['auth', 'role:admin'])->group(function () {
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

        Route::get('/appearance', [AppearanceController::class, 'index'])->name('appearance.index');
        Route::post('/appearance/profile', [AppearanceController::class, 'updateProfile'])->name('appearance.profile');
        Route::put('/appearance/theme', [AppearanceController::class, 'updateTheme'])->name('appearance.theme');
        Route::put('/appearance/sections', [AppearanceController::class, 'updateSectionCopy'])->name('appearance.sections');
        Route::post('/appearance/gallery', [AppearanceController::class, 'storeGallery'])->name('appearance.gallery.store');
        Route::post('/appearance/gallery/{id}', [AppearanceController::class, 'updateGallery'])->name('appearance.gallery.update');
        Route::delete('/appearance/gallery/{id}', [AppearanceController::class, 'destroyGallery'])->name('appearance.gallery.destroy');
        Route::post('/appearance/testimonials', [AppearanceController::class, 'storeTestimonial'])->name('appearance.testimonials.store');
        Route::put('/appearance/testimonials/{id}', [AppearanceController::class, 'updateTestimonial'])->name('appearance.testimonials.update');
        Route::delete('/appearance/testimonials/{id}', [AppearanceController::class, 'destroyTestimonial'])->name('appearance.testimonials.destroy');
        Route::post('/appearance/reset', [AppearanceController::class, 'reset'])->name('appearance.reset');
    });
});

Route::prefix('kapster')->name('kapster.')->group(function () {
    Route::get('/login', [KapsterAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [KapsterAuthController::class, 'login'])->name('login.submit');

    Route::middleware(['auth', 'role:kapster'])->group(function () {
        Route::post('/logout', [KapsterAuthController::class, 'logout'])->name('logout');

        Route::get('/', [KapsterTaskController::class, 'index'])->name('tasks.index');
        Route::patch('/tasks/{booking}/status', [KapsterTaskController::class, 'updateStatus'])->name('tasks.status');
    });
});
