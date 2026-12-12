<?php

use App\Models\Barber;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('admin can create and update barber with kapster login account', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);

    $this->actingAs($admin)
        ->post(route('admin.barbers.store'), [
            'name' => 'Raka Pratama',
            'role' => 'Master Barber',
            'specialty' => 'Skin Fade',
            'experience' => '7 Tahun',
            'work_days' => 'Senin - Sabtu',
            'email' => 'raka@karsabarber.id',
            'password' => 'kapster123',
        ])
        ->assertRedirect();

    $barber = Barber::where('name', 'Raka Pratama')->firstOrFail();
    expect($barber->user_id)->not->toBeNull();
    expect($barber->user?->email)->toBe('raka@karsabarber.id');
    expect($barber->user?->isKapster())->toBeTrue();

    $this->actingAs($admin)
        ->put(route('admin.barbers.update', $barber), [
            'name' => 'Raka Pratama Senior',
            'role' => 'Head Barber',
            'specialty' => 'Skin Fade',
            'experience' => '8 Tahun',
            'work_days' => 'Senin - Sabtu',
            'email' => 'raka.senior@karsabarber.id',
            'password' => 'newpass123',
        ])
        ->assertRedirect();

    $barber->refresh();
    expect($barber->user?->email)->toBe('raka.senior@karsabarber.id');
    expect(Hash::check('newpass123', $barber->user->password))->toBeTrue();
});

test('kapster can log in and only sees their own assigned tasks', function () {
    $kapsterUserA = User::factory()->create([
        'name' => 'Raka Pratama',
        'email' => 'raka@karsabarber.id',
        'password' => Hash::make('kapster123'),
        'role' => User::ROLE_KAPSTER,
    ]);
    $kapsterUserB = User::factory()->create([
        'name' => 'Dimas Nugraha',
        'email' => 'dimas@karsabarber.id',
        'password' => Hash::make('kapster123'),
        'role' => User::ROLE_KAPSTER,
    ]);

    $barberA = Barber::create([
        'user_id' => $kapsterUserA->id,
        'name' => 'Raka Pratama',
        'role' => 'Master Barber',
    ]);
    $barberB = Barber::create([
        'user_id' => $kapsterUserB->id,
        'name' => 'Dimas Nugraha',
        'role' => 'Senior Barber',
    ]);

    $bookingA = Booking::create([
        'booking_code' => 'BRB-TASK-A1',
        'customer_name' => 'Andi Wijaya',
        'customer_phone' => '081200000001',
        'barber_id' => $barberA->id,
        'booking_date' => today()->toDateString(),
        'start_time' => '11:00',
        'end_time' => '11:45',
        'duration_minutes' => 45,
        'status' => 'confirmed',
    ]);

    Booking::create([
        'booking_code' => 'BRB-TASK-B1',
        'customer_name' => 'Budi Santoso',
        'customer_phone' => '081200000002',
        'barber_id' => $barberB->id,
        'booking_date' => today()->toDateString(),
        'start_time' => '12:00',
        'end_time' => '12:45',
        'duration_minutes' => 45,
        'status' => 'confirmed',
    ]);

    $this->post(route('kapster.login.submit'), [
        'email' => 'raka@karsabarber.id',
        'password' => 'kapster123',
    ])->assertRedirect(route('kapster.tasks.index'));

    $this->actingAs($kapsterUserA)
        ->get(route('kapster.tasks.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Kapster/Tasks/Index')
            ->where('kapster.name', 'Raka Pratama')
            ->has('dayTasks', 1)
            ->where('dayTasks.0.booking_code', $bookingA->booking_code)
            ->where('stats.today_total', 1)
        );
});

test('kapster can update status of own task but cannot update another barbers task', function () {
    $kapsterUserA = User::factory()->create(['role' => User::ROLE_KAPSTER]);
    $kapsterUserB = User::factory()->create(['role' => User::ROLE_KAPSTER]);

    $barberA = Barber::create([
        'user_id' => $kapsterUserA->id,
        'name' => 'Raka Pratama',
        'role' => 'Master Barber',
    ]);
    $barberB = Barber::create([
        'user_id' => $kapsterUserB->id,
        'name' => 'Dimas Nugraha',
        'role' => 'Senior Barber',
    ]);

    $bookingA = Booking::create([
        'booking_code' => 'BRB-OWN-001',
        'customer_name' => 'Andi',
        'customer_phone' => '081200000010',
        'barber_id' => $barberA->id,
        'booking_date' => today()->toDateString(),
        'start_time' => '13:00',
        'end_time' => '13:45',
        'duration_minutes' => 45,
        'status' => 'confirmed',
    ]);

    $bookingB = Booking::create([
        'booking_code' => 'BRB-OTHER-001',
        'customer_name' => 'Budi',
        'customer_phone' => '081200000011',
        'barber_id' => $barberB->id,
        'booking_date' => today()->toDateString(),
        'start_time' => '14:00',
        'end_time' => '14:45',
        'duration_minutes' => 45,
        'status' => 'confirmed',
    ]);

    $this->actingAs($kapsterUserA)
        ->patch(route('kapster.tasks.status', $bookingA), ['status' => 'in_progress'])
        ->assertRedirect();
    expect($bookingA->fresh()->status)->toBe('in_progress');

    $this->actingAs($kapsterUserA)
        ->patch(route('kapster.tasks.status', $bookingA), ['status' => 'completed'])
        ->assertRedirect();
    expect($bookingA->fresh()->status)->toBe('completed');

    $this->actingAs($kapsterUserA)
        ->patch(route('kapster.tasks.status', $bookingB), ['status' => 'in_progress'])
        ->assertForbidden();
    expect($bookingB->fresh()->status)->toBe('confirmed');
});

test('role middleware isolates admin and kapster panels', function () {
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    $kapsterUser = User::factory()->create(['role' => User::ROLE_KAPSTER]);
    Barber::create([
        'user_id' => $kapsterUser->id,
        'name' => 'Raka Pratama',
        'role' => 'Master Barber',
    ]);

    $this->get(route('kapster.tasks.index'))
        ->assertRedirect(route('kapster.login'));

    $this->actingAs($kapsterUser)
        ->get(route('admin.bookings.index'))
        ->assertRedirect(route('kapster.tasks.index'));

    $this->actingAs($kapsterUser)
        ->post(route('admin.barbers.store'), [])
        ->assertForbidden();

    $this->actingAs($admin)
        ->get(route('kapster.tasks.index'))
        ->assertRedirect(route('admin.bookings.index'));
});
