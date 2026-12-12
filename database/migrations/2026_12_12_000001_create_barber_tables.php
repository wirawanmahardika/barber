<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('barbers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('role', 80)->default('Senior Barber');
            $table->string('specialty', 160)->nullable();
            $table->string('experience', 40)->default('4 Tahun');
            $table->string('work_days', 80)->default('Senin - Minggu');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_code', 32)->unique();
            $table->string('customer_name', 120);
            $table->string('customer_phone', 30)->index();
            $table->foreignId('barber_id')->constrained()->restrictOnDelete();
            $table->date('booking_date')->index();
            $table->string('start_time', 5);
            $table->string('end_time', 5);
            $table->unsignedSmallInteger('duration_minutes')->default(45);
            $table->string('status', 20)->default('confirmed')->index();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['barber_id', 'booking_date', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('barbers');
    }
};
