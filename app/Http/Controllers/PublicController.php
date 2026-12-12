<?php

namespace App\Http\Controllers;

use App\Models\Barber;
use App\Models\Booking;
use App\Services\SiteSettingsService;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\JsonResponse;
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

        $selectedDate = $this->parseDate((string) $request->query('date', ''));
        $selectedTime = $this->parseTime((string) $request->query('time', ''));
        $selectedBarberId = $request->query('barber_id') ? (int) $request->query('barber_id') : null;

        return Inertia::render('Public/ScheduleCheck', [
            'query' => $query,
            'results' => $results,
            'todaySchedule' => $todaySchedule,
            'todayLabel' => today()->translatedFormat('l, d M Y'),
            'initialAvailability' => $this->buildAvailabilityPayload($selectedDate, $selectedTime),
            'initialBarberId' => $selectedBarberId,
        ]);
    }

    public function availability(Request $request): JsonResponse
    {
        $selectedDate = $this->parseDate((string) $request->query('date', ''));
        $selectedTime = $this->parseTime((string) $request->query('time', ''));

        return response()->json($this->buildAvailabilityPayload($selectedDate, $selectedTime));
    }

    /**
     * @return array<string, mixed>
     */
    private function buildAvailabilityPayload(CarbonInterface $date, ?string $requestedTime): array
    {
        $profile = $this->siteSettings->profile();
        $openTime = (string) ($profile['open_time'] ?? config('barber.open_time', '10:00'));
        $closeTime = (string) ($profile['close_time'] ?? config('barber.close_time', '21:00'));
        $durationMinutes = (int) config('barber.default_duration_minutes', 45);

        $barbers = Barber::where('is_active', true)
            ->orderBy('id')
            ->get(['id', 'name', 'role', 'specialty', 'experience', 'work_days', 'photo_path']);

        $bookingsByBarber = Booking::whereDate('booking_date', $date->toDateString())
            ->where('status', '!=', 'cancelled')
            ->orderBy('start_time')
            ->get(['id', 'barber_id', 'start_time', 'end_time', 'status'])
            ->groupBy('barber_id');

        $slotTimes = $this->generateSlotTimes($openTime, $closeTime, $durationMinutes);
        $isToday = $date->isSameDay(today());
        $isPastDate = $date->lt(today());
        $nowTime = now()->format('H:i');

        $barberSchedules = $barbers->map(function (Barber $barber) use (
            $bookingsByBarber,
            $slotTimes,
            $durationMinutes,
            $openTime,
            $closeTime,
            $isToday,
            $isPastDate,
            $nowTime,
            $requestedTime,
        ): array {
            $barberBookings = $bookingsByBarber->get($barber->id, collect());

            $slots = [];
            $availableCount = 0;

            foreach ($slotTimes as $slotStart) {
                $slotEnd = $this->addMinutes($slotStart, $durationMinutes);
                $isPast = $isPastDate || ($isToday && $slotStart <= $nowTime);

                $conflict = $barberBookings->first(
                    fn (Booking $b) => $b->start_time < $slotEnd && $b->end_time > $slotStart,
                );

                $available = ! $isPast && $conflict === null;
                if ($available) {
                    $availableCount++;
                }

                $slots[] = [
                    'time' => $slotStart,
                    'end_time' => $slotEnd,
                    'available' => $available,
                    'is_past' => $isPast,
                    'is_booked' => $conflict !== null,
                ];
            }

            $requestedCheck = null;
            if ($requestedTime !== null) {
                $reqEnd = $this->addMinutes($requestedTime, $durationMinutes);
                $outsideHours = $requestedTime < $openTime || $reqEnd > $closeTime || $reqEnd <= $requestedTime;
                $isPast = $isPastDate || ($isToday && $requestedTime <= $nowTime);
                $conflict = $barberBookings->first(
                    fn (Booking $b) => $b->start_time < $reqEnd && $b->end_time > $requestedTime,
                );

                $reason = 'available';
                if ($outsideHours) {
                    $reason = 'outside_hours';
                } elseif ($isPast) {
                    $reason = 'past';
                } elseif ($conflict !== null) {
                    $reason = 'booked';
                }

                $requestedCheck = [
                    'time' => $requestedTime,
                    'end_time' => $reqEnd,
                    'available' => $reason === 'available',
                    'reason' => $reason,
                    'conflict_range' => $conflict ? "{$conflict->start_time} - {$conflict->end_time}" : null,
                ];
            }

            return [
                'id' => $barber->id,
                'name' => $barber->name,
                'role' => $barber->role,
                'specialty' => $barber->specialty,
                'experience' => $barber->experience,
                'work_days' => $barber->work_days,
                'photo_url' => $barber->photo_url,
                'available_count' => $availableCount,
                'booked_count' => $barberBookings->count(),
                'booked_ranges' => $barberBookings->map(fn (Booking $b) => [
                    'start_time' => $b->start_time,
                    'end_time' => $b->end_time,
                    'status_label' => $b->statusLabel(),
                ])->values()->all(),
                'slots' => $slots,
                'requested_check' => $requestedCheck,
            ];
        })->values()->all();

        return [
            'date' => $date->toDateString(),
            'date_formatted' => $date->translatedFormat('l, d M Y'),
            'today_date' => today()->toDateString(),
            'tomorrow_date' => today()->addDay()->toDateString(),
            'open_time' => $openTime,
            'close_time' => $closeTime,
            'duration_minutes' => $durationMinutes,
            'requested_time' => $requestedTime ?? '',
            'slot_times' => $slotTimes,
            'barbers' => $barberSchedules,
        ];
    }

    /**
     * @return array<int, string>
     */
    private function generateSlotTimes(string $openTime, string $closeTime, int $durationMinutes): array
    {
        $start = Carbon::createFromFormat('H:i', $openTime);
        $end = Carbon::createFromFormat('H:i', $closeTime);
        $slots = [];

        $cursor = $start->copy();
        while ($cursor->copy()->addMinutes($durationMinutes)->lte($end)) {
            $slots[] = $cursor->format('H:i');
            $cursor->addMinutes(30);
        }

        return $slots;
    }

    private function addMinutes(string $time, int $minutes): string
    {
        return Carbon::createFromFormat('H:i', $time)->addMinutes($minutes)->format('H:i');
    }

    private function parseDate(string $value): CarbonInterface
    {
        if ($value !== '') {
            try {
                return Carbon::createFromFormat('Y-m-d', $value)->startOfDay();
            } catch (\Throwable) {
                // Fallback to today
            }
        }

        return today();
    }

    private function parseTime(string $value): ?string
    {
        $trimmed = trim($value);
        if (preg_match('/^\d{2}:\d{2}$/', $trimmed) === 1) {
            return $trimmed;
        }

        return null;
    }
}
