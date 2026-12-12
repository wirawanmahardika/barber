<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Booking extends Model
{
    public const STATUSES = [
        'pending' => 'Menunggu',
        'confirmed' => 'Terkonfirmasi',
        'in_progress' => 'Sedang Dicukur',
        'completed' => 'Selesai',
        'cancelled' => 'Dibatalkan',
    ];

    protected $fillable = [
        'booking_code',
        'customer_name',
        'customer_phone',
        'barber_id',
        'booking_date',
        'start_time',
        'end_time',
        'duration_minutes',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'booking_date' => 'date',
            'duration_minutes' => 'integer',
        ];
    }

    public function barber(): BelongsTo
    {
        return $this->belongsTo(Barber::class);
    }

    public static function generateCode(): string
    {
        do {
            $code = 'BRB-'.now()->format('ymd').'-'.strtoupper(Str::random(4));
        } while (self::where('booking_code', $code)->exists());

        return $code;
    }

    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        return $digits;
    }

    public function maskedCustomerName(): string
    {
        $words = preg_split('/\s+/', trim($this->customer_name)) ?: [];

        return collect($words)
            ->map(function (string $word): string {
                if (mb_strlen($word) <= 1) {
                    return $word;
                }

                return mb_substr($word, 0, 1).'***';
            })
            ->implode(' ');
    }

    public function statusLabel(): string
    {
        return self::STATUSES[$this->status] ?? ucfirst($this->status);
    }

    public function whatsappReminderUrl(): string
    {
        $phone = self::normalizePhone($this->customer_phone);
        $dateText = $this->booking_date->translatedFormat('d M Y');
        $barberName = $this->barber?->name ?? 'Kapster';
        $profile = app(\App\Services\SiteSettingsService::class)->profile();
        $shopName = (string) ($profile['full_name'] ?? config('barber.full_name'));
        $checkUrl = route('schedule.check', ['q' => $this->booking_code]);

        $message = "Halo {$this->customer_name}, jadwal cukur Anda di {$shopName} sudah tercatat:\n\n"
            ."Kode Booking: {$this->booking_code}\n"
            ."Tanggal: {$dateText}\n"
            ."Jam: {$this->start_time} - {$this->end_time} WIB\n"
            ."Kapster: {$barberName}\n"
            ."Model/layanan dapat dikonsultasikan langsung di barbershop.\n\n"
            ."Pantau status antrean Anda di: {$checkUrl}";

        return 'https://wa.me/'.$phone.'?text='.rawurlencode($message);
    }

    public function whatsappRescheduleUrl(): string
    {
        $profile = app(\App\Services\SiteSettingsService::class)->profile();
        $shopPhone = self::normalizePhone((string) ($profile['whatsapp'] ?? config('barber.whatsapp', '6281234567890')));
        $dateText = $this->booking_date->translatedFormat('d M Y');
        $shopName = (string) ($profile['full_name'] ?? config('barber.full_name'));

        $message = "Halo Admin {$shopName}, saya ingin mengajukan perubahan jadwal (reschedule):\n\n"
            ."Kode Booking: {$this->booking_code}\n"
            ."Nama: {$this->customer_name}\n"
            ."Jadwal Lama: {$dateText}, {$this->start_time} - {$this->end_time} WIB\n"
            .'Jadwal Baru yang Diinginkan: ';

        return 'https://wa.me/'.$shopPhone.'?text='.rawurlencode($message);
    }
}
