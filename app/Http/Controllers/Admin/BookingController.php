<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Barber;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $date = (string) $request->query('date', '');
        $barberId = (string) $request->query('barber_id', '');
        $status = (string) $request->query('status', '');
        $timelineDate = (string) $request->query('timeline_date', $date !== '' ? $date : today()->toDateString());

        $bookings = Booking::with(['barber:id,name'])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('booking_code', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('customer_phone', 'like', "%{$search}%");
                });
            })
            ->when($date !== '', fn ($q) => $q->whereDate('booking_date', $date))
            ->when($barberId !== '', fn ($q) => $q->where('barber_id', $barberId))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->orderByDesc('booking_date')
            ->orderBy('start_time')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Booking $b) => $this->serializeBooking($b));

        $timelineBookings = Booking::with(['barber:id,name'])
            ->whereDate('booking_date', $timelineDate)
            ->where('status', '!=', 'cancelled')
            ->orderBy('start_time')
            ->get()
            ->map(fn (Booking $b) => $this->serializeBooking($b))
            ->all();

        $todayBookings = Booking::whereDate('booking_date', today())->get();

        return Inertia::render('Admin/Bookings/Index', [
            'bookings' => $bookings,
            'timelineDate' => $timelineDate,
            'timelineBookings' => $timelineBookings,
            'barbers' => Barber::where('is_active', true)->orderBy('name')->get(['id', 'name', 'role', 'is_active']),
            'allBarbers' => Barber::orderBy('name')->get(['id', 'name', 'role', 'is_active']),
            'statuses' => Booking::STATUSES,
            'defaultDuration' => (int) config('barber.default_duration_minutes', 45),
            'filters' => [
                'search' => $search,
                'date' => $date,
                'barber_id' => $barberId,
                'status' => $status,
            ],
            'stats' => [
                'today_total' => $todayBookings->where('status', '!=', 'cancelled')->count(),
                'today_confirmed' => $todayBookings->where('status', 'confirmed')->count(),
                'today_in_progress' => $todayBookings->where('status', 'in_progress')->count(),
                'today_completed' => $todayBookings->where('status', 'completed')->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'barber_id' => ['required', 'exists:barbers,id'],
            'booking_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'duration_minutes' => ['nullable', 'integer', 'min:15', 'max:180'],
            'status' => ['required', Rule::in(array_keys(Booking::STATUSES))],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $duration = (int) ($validated['duration_minutes'] ?? config('barber.default_duration_minutes', 45));
        $endTime = $this->calculateEndTime($validated['start_time'], $duration);

        $this->validateScheduleSlot(
            barberId: (int) $validated['barber_id'],
            bookingDate: $validated['booking_date'],
            startTime: $validated['start_time'],
            endTime: $endTime,
            status: $validated['status'],
        );

        $booking = Booking::create([
            'booking_code' => Booking::generateCode(),
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'barber_id' => $validated['barber_id'],
            'booking_date' => $validated['booking_date'],
            'start_time' => $validated['start_time'],
            'end_time' => $endTime,
            'duration_minutes' => $duration,
            'status' => $validated['status'],
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('success', "Jadwal berhasil ditambahkan dengan kode {$booking->booking_code}.");
    }

    public function update(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'barber_id' => ['required', 'exists:barbers,id'],
            'booking_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'duration_minutes' => ['nullable', 'integer', 'min:15', 'max:180'],
            'status' => ['required', Rule::in(array_keys(Booking::STATUSES))],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $duration = (int) ($validated['duration_minutes'] ?? $booking->duration_minutes ?? config('barber.default_duration_minutes', 45));
        $endTime = $this->calculateEndTime($validated['start_time'], $duration);

        $this->validateScheduleSlot(
            barberId: (int) $validated['barber_id'],
            bookingDate: $validated['booking_date'],
            startTime: $validated['start_time'],
            endTime: $endTime,
            status: $validated['status'],
            ignoreBookingId: $booking->id,
        );

        $booking->update([
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'barber_id' => $validated['barber_id'],
            'booking_date' => $validated['booking_date'],
            'start_time' => $validated['start_time'],
            'end_time' => $endTime,
            'duration_minutes' => $duration,
            'status' => $validated['status'],
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('success', "Jadwal {$booking->booking_code} berhasil diperbarui.");
    }

    public function updateStatus(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(array_keys(Booking::STATUSES))],
        ]);

        if ($booking->status === 'cancelled' && $validated['status'] !== 'cancelled') {
            $this->validateScheduleSlot(
                barberId: (int) $booking->barber_id,
                bookingDate: $booking->booking_date->toDateString(),
                startTime: $booking->start_time,
                endTime: $booking->end_time,
                status: $validated['status'],
                ignoreBookingId: $booking->id,
            );
        }

        $booking->update(['status' => $validated['status']]);

        return back()->with('success', "Status {$booking->booking_code} diubah menjadi {$booking->statusLabel()}.");
    }

    public function destroy(Booking $booking): RedirectResponse
    {
        $code = $booking->booking_code;
        $booking->delete();

        return back()->with('success', "Jadwal {$code} telah dihapus.");
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeBooking(Booking $b): array
    {
        return [
            'id' => $b->id,
            'booking_code' => $b->booking_code,
            'customer_name' => $b->customer_name,
            'customer_phone' => $b->customer_phone,
            'barber_id' => $b->barber_id,
            'barber_name' => $b->barber?->name ?? '-',
            'booking_date' => $b->booking_date->toDateString(),
            'booking_date_formatted' => $b->booking_date->translatedFormat('d M Y'),
            'start_time' => $b->start_time,
            'end_time' => $b->end_time,
            'duration_minutes' => $b->duration_minutes,
            'status' => $b->status,
            'status_label' => $b->statusLabel(),
            'notes' => $b->notes ?? '',
            'whatsapp_url' => $b->whatsappReminderUrl(),
        ];
    }

    private function calculateEndTime(string $startTime, int $durationMinutes): string
    {
        return Carbon::createFromFormat('H:i', $startTime)
            ->addMinutes($durationMinutes)
            ->format('H:i');
    }

    private function validateScheduleSlot(
        int $barberId,
        string $bookingDate,
        string $startTime,
        string $endTime,
        string $status,
        ?int $ignoreBookingId = null,
    ): void {
        $profile = app(\App\Services\SiteSettingsService::class)->profile();
        $openTime = (string) ($profile['open_time'] ?? config('barber.open_time', '10:00'));
        $closeTime = (string) ($profile['close_time'] ?? config('barber.close_time', '21:00'));

        if ($startTime < $openTime || $endTime > $closeTime || $endTime <= $startTime) {
            throw ValidationException::withMessages([
                'start_time' => "Jadwal ({$startTime} - {$endTime} WIB) berada di luar jam operasional ({$openTime} - {$closeTime} WIB).",
            ]);
        }

        if ($status === 'cancelled') {
            return;
        }

        $conflict = Booking::where('barber_id', $barberId)
            ->whereDate('booking_date', $bookingDate)
            ->where('status', '!=', 'cancelled')
            ->when($ignoreBookingId !== null, fn ($q) => $q->where('id', '!=', $ignoreBookingId))
            ->where('start_time', '<', $endTime)
            ->where('end_time', '>', $startTime)
            ->first();

        if ($conflict) {
            throw ValidationException::withMessages([
                'start_time' => "Jadwal bentrok dengan booking {$conflict->booking_code} ({$conflict->customer_name}, {$conflict->start_time} - {$conflict->end_time} WIB) untuk kapster yang sama.",
            ]);
        }
    }
}
