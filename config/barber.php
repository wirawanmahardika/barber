<?php

return [
    'name' => 'KARSA',
    'full_name' => "Karsa Gentleman's Barbershop",
    'tagline' => 'Presisi Klasik, Jadwal Teratur.',
    'description' => 'Barbershop premium dengan kapster berpengalaman, perawatan grooming menyeluruh, dan sistem manajemen jadwal teratur agar Anda tak perlu menunggu lama.',
    'whatsapp' => env('BARBER_WHATSAPP', '6281234567890'),
    'address' => 'Jl. Kemang Raya No. 88, Jakarta Selatan',
    'maps_url' => 'https://maps.google.com/?q=Jl.+Kemang+Raya+Jakarta+Selatan',
    'open_time' => '10:00',
    'close_time' => '21:00',
    'default_duration_minutes' => 45,

    'gallery' => [
        [
            'title' => 'Executive Skin Fade',
            'category' => 'Fade & Taper',
            'duration' => '45 mnt',
            'caption' => 'Gradasi bersih presisi tinggi untuk tampilan formal maupun kasual.',
        ],
        [
            'title' => 'Classic Side Part',
            'category' => 'Gentleman Cut',
            'duration' => '45 mnt',
            'caption' => 'Potongan klasik abadi dengan styling pomade water-based.',
        ],
        [
            'title' => 'Textured Crop',
            'category' => 'Modern Cut',
            'duration' => '45 mnt',
            'caption' => 'Tekstur natural dan mudah diatur untuk aktivitas harian.',
        ],
        [
            'title' => 'Hot Towel Beard Sculpt',
            'category' => 'Beard Care',
            'duration' => '30 mnt',
            'caption' => 'Rapikan jenggot dengan handuk hangat dan essential oil.',
        ],
    ],

    'testimonials' => [
        [
            'name' => 'Rizky Mahendra',
            'role' => 'Arsitek · Pelanggan Rutin',
            'quote' => 'Potongannya selalu konsisten rapi. Enak banget sekarang tinggal cek jadwal dari HP sebelum berangkat.',
            'rating' => 5,
        ],
        [
            'name' => 'Bagas Prakoso',
            'role' => 'Product Manager',
            'quote' => 'Tempatnya nyaman, kapsternya detail, dan nggak pernah bentrok antrean karena jadwalnya diatur rapi.',
            'rating' => 5,
        ],
        [
            'name' => 'Daniel Wijaya',
            'role' => 'Entrepreneur',
            'quote' => 'Paket Executive Grooming-nya juara. Handuk hangat dan pijat kepalanya bikin rileks setelah kerja.',
            'rating' => 5,
        ],
    ],
];
