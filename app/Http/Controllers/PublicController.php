<?php

namespace App\Http\Controllers;

use App\Models\Barber;
use App\Models\Booking;
use App\Services\SiteSettingsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    public function __construct(
        private readonly SiteSettingsService $siteSettings
    ) {}

    public function home(): Response
    {
        return Inertia::render('Public/Home', [
            'barbers' => Barber::where('is_active', true)
                ->orderBy('id')
                ->get(['id', 'name', 'role', 'specialty', 'experience', 'work_days', 'photo_path']),
            'gallery' => $this->siteSettings->gallery(),
            'testimonials' => $this->siteSettings->testimonials(),
            'todayQueueCount' => Booking::whereDate('booking_date', today())
                ->where('status', '!=', 'cancelled')
                ->count(),
        ]);
    }

    public function checkSchedule(Request $request): Response
    {
        $query = trim((string) $request->query('q', ''));
        $results = [];

        if ($query !== '') {
            $normalizedPhone = Booking::normalizePhone($query);
            $rawDigits = preg_replace('/\D+/', '', $query) ?? '';

            $results = Booking::with(['barber:id,name,role'])
                ->where(function ($builder) use ($query, $normalizedPhone, $rawDigits) {
                    $builder->where('booking_code', 'like', "%{$query}%")
                        ->orWhere('customer_phone', 'like', "%{$query}%");

                    if (strlen($rawDigits) >= 6) {
                        $builder->orWhere('customer_phone', 'like', "%{$rawDigits}%")
                            ->orWhere('customer_phone', 'like', "%{$normalizedPhone}%");
                    }
                })
                ->orderByDesc('booking_date')
                ->orderBy('start_time')
                ->limit(10)
                ->get()
                ->map(fn (Booking $b) => [
                    'id' => $b->id,
                    'booking_code' => $b->booking_code,
                    'customer_name' => $b->customer_name,
                    'customer_phone' => $b->customer_phone,
                    'booking_date' => $b->booking_date->toDateString(),
                    'booking_date_formatted' => $b->booking_date->translatedFormat('d M Y'),
                    'start_time' => $b->start_time,
                    'end_time' => $b->end_time,
                    'duration_minutes' => $b->duration_minutes,
                    'status' => $b->status,
                    'status_label' => $b->statusLabel(),
                    'notes' => $b->notes,
                    'barber_name' => $b->barber?->name ?? '-',
                    'reschedule_url' => $b->whatsappRescheduleUrl(),
                ])
                ->all();
        }

        $todaySchedule = Booking::with(['barber:id,name'])
            ->whereDate('booking_date', today())
            ->where('status', '!=', 'cancelled')
            ->orderBy('start_time')
            ->get()
            ->map(fn (Booking $b) => [
                'id' => $b->id,
                'booking_code' => $b->booking_code,
                'masked_name' => $b->maskedCustomerName(),
                'start_time' => $b->start_time,
                'end_time' => $b->end_time,
                'duration_minutes' => $b->duration_minutes,
                'status' => $b->status,
                'status_label' => $b->statusLabel(),
                'barber_name' => $b->barber?->name ?? '-',
            ])
            ->all();

        return Inertia::render('Public/ScheduleCheck', [
            'query' => $query,
            'results' => $results,
            'todaySchedule' => $todaySchedule,
            'todayLabel' => today()->translatedFormat('l, d M Y'),
        ]);
    }
}
