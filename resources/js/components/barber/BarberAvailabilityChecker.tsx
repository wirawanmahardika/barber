import { CalendarDays, CheckCircle2, Clock, Loader2, MessageCircle, Scissors, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AvailabilityPayload, BarberAvailabilityItem } from '@/types/barber';

interface BarberAvailabilityCheckerProps {
    initialData: AvailabilityPayload;
    initialBarberId?: number | null;
    onSelectSlot: (selection: { barberId: number; date: string; time: string }) => void;
}

export function BarberAvailabilityChecker({
    initialData,
    initialBarberId = null,
    onSelectSlot,
}: BarberAvailabilityCheckerProps) {
    const [data, setData] = useState<AvailabilityPayload>(initialData);
    const [selectedDate, setSelectedDate] = useState(initialData.date);
    const [selectedTime, setSelectedTime] = useState(initialData.requested_time);
    const [selectedBarberId, setSelectedBarberId] = useState<number | null>(initialBarberId);
    const [loading, setLoading] = useState(false);

    const fetchAvailability = async (nextDate: string, nextTime: string) => {
        setSelectedDate(nextDate);
        setSelectedTime(nextTime);
        setLoading(true);

        try {
            const params = new URLSearchParams({ date: nextDate });
            if (nextTime) {
                params.set('time', nextTime);
            }

            const response = await fetch(`/cek-jadwal/ketersediaan?${params.toString()}`, {
                headers: { Accept: 'application/json' },
            });

            if (response.ok) {
                const payload = (await response.json()) as AvailabilityPayload;
                setData(payload);
            }
        } finally {
            setLoading(false);
        }
    };

    const visibleBarbers = useMemo(() => {
        if (!selectedBarberId) {
            return data.barbers;
        }

        return data.barbers.filter((b) => b.id === selectedBarberId);
    }, [data.barbers, selectedBarberId]);

    const availableAtRequestedTime = useMemo(
        () => visibleBarbers.filter((b) => b.requested_check?.available),
        [visibleBarbers],
    );

    return (
        <section id="ketersediaan" className="scroll-mt-24">
            <div className="rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-5 shadow-lg sm:p-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-(--lp-accent-text)">
                            <Clock className="size-3.5" />
                            Cek Slot Kosong Kapster
                        </p>
                        <h2 className="mt-1.5 font-serif text-xl font-bold text-(--lp-text) sm:text-2xl">
                            Cek Ketersediaan Kapster
                        </h2>
                        <p className="mt-1 text-xs text-(--lp-text-muted) sm:text-sm">
                            Pilih tanggal & jam yang Anda inginkan untuk melihat kapster mana yang kosong, lalu klik
                            slot hijau untuk langsung pesan via WhatsApp.
                        </p>
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-(--lp-border) bg-(--lp-surface-elevated) px-3.5 py-1.5 text-xs text-(--lp-text-muted) sm:self-auto">
                        <CalendarDays className="size-3.5 text-(--lp-accent-text)" />
                        <span>{data.date_formatted}</span>
                        {loading && <Loader2 className="size-3.5 animate-spin text-(--lp-accent-text)" />}
                    </div>
                </div>

                {/* Controls Bar */}
                <div className="mt-5 grid gap-3 rounded-2xl border border-(--lp-border) bg-(--lp-surface-elevated) p-3.5 sm:grid-cols-12 sm:p-4">
                    {/* Date Controls */}
                    <div className="space-y-1.5 sm:col-span-5">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-(--lp-text-subtle)">
                            Tanggal Kunjungan
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => void fetchAvailability(data.today_date, selectedTime)}
                                className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition ${
                                    selectedDate === data.today_date
                                        ? 'bg-(--lp-accent) text-(--lp-accent-fg)'
                                        : 'border border-(--lp-border) bg-(--lp-surface) text-(--lp-text-muted) hover:border-(--lp-accent-border)'
                                }`}
                            >
                                Hari Ini
                            </button>
                            <button
                                type="button"
                                onClick={() => void fetchAvailability(data.tomorrow_date, selectedTime)}
                                className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition ${
                                    selectedDate === data.tomorrow_date
                                        ? 'bg-(--lp-accent) text-(--lp-accent-fg)'
                                        : 'border border-(--lp-border) bg-(--lp-surface) text-(--lp-text-muted) hover:border-(--lp-accent-border)'
                                }`}
                            >
                                Besok
                            </button>
                            <input
                                type="date"
                                aria-label="Pilih tanggal cek ketersediaan"
                                min={data.today_date}
                                value={selectedDate}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        void fetchAvailability(e.target.value, selectedTime);
                                    }
                                }}
                                className="min-h-10 grow rounded-xl border border-(--lp-border) bg-(--lp-surface) px-3 text-xs text-(--lp-text) focus:border-(--lp-accent) focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Specific Time Check */}
                    <div className="space-y-1.5 sm:col-span-3">
                        <label
                            htmlFor="availability-time"
                            className="block text-[11px] font-semibold uppercase tracking-wider text-(--lp-text-subtle)"
                        >
                            Cek Jam Tertentu
                        </label>
                        <select
                            id="availability-time"
                            value={selectedTime}
                            onChange={(e) => void fetchAvailability(selectedDate, e.target.value)}
                            className="min-h-10 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface) px-3 text-xs text-(--lp-text) focus:border-(--lp-accent) focus:outline-none"
                        >
                            <option value="">Semua Jam ({data.open_time}–{data.close_time})</option>
                            {data.slot_times.map((t) => (
                                <option key={t} value={t}>
                                    Jam {t} WIB
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Barber Filter */}
                    <div className="space-y-1.5 sm:col-span-4">
                        <label
                            htmlFor="availability-barber"
                            className="block text-[11px] font-semibold uppercase tracking-wider text-(--lp-text-subtle)"
                        >
                            Filter Kapster
                        </label>
                        <select
                            id="availability-barber"
                            value={selectedBarberId ? String(selectedBarberId) : ''}
                            onChange={(e) => setSelectedBarberId(e.target.value ? Number(e.target.value) : null)}
                            className="min-h-10 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface) px-3 text-xs text-(--lp-text) focus:border-(--lp-accent) focus:outline-none"
                        >
                            <option value="">Semua Kapster ({data.barbers.length})</option>
                            {data.barbers.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name} — {b.available_count} slot kosong
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Specific Time Instant Summary Banner */}
                {selectedTime !== '' && (
                    <div
                        className={`mt-4 rounded-2xl border p-4 ${
                            availableAtRequestedTime.length > 0
                                ? 'border-emerald-500/35 bg-emerald-500/10'
                                : 'border-rose-500/35 bg-rose-500/10'
                        }`}
                    >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-2.5">
                                {availableAtRequestedTime.length > 0 ? (
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                                ) : (
                                    <XCircle className="mt-0.5 size-5 shrink-0 text-rose-400" />
                                )}
                                <div>
                                    <p className="text-sm font-bold text-(--lp-text)">
                                        {availableAtRequestedTime.length > 0
                                            ? `${availableAtRequestedTime.length} kapster tersedia pada jam ${selectedTime} WIB`
                                            : `Tidak ada kapster yang tersedia pada jam ${selectedTime} WIB`}
                                    </p>
                                    <p className="mt-0.5 text-xs text-(--lp-text-muted)">
                                        {availableAtRequestedTime.length > 0
                                            ? `Estimasi sesi ${data.duration_minutes} menit · ${data.date_formatted}. Pilih kapster di bawah untuk langsung booking.`
                                            : 'Silakan pilih jam lain yang bertanda hijau pada jadwal masing-masing kapster di bawah.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Legend */}
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-(--lp-text-muted)">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-emerald-500" />
                        Tersedia (klik untuk pesan)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-rose-500/70" />
                        Sudah Terisi
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-zinc-500/50" />
                        Sudah Lewat
                    </span>
                </div>

                {/* Per-Barber Availability Cards */}
                <div className="mt-4 space-y-4">
                    {visibleBarbers.map((item: BarberAvailabilityItem) => {
                        const req = item.requested_check;

                        return (
                            <div
                                key={item.id}
                                className="rounded-2xl border border-(--lp-border) bg-(--lp-surface-elevated) p-4 sm:p-5"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) font-serif text-base font-bold text-(--lp-accent-text)">
                                            {item.photo_url ? (
                                                <img
                                                    src={item.photo_url}
                                                    alt={item.name}
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                item.name.slice(0, 1)
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="truncate font-serif text-base font-bold text-(--lp-text) sm:text-lg">
                                                    {item.name}
                                                </h3>
                                                <span className="rounded-full border border-(--lp-accent-border) bg-(--lp-accent-soft) px-2 py-0.5 text-[10px] font-semibold text-(--lp-accent-text)">
                                                    {item.role}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-xs text-(--lp-text-muted)">
                                                Hari kerja: {item.work_days} ·{' '}
                                                <span className="font-semibold text-emerald-500">
                                                    {item.available_count} slot kosong
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Requested Time Status Badge / Quick Book Button */}
                                    {req ? (
                                        req.available ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSelectSlot({
                                                        barberId: item.id,
                                                        date: data.date,
                                                        time: req.time,
                                                    })
                                                }
                                                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
                                            >
                                                <MessageCircle className="size-3.5" />
                                                Tersedia · Booking {req.time}
                                            </button>
                                        ) : (
                                            <span className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400">
                                                <XCircle className="size-3.5" />
                                                {req.reason === 'booked' && req.conflict_range
                                                    ? `Terisi (${req.conflict_range})`
                                                    : req.reason === 'past'
                                                      ? 'Jam sudah lewat'
                                                      : 'Di luar jam buka'}
                                            </span>
                                        )
                                    ) : (
                                        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-(--lp-border) bg-(--lp-surface) px-3 py-1 text-[11px] font-medium text-(--lp-text-muted) sm:self-auto">
                                            <Scissors className="size-3 text-(--lp-accent-text)" />
                                            {item.booked_count} jadwal terisi
                                        </span>
                                    )}
                                </div>

                                {/* Slots Grid */}
                                <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
                                    {item.slots.map((slot) => {
                                        const isHighlighted = selectedTime === slot.time;

                                        if (slot.available) {
                                            return (
                                                <button
                                                    key={slot.time}
                                                    type="button"
                                                    onClick={() =>
                                                        onSelectSlot({
                                                            barberId: item.id,
                                                            date: data.date,
                                                            time: slot.time,
                                                        })
                                                    }
                                                    title={`Tersedia ${slot.time} - ${slot.end_time} WIB. Klik untuk pesan.`}
                                                    className={`min-h-10 rounded-xl border px-2 py-1.5 font-mono text-xs font-semibold transition active:scale-95 ${
                                                        isHighlighted
                                                            ? 'border-emerald-400 bg-emerald-500 text-zinc-950 shadow-sm'
                                                            : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500 hover:border-emerald-400 hover:bg-emerald-500 hover:text-zinc-950'
                                                    }`}
                                                >
                                                    {slot.time}
                                                </button>
                                            );
                                        }

                                        if (slot.is_booked) {
                                            return (
                                                <span
                                                    key={slot.time}
                                                    title={`Sudah terisi pada jam ${slot.time} WIB`}
                                                    className={`inline-flex min-h-10 cursor-not-allowed items-center justify-center rounded-xl border px-2 py-1.5 font-mono text-xs line-through ${
                                                        isHighlighted
                                                            ? 'border-rose-500/60 bg-rose-500/20 text-rose-300'
                                                            : 'border-rose-500/20 bg-rose-500/5 text-rose-400/70'
                                                    }`}
                                                >
                                                    {slot.time}
                                                </span>
                                            );
                                        }

                                        return (
                                            <span
                                                key={slot.time}
                                                title="Waktu sudah lewat"
                                                className="inline-flex min-h-10 cursor-not-allowed items-center justify-center rounded-xl border border-(--lp-border) bg-(--lp-surface) px-2 py-1.5 font-mono text-xs text-(--lp-text-subtle) opacity-45"
                                            >
                                                {slot.time}
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
