import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Clock,
    LayoutGrid,
    MessageCircle,
    Pencil,
    Play,
    Plus,
    Search,
    TableProperties,
    Trash2,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { AdminLayout } from '@/components/barber/AdminLayout';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
    type BarberItem,
    type BookingItem,
    type BookingStatus,
    type SharedProps,
    statusBadgeStyle,
} from '@/types/barber';

interface PaginatedBookings {
    data: BookingItem[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

interface AdminBookingsProps {
    bookings: PaginatedBookings;
    timelineDate: string;
    timelineBookings: BookingItem[];
    barbers: BarberItem[];
    allBarbers: BarberItem[];
    statuses: Record<BookingStatus, string>;
    defaultDuration: number;
    filters: {
        search: string;
        date: string;
        barber_id: string;
        status: string;
    };
    stats: {
        today_total: number;
        today_confirmed: number;
        today_in_progress: number;
        today_completed: number;
    };
}

const DURATION_PRESETS = [30, 45, 60];

function generateTimeSlots(openTime: string, closeTime: string): string[] {
    const [openH, openM] = openTime.split(':').map(Number);
    const [closeH, closeM] = closeTime.split(':').map(Number);
    const startTotal = openH * 60 + openM;
    const endTotal = closeH * 60 + closeM;

    const slots: string[] = [];
    for (let t = startTotal; t < endTotal; t += 30) {
        const hh = String(Math.floor(t / 60)).padStart(2, '0');
        const mm = String(t % 60).padStart(2, '0');
        slots.push(`${hh}:${mm}`);
    }
    return slots;
}

function getNextQuickStatus(status: BookingStatus): { status: BookingStatus; label: string } | null {
    switch (status) {
        case 'pending':
            return { status: 'confirmed', label: 'Konfirmasi' };
        case 'confirmed':
            return { status: 'in_progress', label: 'Mulai Cukur' };
        case 'in_progress':
            return { status: 'completed', label: 'Selesai' };
        default:
            return null;
    }
}

export default function AdminBookingsIndex({
    bookings,
    timelineDate,
    timelineBookings,
    barbers,
    allBarbers,
    statuses,
    defaultDuration,
    filters,
    stats,
}: AdminBookingsProps) {
    const { barber } = usePage<SharedProps>().props;
    const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline');
    const [mobileBarberId, setMobileBarberId] = useState<number | null>(barbers[0]?.id ?? null);
    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<BookingItem | null>(null);

    const [search, setSearch] = useState(filters.search);
    const [dateFilter, setDateFilter] = useState(filters.date);
    const [barberFilter, setBarberFilter] = useState(filters.barber_id);
    const [statusFilter, setStatusFilter] = useState(filters.status);

    const activeMobileBarber = useMemo(
        () => barbers.find((b) => b.id === mobileBarberId) ?? barbers[0] ?? null,
        [barbers, mobileBarberId],
    );

    const createForm = useForm({
        customer_name: '',
        customer_phone: '',
        barber_id: barbers[0]?.id ? String(barbers[0].id) : '',
        booking_date: timelineDate,
        start_time: '14:00',
        duration_minutes: defaultDuration,
        status: 'confirmed' as BookingStatus,
        notes: '',
    });

    const editForm = useForm({
        customer_name: '',
        customer_phone: '',
        barber_id: '',
        booking_date: '',
        start_time: '',
        duration_minutes: defaultDuration,
        status: 'confirmed' as BookingStatus,
        notes: '',
    });

    const timeSlots = useMemo(
        () => generateTimeSlots(barber.open_time, barber.close_time),
        [barber.open_time, barber.close_time],
    );

    const applyFilters = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin',
            {
                search: search.trim() || undefined,
                date: dateFilter || undefined,
                barber_id: barberFilter || undefined,
                status: statusFilter || undefined,
                timeline_date: dateFilter || timelineDate,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setDateFilter('');
        setBarberFilter('');
        setStatusFilter('');
        router.get('/admin', {}, { preserveState: true });
    };

    const changeTimelineDate = (newDate: string) => {
        router.get(
            '/admin',
            {
                search: search.trim() || undefined,
                date: dateFilter || undefined,
                barber_id: barberFilter || undefined,
                status: statusFilter || undefined,
                timeline_date: newDate,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const openCreateForSlot = (barberId?: number, slotTime?: string) => {
        createForm.clearErrors();
        createForm.setData({
            customer_name: '',
            customer_phone: '',
            barber_id: barberId ? String(barberId) : barbers[0]?.id ? String(barbers[0].id) : '',
            booking_date: timelineDate,
            start_time: slotTime ?? '14:00',
            duration_minutes: defaultDuration,
            status: 'confirmed',
            notes: '',
        });
        setCreateOpen(true);
    };

    const openEditModal = (item: BookingItem) => {
        editForm.clearErrors();
        editForm.setData({
            customer_name: item.customer_name,
            customer_phone: item.customer_phone,
            barber_id: String(item.barber_id),
            booking_date: item.booking_date,
            start_time: item.start_time,
            duration_minutes: item.duration_minutes || defaultDuration,
            status: item.status,
            notes: item.notes ?? '',
        });
        setEditing(item);
    };

    const submitCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/bookings', {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                createForm.reset('customer_name', 'customer_phone', 'notes');
            },
        });
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        editForm.put(`/admin/bookings/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const handleStatusChange = (bookingId: number, newStatus: string) => {
        router.patch(`/admin/bookings/${bookingId}/status`, { status: newStatus }, { preserveScroll: true });
    };

    const handleDelete = (booking: BookingItem) => {
        if (!window.confirm(`Hapus jadwal ${booking.booking_code} (${booking.customer_name})?`)) return;
        router.delete(`/admin/bookings/${booking.id}`, { preserveScroll: true });
    };

    const getBookingAtSlot = (barberId: number, slot: string): BookingItem | undefined => {
        return timelineBookings.find(
            (b) => b.barber_id === barberId && b.start_time <= slot && b.end_time > slot,
        );
    };

    return (
        <AdminLayout activeNav="bookings">
            <Head title="Kelola Jadwal Booking — Admin" />

            {/* KPI Cards (2x2 on mobile, 4 cols on desktop) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 sm:text-xs">Jadwal Hari Ini</p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-stone-100 sm:mt-2 sm:text-3xl">
                        {stats.today_total}
                    </p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 sm:text-xs">Terkonfirmasi</p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-amber-400 sm:mt-2 sm:text-3xl">
                        {stats.today_confirmed}
                    </p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 sm:text-xs">Sedang Dicukur</p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-sky-400 sm:mt-2 sm:text-3xl">
                        {stats.today_in_progress}
                    </p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 sm:text-xs">Selesai</p>
                    <p className="mt-1.5 font-serif text-2xl font-bold text-emerald-400 sm:mt-2 sm:text-3xl">
                        {stats.today_completed}
                    </p>
                </div>
            </div>

            {/* Mode Switcher + Add Button */}
            <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-2 rounded-xl border border-zinc-800 bg-zinc-900 p-1 text-xs sm:inline-flex">
                    <button
                        type="button"
                        onClick={() => setViewMode('timeline')}
                        className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition ${
                            viewMode === 'timeline'
                                ? 'bg-amber-500 text-zinc-950'
                                : 'text-zinc-400 hover:text-stone-100'
                        }`}
                    >
                        <LayoutGrid className="size-3.5" />
                        Timeline
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('table')}
                        className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition ${
                            viewMode === 'table'
                                ? 'bg-amber-500 text-zinc-950'
                                : 'text-zinc-400 hover:text-stone-100'
                        }`}
                    >
                        <TableProperties className="size-3.5" />
                        Daftar ({bookings.total})
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => openCreateForSlot(activeMobileBarber?.id)}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 sm:w-auto"
                >
                    <Plus className="size-4" />
                    Tambah Jadwal Booking
                </button>
            </div>

            {/* TIMELINE VIEW */}
            {viewMode === 'timeline' && (
                <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 sm:mt-6 sm:p-5">
                    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-serif text-lg font-bold text-stone-100 sm:text-xl">
                                Timeline Harian per Kapster
                            </h2>
                            <p className="text-xs text-zinc-400">
                                Ketuk slot kosong untuk tambah jadwal, atau ketuk booking untuk ubah.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <CalendarDays className="size-4 shrink-0 text-amber-400" />
                            <input
                                type="date"
                                value={timelineDate}
                                onChange={(e) => changeTimelineDate(e.target.value)}
                                className="min-h-10 grow rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-stone-100 sm:grow-0"
                            />
                        </div>
                    </div>

                    {/* MOBILE TIMELINE: 1 Barber per tab (no horizontal scroll!) */}
                    <div className="md:hidden">
                        {barbers.length === 0 ? (
                            <p className="py-8 text-center text-sm text-zinc-500">
                                Belum ada kapster aktif. Tambahkan kapster di menu Kapster.
                            </p>
                        ) : (
                            <>
                                <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                                    {barbers.map((b) => {
                                        const active = activeMobileBarber?.id === b.id;
                                        const count = timelineBookings.filter((bk) => bk.barber_id === b.id).length;
                                        return (
                                            <button
                                                key={b.id}
                                                type="button"
                                                onClick={() => setMobileBarberId(b.id)}
                                                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                                    active
                                                        ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                                                        : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                                                }`}
                                            >
                                                <span>{b.name}</span>
                                                <span className="rounded-full bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {activeMobileBarber && (
                                    <div className="space-y-2">
                                        {timeSlots.map((slot) => {
                                            const booking = getBookingAtSlot(activeMobileBarber.id, slot);
                                            if (!booking) {
                                                return (
                                                    <div key={slot} className="flex items-center gap-2.5">
                                                        <span className="w-12 shrink-0 font-mono text-xs text-zinc-500">
                                                            {slot}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => openCreateForSlot(activeMobileBarber.id, slot)}
                                                            className="flex min-h-11 grow items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 text-xs text-zinc-500 transition active:border-amber-500/60 active:bg-amber-500/10 active:text-amber-300"
                                                        >
                                                            + Kosong ({slot})
                                                        </button>
                                                    </div>
                                                );
                                            }

                                            const isStart = booking.start_time >= slot || slot === timeSlots[0];
                                            const nextAction = getNextQuickStatus(booking.status);

                                            return (
                                                <div key={slot} className="flex items-stretch gap-2.5">
                                                    <span className="flex w-12 shrink-0 items-center font-mono text-xs text-zinc-400">
                                                        {slot}
                                                    </span>
                                                    {isStart ? (
                                                        <div
                                                            className={`flex grow flex-col gap-2 rounded-xl border p-3 ${statusBadgeStyle(booking.status)}`}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(booking)}
                                                                className="text-left"
                                                            >
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span className="truncate text-sm font-bold">
                                                                        {booking.customer_name}
                                                                    </span>
                                                                    <span className="shrink-0 font-mono text-[11px]">
                                                                        {booking.start_time}–{booking.end_time}
                                                                    </span>
                                                                </div>
                                                                <p className="mt-0.5 text-[11px] opacity-85">
                                                                    {booking.status_label}
                                                                    {booking.notes ? ` · ${booking.notes}` : ''}
                                                                </p>
                                                            </button>

                                                            <div className="flex items-center gap-2 pt-1">
                                                                {nextAction && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            handleStatusChange(booking.id, nextAction.status)
                                                                        }
                                                                        className="inline-flex min-h-9 grow items-center justify-center gap-1 rounded-lg bg-zinc-950/75 px-3 text-xs font-semibold text-stone-100"
                                                                    >
                                                                        {nextAction.status === 'completed' ? (
                                                                            <CheckCircle2 className="size-3.5 text-emerald-400" />
                                                                        ) : (
                                                                            <Play className="size-3.5 text-amber-400" />
                                                                        )}
                                                                        {nextAction.label}
                                                                    </button>
                                                                )}
                                                                <a
                                                                    href={booking.whatsapp_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-zinc-950/75 px-3 text-xs font-semibold text-emerald-300"
                                                                >
                                                                    <MessageCircle className="size-3.5" />
                                                                    WA
                                                                </a>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(booking)}
                                                            className={`flex min-h-10 grow items-center rounded-xl border px-3 text-left text-xs opacity-75 ${statusBadgeStyle(booking.status)}`}
                                                        >
                                                            ↳ Lanjutan: {booking.customer_name} (selesai {booking.end_time})
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* DESKTOP TIMELINE TABLE */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-160 border-collapse text-left text-xs">
                            <thead>
                                <tr className="border-b border-zinc-800 text-zinc-400">
                                    <th className="w-20 px-3 py-2.5 font-mono uppercase">Jam</th>
                                    {barbers.map((b) => (
                                        <th key={b.id} className="px-3 py-2.5">
                                            <p className="text-sm font-semibold text-stone-100">{b.name}</p>
                                            <p className="text-[11px] font-normal text-zinc-500">{b.role}</p>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/70">
                                {timeSlots.map((slot) => (
                                    <tr key={slot} className="hover:bg-zinc-900/40">
                                        <td className="px-3 py-2 font-mono text-zinc-400">{slot}</td>
                                        {barbers.map((b) => {
                                            const booking = getBookingAtSlot(b.id, slot);
                                            if (!booking) {
                                                return (
                                                    <td key={b.id} className="px-2 py-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => openCreateForSlot(b.id, slot)}
                                                            className="flex h-10 w-full items-center justify-center rounded-lg border border-dashed border-zinc-800 text-[11px] text-zinc-600 transition hover:border-amber-500/50 hover:bg-amber-500/5 hover:text-amber-300"
                                                        >
                                                            + Kosong ({slot})
                                                        </button>
                                                    </td>
                                                );
                                            }

                                            const isStart = booking.start_time >= slot || slot === timeSlots[0];
                                            return (
                                                <td key={b.id} className="px-2 py-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(booking)}
                                                        className={`flex min-h-10 w-full flex-col justify-center rounded-lg border px-2.5 py-1.5 text-left transition hover:brightness-110 ${statusBadgeStyle(booking.status)}`}
                                                    >
                                                        {isStart ? (
                                                            <>
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <span className="truncate font-semibold">
                                                                        {booking.customer_name}
                                                                    </span>
                                                                    <span className="shrink-0 font-mono text-[10px]">
                                                                        {booking.start_time}-{booking.end_time}
                                                                    </span>
                                                                </div>
                                                                <span className="truncate text-[11px] opacity-80">
                                                                    {booking.status_label}
                                                                    {booking.notes ? ` · ${booking.notes}` : ''}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <span className="truncate text-[11px] opacity-75">
                                                                ↳ Lanjutan: {booking.customer_name} ({booking.end_time})
                                                            </span>
                                                        )}
                                                    </button>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* LIST / TABLE VIEW */}
            {viewMode === 'table' && (
                <div className="mt-5 sm:mt-6">
                    <form
                        onSubmit={applyFilters}
                        className="grid grid-cols-2 gap-2.5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-3.5 sm:flex sm:flex-wrap sm:items-center"
                    >
                        <div className="relative col-span-2 sm:max-w-xs sm:grow">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-zinc-500" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kode, nama, atau HP..."
                                className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pr-3 pl-8 text-xs text-stone-100 placeholder:text-zinc-500"
                            />
                        </div>
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="min-h-10 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                        />
                        <select
                            value={barberFilter}
                            onChange={(e) => setBarberFilter(e.target.value)}
                            className="min-h-10 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                        >
                            <option value="">Semua Kapster</option>
                            {allBarbers.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                    {b.is_active === false ? ' (Nonaktif)' : ''}
                                </option>
                            ))}
                        </select>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="col-span-2 min-h-10 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100 sm:col-span-1"
                        >
                            <option value="">Semua Status</option>
                            {Object.entries(statuses).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            className="min-h-10 rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-stone-200 hover:bg-zinc-700"
                        >
                            Filter
                        </button>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="min-h-10 rounded-xl border border-zinc-800 px-3 py-2 text-xs text-zinc-400 hover:text-stone-200"
                        >
                            Reset
                        </button>
                    </form>

                    {/* Mobile Cards */}
                    <div className="mt-4 space-y-3 md:hidden">
                        {bookings.data.length === 0 ? (
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-500">
                                Belum ada jadwal booking sesuai filter.
                            </div>
                        ) : (
                            bookings.data.map((item) => {
                                const nextAction = getNextQuickStatus(item.status);
                                return (
                                    <div
                                        key={item.id}
                                        className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="font-mono text-xs font-bold text-amber-400">
                                                    {item.booking_code}
                                                </p>
                                                <p className="mt-0.5 truncate text-base font-bold text-stone-100">
                                                    {item.customer_name}
                                                </p>
                                                <p className="text-xs text-zinc-400">{item.customer_phone}</p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadgeStyle(item.status)}`}
                                            >
                                                {item.status_label}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-zinc-800/80 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-300">
                                            <span className="inline-flex items-center gap-1 font-mono text-amber-400">
                                                <Clock className="size-3.5" />
                                                {item.booking_date_formatted} · {item.start_time}–{item.end_time}
                                            </span>
                                            <span>Kapster: {item.barber_name}</span>
                                        </div>

                                        {item.notes && (
                                            <p className="mt-2 text-xs text-zinc-400">Catatan: {item.notes}</p>
                                        )}

                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                            {nextAction && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleStatusChange(item.id, nextAction.status)}
                                                    className="inline-flex min-h-10 grow items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-bold text-zinc-950"
                                                >
                                                    {nextAction.status === 'completed' ? (
                                                        <CheckCircle2 className="size-3.5" />
                                                    ) : (
                                                        <Play className="size-3.5" />
                                                    )}
                                                    {nextAction.label}
                                                </button>
                                            )}
                                            <a
                                                href={item.whatsapp_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300"
                                            >
                                                <MessageCircle className="size-3.5" />
                                                WA
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(item)}
                                                className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-zinc-700 px-3 text-xs text-zinc-300"
                                            >
                                                <Pencil className="size-3.5" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item)}
                                                aria-label="Hapus jadwal"
                                                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-rose-500/30 px-3 text-rose-400"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Desktop Table */}
                    <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/50 md:block">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-zinc-800 bg-zinc-900 text-xs uppercase text-zinc-400">
                                <tr>
                                    <th className="px-4 py-3.5">Kode & Klien</th>
                                    <th className="px-4 py-3.5">Jadwal</th>
                                    <th className="px-4 py-3.5">Kapster & Catatan</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/80">
                                {bookings.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-10 text-center text-sm text-zinc-500">
                                            Belum ada jadwal booking sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.data.map((item) => (
                                        <tr key={item.id} className="hover:bg-zinc-900/60">
                                            <td className="px-4 py-3.5">
                                                <p className="font-mono text-xs font-bold text-amber-400">
                                                    {item.booking_code}
                                                </p>
                                                <p className="font-semibold text-stone-100">{item.customer_name}</p>
                                                <p className="text-xs text-zinc-500">{item.customer_phone}</p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-medium text-stone-200">{item.booking_date_formatted}</p>
                                                <p className="inline-flex items-center gap-1 font-mono text-xs text-amber-400">
                                                    <Clock className="size-3" />
                                                    {item.start_time} - {item.end_time} ({item.duration_minutes}m)
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="text-stone-200">{item.barber_name}</p>
                                                {item.notes ? (
                                                    <p className="mt-0.5 text-xs text-zinc-500">Catatan: {item.notes}</p>
                                                ) : (
                                                    <p className="mt-0.5 text-xs text-zinc-600">Tanpa catatan</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <select
                                                    value={item.status}
                                                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                                                    className={`rounded-lg border bg-zinc-950 px-2.5 py-1 text-xs font-semibold ${statusBadgeStyle(item.status)}`}
                                                >
                                                    {Object.entries(statuses).map(([key, label]) => (
                                                        <option key={key} value={key}>
                                                            {label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <a
                                                        href={item.whatsapp_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Kirim Pengingat WA"
                                                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                                                    >
                                                        <MessageCircle className="size-3.5" />
                                                        WA
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(item)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 hover:border-amber-500/50 hover:text-amber-400"
                                                    >
                                                        <Pencil className="size-3" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(item)}
                                                        className="inline-flex items-center rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                                                        title="Hapus jadwal"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {bookings.last_page > 1 && (
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                            {bookings.links.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveScroll
                                        preserveState
                                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                            link.active
                                                ? 'border-amber-500 bg-amber-500 text-zinc-950'
                                                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-amber-500/40'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={idx}
                                        className="rounded-lg border border-zinc-900 px-3 py-1.5 text-xs text-zinc-600"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ),
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Create Booking Modal */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">
                            Tambah Jadwal Booking
                        </DialogTitle>
                        <DialogDescription className="text-zinc-400">
                            Jam operasional {barber.open_time}–{barber.close_time} WIB. Sistem otomatis menolak jadwal bentrok.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitCreate} className="mt-2 space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Nama Klien</label>
                                <input
                                    type="text"
                                    value={createForm.data.customer_name}
                                    onChange={(e) => createForm.setData('customer_name', e.target.value)}
                                    required
                                    placeholder="Contoh: Budi"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">No. WhatsApp</label>
                                <input
                                    type="tel"
                                    value={createForm.data.customer_phone}
                                    onChange={(e) => createForm.setData('customer_phone', e.target.value)}
                                    required
                                    placeholder="0812..."
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Kapster</label>
                                <select
                                    value={createForm.data.barber_id}
                                    onChange={(e) => createForm.setData('barber_id', e.target.value)}
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                >
                                    {barbers.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Estimasi Durasi</label>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {DURATION_PRESETS.map((mins) => (
                                        <button
                                            key={mins}
                                            type="button"
                                            onClick={() => createForm.setData('duration_minutes', mins)}
                                            className={`min-h-11 rounded-xl border text-xs font-semibold transition ${
                                                createForm.data.duration_minutes === mins
                                                    ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                                                    : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-stone-100'
                                            }`}
                                        >
                                            {mins} mnt
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div className="col-span-2 sm:col-span-1">
                                <label className="mb-1.5 block text-xs text-zinc-300">Tanggal</label>
                                <input
                                    type="date"
                                    value={createForm.data.booking_date}
                                    onChange={(e) => createForm.setData('booking_date', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Jam Mulai</label>
                                <input
                                    type="time"
                                    value={createForm.data.start_time}
                                    onChange={(e) => createForm.setData('start_time', e.target.value)}
                                    min={barber.open_time}
                                    max={barber.close_time}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Status</label>
                                <select
                                    value={createForm.data.status}
                                    onChange={(e) => createForm.setData('status', e.target.value as BookingStatus)}
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                >
                                    {Object.entries(statuses).map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {createForm.errors.start_time && (
                            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                                {createForm.errors.start_time}
                            </p>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs text-zinc-300">Catatan (Opsional)</label>
                            <input
                                type="text"
                                value={createForm.data.notes}
                                onChange={(e) => createForm.setData('notes', e.target.value)}
                                placeholder="Catatan gaya / permintaan khusus"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>

                        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="min-h-11 rounded-xl border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={createForm.processing}
                                className="min-h-11 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
                            >
                                Simpan Jadwal
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Booking Modal */}
            <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">
                            Edit / Reschedule {editing?.booking_code}
                        </DialogTitle>
                        <DialogDescription className="text-zinc-400">
                            Perubahan jam tetap divalidasi terhadap jam operasional & bentrok kapster.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitEdit} className="mt-2 space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Nama Klien</label>
                                <input
                                    type="text"
                                    value={editForm.data.customer_name}
                                    onChange={(e) => editForm.setData('customer_name', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">No. WhatsApp</label>
                                <input
                                    type="tel"
                                    value={editForm.data.customer_phone}
                                    onChange={(e) => editForm.setData('customer_phone', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Kapster</label>
                                <select
                                    value={editForm.data.barber_id}
                                    onChange={(e) => editForm.setData('barber_id', e.target.value)}
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                >
                                    {allBarbers.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                            {b.is_active === false ? ' (Nonaktif)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Estimasi Durasi</label>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {DURATION_PRESETS.map((mins) => (
                                        <button
                                            key={mins}
                                            type="button"
                                            onClick={() => editForm.setData('duration_minutes', mins)}
                                            className={`min-h-11 rounded-xl border text-xs font-semibold transition ${
                                                editForm.data.duration_minutes === mins
                                                    ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                                                    : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:text-stone-100'
                                            }`}
                                        >
                                            {mins} mnt
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <div className="col-span-2 sm:col-span-1">
                                <label className="mb-1.5 block text-xs text-zinc-300">Tanggal</label>
                                <input
                                    type="date"
                                    value={editForm.data.booking_date}
                                    onChange={(e) => editForm.setData('booking_date', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Jam Mulai</label>
                                <input
                                    type="time"
                                    value={editForm.data.start_time}
                                    onChange={(e) => editForm.setData('start_time', e.target.value)}
                                    min={barber.open_time}
                                    max={barber.close_time}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Status</label>
                                <select
                                    value={editForm.data.status}
                                    onChange={(e) => editForm.setData('status', e.target.value as BookingStatus)}
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                >
                                    {Object.entries(statuses).map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {editForm.errors.start_time && (
                            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                                {editForm.errors.start_time}
                            </p>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs text-zinc-300">Catatan (Opsional)</label>
                            <input
                                type="text"
                                value={editForm.data.notes}
                                onChange={(e) => editForm.setData('notes', e.target.value)}
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>

                        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                            {editing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const target = editing;
                                        setEditing(null);
                                        handleDelete(target);
                                    }}
                                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
                                >
                                    <Trash2 className="size-3.5" />
                                    Hapus Jadwal
                                </button>
                            )}
                            <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="min-h-11 rounded-xl border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="min-h-11 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
