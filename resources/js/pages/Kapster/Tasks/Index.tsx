import { Head, router } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Clock,
    MessageCircle,
    Play,
    Scissors,
    Search,
    Sparkles,
    StickyNote,
    UserRound,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { KapsterLayout } from '@/components/barber/KapsterLayout';
import { type BookingItem, type BookingStatus, statusBadgeStyle } from '@/types/barber';

interface KapsterProfile {
    id: number;
    name: string;
    role: string;
    specialty: string | null;
    experience: string;
    work_days: string;
    photo_url: string | null;
    is_active: boolean;
}

interface KapsterTasksProps {
    kapster: KapsterProfile;
    selectedDate: string;
    selectedDateFormatted: string;
    todayDate: string;
    tomorrowDate: string;
    dayTasks: BookingItem[];
    activeTask: BookingItem | null;
    upcomingTasks: BookingItem[];
    statuses: Record<BookingStatus, string>;
    filters: {
        date: string;
        status: string;
        search: string;
    };
    stats: {
        today_total: number;
        today_waiting: number;
        today_in_progress: number;
        today_completed: number;
    };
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

export default function KapsterTasksIndex({
    kapster,
    selectedDate,
    selectedDateFormatted,
    todayDate,
    tomorrowDate,
    dayTasks,
    activeTask,
    upcomingTasks,
    statuses,
    filters,
    stats,
}: KapsterTasksProps) {
    const [dateFilter, setDateFilter] = useState(filters.date);
    const [statusFilter, setStatusFilter] = useState(filters.status);
    const [search, setSearch] = useState(filters.search);
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const navigateWithFilters = (next: { date?: string; status?: string; search?: string }) => {
        const nextDate = next.date ?? dateFilter;
        const nextStatus = next.status ?? statusFilter;
        const nextSearch = next.search ?? search;

        setDateFilter(nextDate);
        setStatusFilter(nextStatus);
        setSearch(nextSearch);

        router.get(
            '/kapster',
            {
                date: nextDate || undefined,
                status: nextStatus || undefined,
                search: nextSearch.trim() || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        navigateWithFilters({ date: dateFilter, status: statusFilter, search });
    };

    const handleQuickStatus = (task: BookingItem, nextStatus: BookingStatus) => {
        setUpdatingId(task.id);
        router.patch(
            `/kapster/tasks/${task.id}/status`,
            { status: nextStatus },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingId(null),
            },
        );
    };

    const activeNext = activeTask ? getNextQuickStatus(activeTask.status) : null;

    return (
        <KapsterLayout kapsterName={kapster.name} kapsterRole={kapster.role} kapsterPhotoUrl={kapster.photo_url}>
            <Head title={`Tugas Saya — ${kapster.name}`} />

            {/* Profile Header */}
            <section className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-amber-500/40 bg-amber-500/10 font-serif text-xl font-bold text-amber-400">
                            {kapster.photo_url ? (
                                <img src={kapster.photo_url} alt={kapster.name} className="size-full object-cover" />
                            ) : (
                                kapster.name.slice(0, 1)
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-serif text-xl font-bold text-stone-100 sm:text-2xl">
                                    Halo, {kapster.name}
                                </h1>
                                {kapster.is_active ? (
                                    <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                        Aktif Bertugas
                                    </span>
                                ) : (
                                    <span className="inline-flex rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-400">
                                        Nonaktif
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                                {kapster.role}
                                {kapster.specialty ? ` · ${kapster.specialty}` : ''} · {kapster.work_days}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <CalendarDays className="size-4 text-amber-400" />
                        <span>Jadwal hari ini & mendatang khusus untuk Anda</span>
                    </div>
                </div>

                {/* Today Stats */}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-zinc-400">Tugas Hari Ini</p>
                        <p className="mt-1 font-serif text-2xl font-bold text-stone-100">{stats.today_total}</p>
                    </div>
                    <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-amber-300/80">Menunggu Giliran</p>
                        <p className="mt-1 font-serif text-2xl font-bold text-amber-300">{stats.today_waiting}</p>
                    </div>
                    <div className="rounded-2xl border border-sky-500/20 bg-sky-500/5 p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-sky-300/80">Sedang Dicukur</p>
                        <p className="mt-1 font-serif text-2xl font-bold text-sky-300">{stats.today_in_progress}</p>
                    </div>
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-emerald-300/80">Selesai Hari Ini</p>
                        <p className="mt-1 font-serif text-2xl font-bold text-emerald-300">{stats.today_completed}</p>
                    </div>
                </div>
            </section>

            {/* Active / Next Task Highlight */}
            {activeTask && (
                <section className="mt-5 rounded-3xl border border-amber-500/35 bg-linear-to-r from-amber-500/15 via-zinc-900/90 to-zinc-900/90 p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                                    <Sparkles className="size-3" />
                                    {activeTask.status === 'in_progress'
                                        ? 'Sedang Dikerjakan'
                                        : 'Tugas Berikutnya Hari Ini'}
                                </span>
                                <span className="font-mono text-xs text-zinc-400">{activeTask.booking_code}</span>
                            </div>
                            <h2 className="font-serif text-xl font-bold text-stone-100">{activeTask.customer_name}</h2>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-300">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                                    <Clock className="size-3.5" />
                                    {activeTask.start_time} – {activeTask.end_time} WIB ({activeTask.duration_minutes}{' '}
                                    mnt)
                                </span>
                                <span>{activeTask.customer_phone}</span>
                            </div>
                            {activeTask.notes && (
                                <p className="mt-1 inline-flex items-start gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-200">
                                    <StickyNote className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
                                    <span>{activeTask.notes}</span>
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                            <a
                                href={activeTask.whatsapp_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                            >
                                <MessageCircle className="size-4" />
                                Chat WA
                            </a>
                            {activeNext && (
                                <button
                                    type="button"
                                    disabled={updatingId === activeTask.id}
                                    onClick={() => handleQuickStatus(activeTask, activeNext.status)}
                                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                                >
                                    {activeNext.status === 'completed' ? (
                                        <CheckCircle2 className="size-4" />
                                    ) : (
                                        <Play className="size-4" />
                                    )}
                                    {updatingId === activeTask.id ? 'Menyimpan...' : activeNext.label}
                                </button>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Date & Filter Controls */}
            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => navigateWithFilters({ date: todayDate })}
                            className={`min-h-10 rounded-xl px-3.5 text-xs font-semibold transition ${
                                selectedDate === todayDate
                                    ? 'bg-amber-500 text-zinc-950'
                                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-amber-500/50'
                            }`}
                        >
                            Hari Ini
                        </button>
                        <button
                            type="button"
                            onClick={() => navigateWithFilters({ date: tomorrowDate })}
                            className={`min-h-10 rounded-xl px-3.5 text-xs font-semibold transition ${
                                selectedDate === tomorrowDate
                                    ? 'bg-amber-500 text-zinc-950'
                                    : 'border border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-amber-500/50'
                            }`}
                        >
                            Besok
                        </button>
                        <input
                            type="date"
                            aria-label="Pilih tanggal tugas"
                            value={dateFilter}
                            onChange={(e) => navigateWithFilters({ date: e.target.value })}
                            className="min-h-10 rounded-xl border border-zinc-700 bg-zinc-950 px-3 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
                        />
                    </div>

                    <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Filter status tugas"
                            value={statusFilter}
                            onChange={(e) => navigateWithFilters({ status: e.target.value })}
                            className="min-h-10 rounded-xl border border-zinc-700 bg-zinc-950 px-3 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
                        >
                            <option value="">Semua Status</option>
                            {Object.entries(statuses).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        <div className="relative grow sm:grow-0">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-zinc-500" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama / kode..."
                                className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 pr-3 pl-8 text-xs text-stone-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none sm:w-48"
                            />
                        </div>
                        <button
                            type="submit"
                            className="min-h-10 rounded-xl border border-zinc-700 bg-zinc-800 px-3.5 text-xs font-semibold text-stone-100 transition hover:border-amber-500/50"
                        >
                            Cari
                        </button>
                    </form>
                </div>
            </section>

            {/* Daily Task List */}
            <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h2 className="font-serif text-lg font-bold text-stone-100">
                            Daftar Tugas · {selectedDateFormatted}
                        </h2>
                        <p className="text-xs text-zinc-400">{dayTasks.length} jadwal ditemukan</p>
                    </div>
                </div>

                {dayTasks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-12 text-center">
                        <Scissors className="mx-auto size-8 text-zinc-600" />
                        <p className="mt-3 font-medium text-stone-200">Belum ada tugas pada tanggal ini</p>
                        <p className="mt-1 text-xs text-zinc-400">
                            Jadwal yang ditetapkan admin untuk Anda akan otomatis muncul di sini.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {dayTasks.map((task) => {
                            const nextAction = getNextQuickStatus(task.status);
                            const isCancelled = task.status === 'cancelled';

                            return (
                                <article
                                    key={task.id}
                                    className={`rounded-2xl border bg-zinc-900/70 p-4 transition sm:p-5 ${
                                        task.status === 'in_progress'
                                            ? 'border-sky-500/50 bg-sky-500/5'
                                            : isCancelled
                                              ? 'border-zinc-800/80 opacity-60'
                                              : 'border-zinc-800'
                                    }`}
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-start gap-3.5">
                                            <div className="flex min-w-20 flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-center">
                                                <span className="font-mono text-sm font-bold text-amber-400">
                                                    {task.start_time}
                                                </span>
                                                <span className="text-[10px] text-zinc-500">s/d {task.end_time}</span>
                                                <span className="mt-0.5 text-[10px] text-zinc-400">
                                                    {task.duration_minutes} mnt
                                                </span>
                                            </div>

                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeStyle(task.status)}`}
                                                    >
                                                        {task.status_label}
                                                    </span>
                                                    <span className="font-mono text-xs text-zinc-500">
                                                        {task.booking_code}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-1.5 text-base font-bold text-stone-100">
                                                    <UserRound className="size-4 shrink-0 text-zinc-400" />
                                                    <span className="truncate">{task.customer_name}</span>
                                                </div>

                                                <p className="text-xs text-zinc-400">{task.customer_phone}</p>

                                                {task.notes && (
                                                    <p className="mt-1.5 inline-flex items-start gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/70 px-2.5 py-1.5 text-xs text-zinc-300">
                                                        <StickyNote className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
                                                        <span className="wrap-break-word">{task.notes}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                                            <a
                                                href={task.whatsapp_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                                            >
                                                <MessageCircle className="size-3.5" />
                                                WA
                                            </a>

                                            {nextAction && (
                                                <button
                                                    type="button"
                                                    disabled={updatingId === task.id}
                                                    onClick={() => handleQuickStatus(task, nextAction.status)}
                                                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition disabled:opacity-60 ${
                                                        nextAction.status === 'completed'
                                                            ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                                                            : nextAction.status === 'in_progress'
                                                              ? 'bg-sky-500 text-zinc-950 hover:bg-sky-400'
                                                              : 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                                                    }`}
                                                >
                                                    {nextAction.status === 'completed' ? (
                                                        <CheckCircle2 className="size-3.5" />
                                                    ) : (
                                                        <Play className="size-3.5" />
                                                    )}
                                                    {updatingId === task.id ? 'Menyimpan...' : nextAction.label}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Upcoming Tasks (Next 14 Days) */}
            {upcomingTasks.length > 0 && (
                <section className="mt-8">
                    <div className="mb-3">
                        <h2 className="font-serif text-lg font-bold text-stone-100">Jadwal Mendatang</h2>
                        <p className="text-xs text-zinc-400">Tugas yang sudah terjadwal untuk 14 hari ke depan</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {upcomingTasks.map((task) => (
                            <button
                                key={task.id}
                                type="button"
                                onClick={() => navigateWithFilters({ date: task.booking_date, status: '' })}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-left transition hover:border-amber-500/40 hover:bg-zinc-900"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-amber-400">
                                        {task.booking_date_formatted} · {task.start_time} – {task.end_time} WIB
                                    </p>
                                    <p className="mt-0.5 truncate text-sm font-bold text-stone-100">
                                        {task.customer_name}
                                    </p>
                                    {task.notes && (
                                        <p className="mt-0.5 truncate text-xs text-zinc-400">{task.notes}</p>
                                    )}
                                </div>
                                <span
                                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeStyle(task.status)}`}
                                >
                                    {task.status_label}
                                </span>
                            </button>
                        ))}
                    </div>
                </section>
            )}
        </KapsterLayout>
    );
}
