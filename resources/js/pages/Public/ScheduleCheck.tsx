import { Head, router, usePage } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle2,
    Clock,
    Copy,
    MessageCircle,
    Search,
    User,
    XCircle,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { PublicLayout } from '@/components/barber/PublicLayout';
import { type SharedProps, statusBadgeStyle } from '@/types/barber';

interface ScheduleResult {
    id: number;
    booking_code: string;
    customer_name: string;
    customer_phone: string;
    booking_date: string;
    booking_date_formatted: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    status: string;
    status_label: string;
    notes: string | null;
    barber_name: string;
    reschedule_url: string;
}

interface TodayBoardItem {
    id: number;
    booking_code: string;
    masked_name: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    status: string;
    status_label: string;
    barber_name: string;
}

interface ScheduleCheckProps {
    query: string;
    results: ScheduleResult[];
    todaySchedule: TodayBoardItem[];
    todayLabel: string;
}

const STEPS = [
    { key: 'pending', label: 'Menunggu' },
    { key: 'confirmed', label: 'Konfirmasi' },
    { key: 'in_progress', label: 'Dicukur' },
    { key: 'completed', label: 'Selesai' },
];

function StatusStepper({ status }: { status: string }) {
    if (status === 'cancelled') {
        return (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                <XCircle className="size-4 shrink-0" />
                Jadwal ini telah dibatalkan. Silakan hubungi admin jika ingin membuat jadwal baru.
            </div>
        );
    }

    const activeIdx = STEPS.findIndex((s) => s.key === status);

    return (
        <div className="mt-5 grid grid-cols-4 gap-1.5 sm:gap-2">
            {STEPS.map((step, index) => {
                const reached = index <= activeIdx;
                const current = index === activeIdx;
                return (
                    <div key={step.key} className="flex flex-col gap-1.5">
                        <div
                            className={`h-1.5 rounded-full transition ${
                                reached ? 'bg-amber-400' : 'bg-zinc-800'
                            }`}
                        />
                        <div className="flex items-center gap-1 text-[10px] sm:text-[11px]">
                            <CheckCircle2
                                className={`size-3 shrink-0 ${
                                    reached ? 'text-amber-400' : 'text-zinc-600'
                                }`}
                            />
                            <span
                                className={`truncate ${
                                    current
                                        ? 'font-bold text-amber-300'
                                        : reached
                                          ? 'text-stone-200'
                                          : 'text-zinc-500'
                                }`}
                            >
                                {step.label}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function ScheduleCheck({
    query,
    results,
    todaySchedule,
    todayLabel,
}: ScheduleCheckProps) {
    const { barber } = usePage<SharedProps>().props;
    const [searchInput, setSearchInput] = useState(query);

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get('/cek-jadwal', { q: searchInput.trim() }, { preserveState: true, preserveScroll: true });
    };

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            toast.success(`Kode ${code} disalin ke clipboard.`);
        } catch {
            toast.info(`Kode booking: ${code}`);
        }
    };

    return (
        <PublicLayout>
            <Head title={`Cek Jadwal — ${barber.full_name}`} />

            <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
                <div className="text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                        Live Schedule Lookup
                    </p>
                    <h1 className="mt-2 font-serif text-2xl font-bold text-stone-100 sm:text-4xl">
                        Cek Jadwal Cukur Anda
                    </h1>
                    <p className="mx-auto mt-2.5 max-w-xl text-xs text-zinc-400 sm:text-sm">
                        Masukkan kode booking (contoh: <code className="text-amber-300">BRB-DEMO-002</code>) atau nomor WhatsApp Anda untuk melihat status antrean terkini.
                    </p>
                </div>

                {/* Search Card */}
                <form
                    onSubmit={submitSearch}
                    className="mx-auto mt-7 flex max-w-2xl flex-col gap-2.5 sm:flex-row"
                >
                    <div className="relative grow">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Ketik kode booking atau nomor WhatsApp..."
                            className="min-h-12 w-full rounded-xl border border-zinc-700 bg-zinc-900 py-3 pr-4 pl-10 text-sm text-stone-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="min-h-12 shrink-0 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400"
                    >
                        Cari Jadwal
                    </button>
                </form>

                {/* Search Results */}
                {query !== '' && (
                    <div className="mt-8 space-y-4">
                        <h2 className="text-sm font-semibold text-zinc-300">
                            Hasil Pencarian untuk “<span className="text-amber-400">{query}</span>” ({results.length})
                        </h2>

                        {results.length === 0 ? (
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
                                Jadwal tidak ditemukan. Pastikan kode booking atau nomor WhatsApp sudah benar.
                            </div>
                        ) : (
                            results.map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-lg sm:p-6"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-sm font-bold text-amber-400">
                                                    {item.booking_code}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => copyCode(item.booking_code)}
                                                    className="inline-flex min-h-7 items-center gap-1 rounded-md border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300 hover:border-amber-500/50 hover:text-amber-300"
                                                >
                                                    <Copy className="size-3" />
                                                    Salin
                                                </button>
                                                <span
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeStyle(item.status)}`}
                                                >
                                                    {item.status_label}
                                                </span>
                                            </div>
                                            <h3 className="mt-2 font-serif text-xl font-bold text-stone-100 sm:text-2xl">
                                                {item.customer_name}
                                            </h3>
                                        </div>

                                        <a
                                            href={item.reschedule_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                                        >
                                            <MessageCircle className="size-4" />
                                            Minta Reschedule via WA
                                        </a>
                                    </div>

                                    <div className="mt-4 grid gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-4 text-sm sm:grid-cols-2">
                                        <div className="flex items-center gap-2.5">
                                            <Calendar className="size-4 shrink-0 text-amber-400" />
                                            <div>
                                                <p className="text-[11px] text-zinc-500">Tanggal & Jam</p>
                                                <p className="font-medium text-stone-100">
                                                    {item.booking_date_formatted} · {item.start_time} - {item.end_time} WIB
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <User className="size-4 shrink-0 text-amber-400" />
                                            <div>
                                                <p className="text-[11px] text-zinc-500">Kapster</p>
                                                <p className="font-medium text-stone-100">
                                                    {item.barber_name}{' '}
                                                    <span className="text-xs text-zinc-400">({item.duration_minutes} mnt)</span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {item.notes && (
                                        <p className="mt-3 text-xs text-zinc-400">
                                            Catatan: <span className="text-stone-200">{item.notes}</span>
                                        </p>
                                    )}

                                    <StatusStepper status={item.status} />
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Daily Live Queue Board */}
                <div className="mt-10 sm:mt-12">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="font-serif text-xl font-bold text-stone-100 sm:text-2xl">
                                Papan Antrean Hari Ini
                            </h2>
                            <p className="text-xs text-zinc-400">
                                {todayLabel} · Nama klien disamarkan demi privasi.
                            </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                            <span className="size-2 rounded-full bg-emerald-400" />
                            {todaySchedule.length} Jadwal Aktif
                        </span>
                    </div>

                    {/* Mobile Cards */}
                    <div className="mt-4 space-y-2.5 md:hidden">
                        {todaySchedule.length === 0 ? (
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-500">
                                Belum ada antrean terjadwal hari ini.
                            </div>
                        ) : (
                            todaySchedule.map((row) => (
                                <div
                                    key={row.id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-400">
                                            <Clock className="size-3.5 shrink-0" />
                                            {row.start_time} - {row.end_time} WIB
                                        </div>
                                        <p className="mt-1 truncate text-sm font-semibold text-stone-100">
                                            {row.masked_name}
                                        </p>
                                        <p className="text-xs text-zinc-400">Kapster: {row.barber_name}</p>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusBadgeStyle(row.status)}`}
                                    >
                                        {row.status_label}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Desktop Table */}
                    <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/50 md:block">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-zinc-800 bg-zinc-900 text-xs uppercase text-zinc-400">
                                <tr>
                                    <th className="px-4 py-3">Jam</th>
                                    <th className="px-4 py-3">Klien</th>
                                    <th className="px-4 py-3">Kapster</th>
                                    <th className="px-4 py-3 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/80">
                                {todaySchedule.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-10 text-center text-sm text-zinc-500">
                                            Belum ada antrean terjadwal hari ini.
                                        </td>
                                    </tr>
                                ) : (
                                    todaySchedule.map((row) => (
                                        <tr key={row.id} className="hover:bg-zinc-900/60">
                                            <td className="px-4 py-3.5 font-mono text-xs font-semibold text-amber-400">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Clock className="size-3.5" />
                                                    {row.start_time} - {row.end_time}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 font-medium text-stone-100">
                                                {row.masked_name}
                                            </td>
                                            <td className="px-4 py-3.5 text-stone-200">{row.barber_name}</td>
                                            <td className="px-4 py-3.5 text-right">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeStyle(row.status)}`}
                                                >
                                                    {row.status_label}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
