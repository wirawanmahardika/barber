<?php

use App\Models\Barber;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('admin can create booking without service and client can check schedule on cek-jadwal', function () {
    $admin = User::factory()->create();
    $barber = Barber::create(['name' => 'Raka Pratama', 'role' => 'Master Barber']);

    $this->actingAs($admin)
        ->post(route('admin.bookings.store'), [
            'customer_name' => 'Budi Santoso',
            'customer_phone' => '081234567890',
            'barber_id' => $barber->id,
            'booking_date' => today()->toDateString(),
            'start_time' => '15:00',
            'duration_minutes' => 45,
            'status' => 'confirmed',
            'notes' => 'Potong rapi',
        ])
        ->assertRedirect();

    $booking = Booking::firstOrFail();
    expect($booking->end_time)->toBe('15:45');
    expect($booking->duration_minutes)->toBe(45);
    expect($booking->maskedCustomerName())->toBe('B*** S***');

    $this->get(route('schedule.check', ['q' => $booking->booking_code]))->assertOk();
});

test('admin cannot double-book same barber or book outside operating hours', function () {
    $admin = User::factory()->create();
    $barberA = Barber::create(['name' => 'Raka Pratama', 'role' => 'Master Barber']);
    $barberB = Barber::create(['name' => 'Dimas Nugraha', 'role' => 'Senior Barber']);

    $this->actingAs($admin)
        ->post(route('admin.bookings.store'), [
            'customer_name' => 'Andi',
            'customer_phone' => '081111111111',
            'barber_id' => $barberA->id,
            'booking_date' => today()->toDateString(),
            'start_time' => '14:00',
            'duration_minutes' => 45,
            'status' => 'confirmed',
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->post(route('admin.bookings.store'), [
            'customer_name' => 'Budi',
            'customer_phone' => '082222222222',
            'barber_id' => $barberA->id,
            'booking_date' => today()->toDateString(),
            'start_time' => '14:30',
            'duration_minutes' => 45,
            'status' => 'confirmed',
        ])
        ->assertSessionHasErrors('start_time');

    $this->actingAs($admin)
        ->post(route('admin.bookings.store'), [
            'customer_name' => 'Citra',
            'customer_phone' => '083333333333',
            'barber_id' => $barberB->id,
            'booking_date' => today()->toDateString(),
            'start_time' => '14:30',
            'duration_minutes' => 45,
            'status' => 'confirmed',
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->post(route('admin.bookings.store'), [
            'customer_name' => 'Deni',
            'customer_phone' => '084444444444',
            'barber_id' => $barberA->id,
            'booking_date' => today()->toDateString(),
            'start_time' => '20:30',
            'duration_minutes' => 45,
            'status' => 'confirmed',
        ])
        ->assertSessionHasErrors('start_time');
});

test('admin can edit, toggle active, and cannot delete barbers with booking history', function () {
    $admin = User::factory()->create();
    $barber = Barber::create(['name' => 'Raka Pratama', 'role' => 'Master Barber']);

    Booking::create([
        'booking_code' => 'BRB-LOCK-001',
        'customer_name' => 'Hendra',
        'customer_phone' => '081299998888',
        'barber_id' => $barber->id,
        'booking_date' => today()->toDateString(),
        'start_time' => '10:00',
        'end_time' => '10:45',
        'duration_minutes' => 45,
        'status' => 'confirmed',
    ]);

    $this->actingAs($admin)
        ->put(route('admin.barbers.update', $barber), [
            'name' => 'Raka Pratama Senior',
            'role' => 'Head Barber',
            'specialty' => 'Skin Fade',
            'experience' => '8 Tahun',
            'work_days' => 'Senin - Sabtu',
        ])
        ->assertRedirect();
    expect($barber->fresh()->name)->toBe('Raka Pratama Senior');

    $this->actingAs($admin)->patch(route('admin.barbers.toggle', $barber))->assertRedirect();
    expect($barber->fresh()->is_active)->toBeFalse();

    $this->actingAs($admin)->delete(route('admin.barbers.destroy', $barber))->assertSessionHas('error');
    expect(Barber::find($barber->id))->not->toBeNull();
});

test('client can check barber availability for a specific date and time', function () {
    $barberA = Barber::create(['name' => 'Raka Pratama', 'role' => 'Master Barber']);
    $barberB = Barber::create(['name' => 'Dimas Nugraha', 'role' => 'Senior Barber']);

    $tomorrow = today()->addDay()->toDateString();

    Booking::create([
        'booking_code' => 'BRB-AVAIL-001',
        'customer_name' => 'Andi',
        'customer_phone' => '081200001111',
        'barber_id' => $barberA->id,
        'booking_date' => $tomorrow,
        'start_time' => '14:00',
        'end_time' => '14:45',
        'duration_minutes' => 45,
        'status' => 'confirmed',
    ]);

    $response = $this->getJson(route('schedule.availability', [
        'date' => $tomorrow,
        'time' => '14:00',
    ]));

    $response->assertOk()
        ->assertJsonPath('date', $tomorrow)
        ->assertJsonPath('requested_time', '14:00');

    $barbers = collect($response->json('barbers'));
    $raka = $barbers->firstWhere('id', $barberA->id);
    $dimas = $barbers->firstWhere('id', $barberB->id);

    expect($raka['requested_check']['available'])->toBeFalse();
    expect($raka['requested_check']['reason'])->toBe('booked');
    expect($dimas['requested_check']['available'])->toBeTrue();
    expect($dimas['requested_check']['reason'])->toBe('available');
});
