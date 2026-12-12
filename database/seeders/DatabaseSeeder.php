<?php

namespace Database\Seeders;

use App\Models\Barber;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'wirawan@gmail.com'],
            [
                'name' => 'Admin Karsa',
                'password' => Hash::make('wirawan123'),
                'role' => User::ROLE_ADMIN,
                'email_verified_at' => now(),
            ]
        );

        $barbers = [
            [
                'name' => 'Raka Pratama',
                'email' => 'raka@karsabarber.id',
                'role' => 'Master Barber',
                'specialty' => 'Skin Fade, Classic Pompadour',
                'experience' => '7 Tahun',
                'work_days' => 'Senin - Sabtu',
            ],
            [
                'name' => 'Dimas Nugraha',
                'email' => 'dimas@karsabarber.id',
                'role' => 'Senior Barber',
                'specialty' => 'Textured Crop, Scissor Cut',
                'experience' => '5 Tahun',
                'work_days' => 'Selasa - Minggu',
            ],
            [
                'name' => 'Arif Hidayat',
                'email' => 'arif@karsabarber.id',
                'role' => 'Grooming Specialist',
                'specialty' => 'Beard Sculpt, Hot Towel Shave',
                'experience' => '6 Tahun',
                'work_days' => 'Senin - Minggu',
            ],
        ];

        $barberModels = [];
        foreach ($barbers as $item) {
            $kapsterUser = User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'name' => $item['name'],
                    'password' => Hash::make('kapster123'),
                    'role' => User::ROLE_KAPSTER,
                    'email_verified_at' => now(),
                ]
            );

            $barberModels[] = Barber::updateOrCreate(
                ['name' => $item['name']],
                [
                    'user_id' => $kapsterUser->id,
                    'role' => $item['role'],
                    'specialty' => $item['specialty'],
                    'experience' => $item['experience'],
                    'work_days' => $item['work_days'],
                ]
            );
        }

        $today = today()->toDateString();

        $demoBookings = [
            [
                'booking_code' => 'BRB-DEMO-001',
                'customer_name' => 'Andi Wijaya',
                'customer_phone' => '081234560001',
                'barber_id' => $barberModels[0]->id,
                'booking_date' => $today,
                'start_time' => '10:30',
                'end_time' => '11:15',
                'duration_minutes' => 45,
                'status' => 'completed',
                'notes' => 'Mid skin fade, atas cukup rapikan sedikit',
            ],
            [
                'booking_code' => 'BRB-DEMO-002',
                'customer_name' => 'Budi Santoso',
                'customer_phone' => '081234560002',
                'barber_id' => $barberModels[1]->id,
                'booking_date' => $today,
                'start_time' => '11:30',
                'end_time' => '12:30',
                'duration_minutes' => 60,
                'status' => 'in_progress',
                'notes' => 'Pakai pomade matte',
            ],
            [
                'booking_code' => 'BRB-DEMO-003',
                'customer_name' => 'Chandra Kusuma',
                'customer_phone' => '081234560003',
                'barber_id' => $barberModels[2]->id,
                'booking_date' => $today,
                'start_time' => '13:00',
                'end_time' => '13:30',
                'duration_minutes' => 30,
                'status' => 'confirmed',
                'notes' => 'Rapikan garis jenggot tipis',
            ],
            [
                'booking_code' => 'BRB-DEMO-004',
                'customer_name' => 'Deni Pratama',
                'customer_phone' => '081234560004',
                'barber_id' => $barberModels[0]->id,
                'booking_date' => $today,
                'start_time' => '14:00',
                'end_time' => '14:45',
                'duration_minutes' => 45,
                'status' => 'confirmed',
                'notes' => 'Side part klasik',
            ],
            [
                'booking_code' => 'BRB-DEMO-005',
                'customer_name' => 'Eko Saputra',
                'customer_phone' => '081234560005',
                'barber_id' => $barberModels[2]->id,
                'booking_date' => $today,
                'start_time' => '15:30',
                'end_time' => '16:15',
                'duration_minutes' => 45,
                'status' => 'pending',
                'notes' => 'Konfirmasi ulang jam 15:00',
            ],
            [
                'booking_code' => 'BRB-DEMO-006',
                'customer_name' => 'Fajar Hidayat',
                'customer_phone' => '081234560006',
                'barber_id' => $barberModels[1]->id,
                'booking_date' => $today,
                'start_time' => '16:30',
                'end_time' => '17:15',
                'duration_minutes' => 45,
                'status' => 'confirmed',
                'notes' => null,
            ],
        ];

        foreach ($demoBookings as $booking) {
            Booking::updateOrCreate(['booking_code' => $booking['booking_code']], $booking);
        }
    }
}
