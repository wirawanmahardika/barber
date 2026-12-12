import { Head, Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck2,
    Clock,
    MapPin,
    MessageCircle,
    Scissors,
    ShieldCheck,
    Sparkles,
    Star,
} from 'lucide-react';
import { useState } from 'react';
import { PublicLayout } from '@/components/barber/PublicLayout';
import { QuickOrderModal } from '@/components/barber/QuickOrderModal';
import type { BarberItem, SharedProps } from '@/types/barber';

interface GalleryItem {
    title: string;
    category: string;
    duration: string;
    caption: string;
}

interface TestimonialItem {
    name: string;
    role: string;
    quote: string;
    rating: number;
}

interface HomeProps {
    barbers: BarberItem[];
    gallery: GalleryItem[];
    testimonials: TestimonialItem[];
    todayQueueCount: number;
}

export default function Home({
    barbers,
    gallery,
    testimonials,
    todayQueueCount,
}: HomeProps) {
    const { barber } = usePage<SharedProps>().props;

    const [orderOpen, setOrderOpen] = useState(false);
    const [selectedBarberId, setSelectedBarberId] = useState<number | null>(null);

    const openOrderWithBarber = (barberId?: number) => {
        setSelectedBarberId(barberId ?? null);
        setOrderOpen(true);
    };

    return (
        <PublicLayout onOpenQuickOrder={() => openOrderWithBarber()}>
            <Head title={`${barber.full_name} — ${barber.tagline}`} />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-zinc-800/80">
                <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-amber-500/12 via-zinc-950 to-zinc-950" />
                <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-7">
                            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                                <Sparkles className="size-3.5 shrink-0" />
                                Jadwal Teratur · Konsultasi Gaya di Tempat
                            </span>

                            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-stone-100 sm:text-5xl lg:text-6xl">
                                {barber.tagline}
                            </h1>

                            <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                                {barber.description}
                            </p>

                            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                                <button
                                    type="button"
                                    onClick={() => openOrderWithBarber()}
                                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/15 transition hover:bg-amber-400 sm:w-auto"
                                >
                                    <MessageCircle className="size-4" />
                                    Pesan Jadwal via WhatsApp
                                </button>

                                <Link
                                    href="/cek-jadwal"
                                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-5 py-3 text-sm font-semibold text-stone-100 transition hover:border-amber-500/50 hover:text-amber-300 sm:w-auto"
                                >
                                    <CalendarCheck2 className="size-4 text-amber-400" />
                                    Cek Jadwal Cukur Saya
                                </Link>
                            </div>

                            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3 border-t border-zinc-800/80 pt-6 sm:gap-4">
                                <div>
                                    <p className="font-serif text-xl font-bold text-amber-400 sm:text-2xl">4.9/5</p>
                                    <p className="text-[11px] text-zinc-400 sm:text-xs">Rating Klien</p>
                                </div>
                                <div>
                                    <p className="font-serif text-xl font-bold text-stone-100 sm:text-2xl">{barbers.length}</p>
                                    <p className="text-[11px] text-zinc-400 sm:text-xs">Kapster Aktif</p>
                                </div>
                                <div>
                                    <p className="font-serif text-xl font-bold text-stone-100 sm:text-2xl">{todayQueueCount}</p>
                                    <p className="text-[11px] text-zinc-400 sm:text-xs">Jadwal Hari Ini</p>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/75 p-5 shadow-2xl sm:p-6">
                                <div className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                                    <div>
                                        <p className="text-xs uppercase tracking-widest text-amber-400">Alur Kunjungan</p>
                                        <h2 className="mt-1 font-serif text-lg font-bold text-stone-100 sm:text-xl">
                                            Booking Mudah Tanpa Antre Lama
                                        </h2>
                                    </div>
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                                        <Scissors className="size-5" />
                                    </span>
                                </div>

                                <ol className="mt-5 space-y-4 text-sm">
                                    <li className="flex gap-3">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-400">
                                            1
                                        </span>
                                        <div>
                                            <p className="font-semibold text-stone-100">Pilih Kapster & Jam</p>
                                            <p className="text-xs text-zinc-400">
                                                Kirim pesan lewat tombol Order WA — cukup tentukan hari, jam, dan kapster pilihan Anda.
                                            </p>
                                        </div>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-400">
                                            2
                                        </span>
                                        <div>
                                            <p className="font-semibold text-stone-100">
                                                Admin Kunci Slot & Kirim Kode
                                            </p>
                                            <p className="text-xs text-zinc-400">
                                                Admin menjadwalkan slot anti-bentrok dan mengirimkan kode booking unik (BRB-...).
                                            </p>
                                        </div>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-400">
                                            3
                                        </span>
                                        <div>
                                            <p className="font-semibold text-stone-100">
                                                Datang & Pilih Model di Tempat
                                            </p>
                                            <p className="text-xs text-zinc-400">
                                                Pantau giliran di halaman Cek Jadwal, lalu konsultasikan potongan langsung dengan kapster.
                                            </p>
                                        </div>
                                    </li>
                                </ol>

                                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-xs text-zinc-400">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock className="size-3.5 text-amber-400" />
                                        {barber.open_time} – {barber.close_time} WIB
                                    </span>
                                    <a
                                        href={barber.maps_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-medium text-amber-400 hover:underline"
                                    >
                                        <MapPin className="size-3.5" />
                                        Lihat Lokasi
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Barbers Section */}
            <section id="kapster" className="border-b border-zinc-800/80 bg-zinc-900/30 py-14 sm:py-16">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                                Master Craftsmen
                            </p>
                            <h2 className="mt-2 font-serif text-2xl font-bold text-stone-100 sm:text-3xl">
                                Pilih Kapster Favorit Anda
                            </h2>
                        </div>
                        <p className="max-w-md text-xs text-zinc-400 sm:text-sm">
                            Klik kapster di bawah untuk langsung memesan jadwal dengannya via WhatsApp.
                        </p>
                    </div>

                    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {barbers.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-amber-500/35 sm:p-6"
                            >
                                <div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 font-serif text-xl font-bold text-amber-400">
                                            {item.name.slice(0, 1)}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="truncate font-serif text-lg font-bold text-stone-100">
                                                {item.name}
                                            </h3>
                                            <p className="text-xs font-medium text-amber-400">{item.role}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 space-y-1.5 border-t border-zinc-800 pt-4 text-xs text-zinc-400">
                                        <p>
                                            <span className="text-zinc-500">Spesialisasi:</span>{' '}
                                            <span className="text-stone-200">{item.specialty || 'Classic & Modern Cut'}</span>
                                        </p>
                                        <p>
                                            <span className="text-zinc-500">Pengalaman:</span>{' '}
                                            <span className="text-stone-200">{item.experience}</span>
                                        </p>
                                        <p>
                                            <span className="text-zinc-500">Hari Kerja:</span>{' '}
                                            <span className="text-stone-200">{item.work_days}</span>
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => openOrderWithBarber(item.id)}
                                    className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-zinc-950"
                                >
                                    <MessageCircle className="size-3.5" />
                                    Booking dengan {item.name.split(' ')[0]}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gallery & Testimonials */}
            <section id="galeri" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
                    Signature Styles
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-stone-100 sm:text-3xl">
                    Inspirasi Gaya & Testimoni
                </h2>

                <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {gallery.map((g) => (
                        <div
                            key={g.title}
                            className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-linear-to-b from-zinc-900 to-zinc-950 p-5"
                        >
                            <div>
                                <div className="flex items-center justify-between text-[11px] text-amber-400">
                                    <span className="font-semibold uppercase tracking-wider">{g.category}</span>
                                    <span className="text-zinc-500">{g.duration}</span>
                                </div>
                                <h3 className="mt-3 font-serif text-lg font-bold text-stone-100">{g.title}</h3>
                                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{g.caption}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-10 grid gap-4 md:grid-cols-3">
                    {testimonials.map((t) => (
                        <div
                            key={t.name}
                            className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-6"
                        >
                            <div className="flex items-center gap-1 text-amber-400">
                                {Array.from({ length: t.rating }).map((_, idx) => (
                                    <Star key={idx} className="size-3.5 fill-amber-400" />
                                ))}
                            </div>
                            <p className="mt-3 text-sm leading-relaxed text-zinc-300">“{t.quote}”</p>
                            <div className="mt-4 border-t border-zinc-800 pt-3">
                                <p className="text-sm font-semibold text-stone-100">{t.name}</p>
                                <p className="text-xs text-zinc-500">{t.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Cek Jadwal CTA */}
            <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
                <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-amber-500/30 bg-linear-to-r from-amber-500/10 via-zinc-900 to-zinc-900 p-6 sm:flex-row sm:items-center sm:p-8">
                    <div>
                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400">
                            <ShieldCheck className="size-4" />
                            Sudah Punya Kode Booking?
                        </p>
                        <h3 className="mt-2 font-serif text-xl font-bold text-stone-100 sm:text-2xl">
                            Cek Jadwal & Antrean Hari Ini Secara Langsung
                        </h3>
                        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                            Masukkan kode booking atau nomor WhatsApp Anda untuk melihat status cukur terbaru.
                        </p>
                    </div>
                    <Link
                        href="/cek-jadwal"
                        className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 sm:w-auto"
                    >
                        Buka Halaman Cek Jadwal
                    </Link>
                </div>
            </section>

            <QuickOrderModal
                open={orderOpen}
                onOpenChange={setOrderOpen}
                barbers={barbers}
                initialBarberId={selectedBarberId}
            />
        </PublicLayout>
    );
}
