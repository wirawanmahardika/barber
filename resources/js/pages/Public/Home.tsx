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
import type {
    BarberItem,
    GalleryItem,
    SharedProps,
    TestimonialItem,
} from '@/types/barber';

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
    const { barber, landing } = usePage<SharedProps>().props;
    const hero = landing.hero;
    const sections = landing.appearance.sections;
    const sectionCopy = landing.section_copy;

    const [orderOpen, setOrderOpen] = useState(false);
    const [selectedBarberId, setSelectedBarberId] = useState<number | null>(
        null,
    );

    const openOrderWithBarber = (barberId?: number) => {
        setSelectedBarberId(barberId ?? null);
        setOrderOpen(true);
    };

    const isBannerLayout = hero.layout === 'banner';

    const bookingFlowCard = (
        <div className="rounded-3xl border border-(--lp-border) bg-(--lp-surface) p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-(--lp-border) pb-4">
                <div>
                    <p className="text-xs tracking-widest text-(--lp-accent-text) uppercase">
                        Alur Kunjungan
                    </p>
                    <h2 className="mt-1 font-serif text-lg font-bold text-(--lp-text) sm:text-xl">
                        Booking Mudah Tanpa Antre Lama
                    </h2>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-(--lp-accent-border) bg-(--lp-accent-soft) text-(--lp-accent-text)">
                    <Scissors className="size-5" />
                </span>
            </div>

            <ol className="mt-5 space-y-4 text-sm">
                <li className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--lp-accent-soft) text-xs font-bold text-(--lp-accent-text)">
                        1
                    </span>
                    <div>
                        <p className="font-semibold text-(--lp-text)">
                            Pilih Kapster & Jam
                        </p>
                        <p className="text-xs text-(--lp-text-muted)">
                            Kirim pesan lewat tombol Order WA — cukup tentukan
                            hari, jam, dan kapster pilihan Anda.
                        </p>
                    </div>
                </li>
                <li className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--lp-accent-soft) text-xs font-bold text-(--lp-accent-text)">
                        2
                    </span>
                    <div>
                        <p className="font-semibold text-(--lp-text)">
                            Admin Kunci Slot & Kirim Kode
                        </p>
                        <p className="text-xs text-(--lp-text-muted)">
                            Admin menjadwalkan slot anti-bentrok dan mengirimkan
                            kode booking unik (BRB-...).
                        </p>
                    </div>
                </li>
                <li className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--lp-accent-soft) text-xs font-bold text-(--lp-accent-text)">
                        3
                    </span>
                    <div>
                        <p className="font-semibold text-(--lp-text)">
                            Datang & Pilih Model di Tempat
                        </p>
                        <p className="text-xs text-(--lp-text-muted)">
                            Pantau giliran di halaman Cek Jadwal, lalu
                            konsultasikan potongan langsung dengan kapster.
                        </p>
                    </div>
                </li>
            </ol>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-(--lp-border) bg-(--lp-surface-elevated) px-4 py-3 text-xs text-(--lp-text-muted)">
                <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-(--lp-accent-text)" />
                    {barber.open_time} – {barber.close_time} WIB
                </span>
                {barber.maps_url && (
                    <a
                        href={barber.maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-(--lp-accent-text) hover:underline"
                    >
                        <MapPin className="size-3.5" />
                        Lihat Lokasi
                    </a>
                )}
            </div>
        </div>
    );

    return (
        <PublicLayout onOpenQuickOrder={() => openOrderWithBarber()}>
            <Head title={`${barber.full_name} — ${barber.tagline}`} />

            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-(--lp-border)">
                {barber.hero_image_url ? (
                    <>
                        <img
                            src={barber.hero_image_url}
                            alt={barber.full_name}
                            className="pointer-events-none absolute inset-0 size-full object-cover opacity-20"
                        />
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(135deg, var(--lp-hero-glow) 0%, var(--lp-bg) 82%)',
                            }}
                        />
                    </>
                ) : (
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(135deg, var(--lp-hero-glow) 0%, transparent 55%)',
                        }}
                    />
                )}

                <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                    {isBannerLayout ? (
                        <div className="mx-auto max-w-4xl text-center">
                            {hero.badge_text && (
                                <span className="inline-flex items-center gap-2 rounded-full border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3.5 py-1 text-xs font-semibold text-(--lp-accent-text)">
                                    <Sparkles className="size-3.5 shrink-0" />
                                    {hero.badge_text}
                                </span>
                            )}

                            <h1 className="mt-4 font-serif text-3xl leading-tight font-bold text-(--lp-text) sm:text-5xl lg:text-6xl">
                                {barber.tagline}
                            </h1>

                            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-(--lp-text-muted) sm:text-base">
                                {barber.description}
                            </p>

                            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                                <button
                                    type="button"
                                    onClick={() => openOrderWithBarber()}
                                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-(--lp-accent) px-6 py-3 text-sm font-bold text-(--lp-accent-fg) shadow-lg transition hover:bg-(--lp-accent-hover) sm:w-auto"
                                >
                                    <MessageCircle className="size-4" />
                                    {hero.primary_cta_text}
                                </button>

                                <Link
                                    href="/cek-jadwal"
                                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-surface) px-5 py-3 text-sm font-semibold text-(--lp-text) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text) sm:w-auto"
                                >
                                    <CalendarCheck2 className="size-4 text-(--lp-accent-text)" />
                                    {hero.secondary_cta_text}
                                </Link>
                            </div>

                            {(barber.address || barber.maps_url) && (
                                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-(--lp-text-muted)">
                                    {barber.address && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <MapPin className="size-3.5 shrink-0 text-(--lp-accent-text)" />
                                            <span>{barber.address}</span>
                                        </span>
                                    )}
                                    {barber.maps_url && (
                                        <a
                                            href={barber.maps_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-semibold text-(--lp-accent-text) hover:underline"
                                        >
                                            Buka Google Maps
                                        </a>
                                    )}
                                </div>
                            )}

                            {sections.show_stats && (
                                <div className="mx-auto mt-8 grid max-w-lg grid-cols-3 gap-3 border-t border-(--lp-border) pt-6 sm:gap-4">
                                    <div>
                                        <p className="font-serif text-xl font-bold text-(--lp-accent-text) sm:text-2xl">
                                            {hero.rating_value}
                                        </p>
                                        <p className="text-[11px] text-(--lp-text-muted) sm:text-xs">
                                            {hero.rating_label}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-serif text-xl font-bold text-(--lp-text) sm:text-2xl">
                                            {barbers.length}
                                        </p>
                                        <p className="text-[11px] text-(--lp-text-muted) sm:text-xs">
                                            Kapster Aktif
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-serif text-xl font-bold text-(--lp-text) sm:text-2xl">
                                            {todayQueueCount}
                                        </p>
                                        <p className="text-[11px] text-(--lp-text-muted) sm:text-xs">
                                            Jadwal Hari Ini
                                        </p>
                                    </div>
                                </div>
                            )}

                            {sections.show_booking_flow && (
                                <div className="mx-auto mt-10 max-w-3xl text-left">
                                    {bookingFlowCard}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                            <div
                                className={
                                    sections.show_booking_flow
                                        ? 'lg:col-span-7'
                                        : 'lg:col-span-9'
                                }
                            >
                                {hero.badge_text && (
                                    <span className="inline-flex items-center gap-2 rounded-full border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3.5 py-1 text-xs font-semibold text-(--lp-accent-text)">
                                        <Sparkles className="size-3.5 shrink-0" />
                                        {hero.badge_text}
                                    </span>
                                )}

                                <h1 className="mt-4 font-serif text-3xl leading-tight font-bold text-(--lp-text) sm:text-5xl lg:text-6xl">
                                    {barber.tagline}
                                </h1>

                                <p className="mt-4 max-w-xl text-sm leading-relaxed text-(--lp-text-muted) sm:text-base">
                                    {barber.description}
                                </p>

                                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                                    <button
                                        type="button"
                                        onClick={() => openOrderWithBarber()}
                                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-(--lp-accent) px-6 py-3 text-sm font-bold text-(--lp-accent-fg) shadow-lg transition hover:bg-(--lp-accent-hover) sm:w-auto"
                                    >
                                        <MessageCircle className="size-4" />
                                        {hero.primary_cta_text}
                                    </button>

                                    <Link
                                        href="/cek-jadwal"
                                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-surface) px-5 py-3 text-sm font-semibold text-(--lp-text) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text) sm:w-auto"
                                    >
                                        <CalendarCheck2 className="size-4 text-(--lp-accent-text)" />
                                        {hero.secondary_cta_text}
                                    </Link>
                                </div>

                                {(barber.address || barber.maps_url) && (
                                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-(--lp-text-muted)">
                                        {barber.address && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <MapPin className="size-3.5 shrink-0 text-(--lp-accent-text)" />
                                                <span>{barber.address}</span>
                                            </span>
                                        )}
                                        {barber.maps_url && (
                                            <a
                                                href={barber.maps_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 font-semibold text-(--lp-accent-text) hover:underline"
                                            >
                                                Buka Google Maps
                                            </a>
                                        )}
                                    </div>
                                )}

                                {sections.show_stats && (
                                    <div className="mt-8 grid max-w-lg grid-cols-3 gap-3 border-t border-(--lp-border) pt-6 sm:gap-4">
                                        <div>
                                            <p className="font-serif text-xl font-bold text-(--lp-accent-text) sm:text-2xl">
                                                {hero.rating_value}
                                            </p>
                                            <p className="text-[11px] text-(--lp-text-muted) sm:text-xs">
                                                {hero.rating_label}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-serif text-xl font-bold text-(--lp-text) sm:text-2xl">
                                                {barbers.length}
                                            </p>
                                            <p className="text-[11px] text-(--lp-text-muted) sm:text-xs">
                                                Kapster Aktif
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-serif text-xl font-bold text-(--lp-text) sm:text-2xl">
                                                {todayQueueCount}
                                            </p>
                                            <p className="text-[11px] text-(--lp-text-muted) sm:text-xs">
                                                Jadwal Hari Ini
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {sections.show_booking_flow && (
                                <div className="lg:col-span-5">
                                    {bookingFlowCard}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Barbers Section */}
            {sections.show_barbers && (
                <section
                    id="kapster"
                    className="border-b border-(--lp-border) bg-(--lp-surface-muted) py-14 sm:py-16"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                            <div>
                                {sectionCopy.barbers_eyebrow && (
                                    <p className="text-xs font-semibold tracking-[0.2em] text-(--lp-accent-text) uppercase">
                                        {sectionCopy.barbers_eyebrow}
                                    </p>
                                )}
                                <h2 className="mt-2 font-serif text-2xl font-bold text-(--lp-text) sm:text-3xl">
                                    {sectionCopy.barbers_title}
                                </h2>
                            </div>
                            {sectionCopy.barbers_subtitle && (
                                <p className="max-w-md text-xs text-(--lp-text-muted) sm:text-sm">
                                    {sectionCopy.barbers_subtitle}
                                </p>
                            )}
                        </div>

                        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {barbers.map((item) => (
                                <div
                                    key={item.id}
                                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-(--lp-border) bg-(--lp-surface) transition hover:border-(--lp-accent-border)"
                                >
                                    <div>
                                        {item.photo_url && (
                                            <div className="overflow-hidden border-b border-(--lp-border)">
                                                <img
                                                    src={item.photo_url}
                                                    alt={item.name}
                                                    className="aspect-4/3 w-full object-cover transition duration-300 group-hover:scale-105"
                                                />
                                            </div>
                                        )}
                                        <div className="p-5 sm:p-6">
                                            <div className="flex items-center gap-4">
                                                {!item.photo_url && (
                                                    <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-(--lp-accent-border) bg-(--lp-accent-soft) font-serif text-xl font-bold text-(--lp-accent-text)">
                                                        {item.name.slice(0, 1)}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <h3 className="truncate font-serif text-lg font-bold text-(--lp-text)">
                                                        {item.name}
                                                    </h3>
                                                    <p className="text-xs font-medium text-(--lp-accent-text)">
                                                        {item.role}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-4 space-y-1.5 border-t border-(--lp-border) pt-4 text-xs text-(--lp-text-muted)">
                                                <p>
                                                    <span className="text-(--lp-text-subtle)">
                                                        Spesialisasi:
                                                    </span>{' '}
                                                    <span className="text-(--lp-text)">
                                                        {item.specialty ||
                                                            'Classic & Modern Cut'}
                                                    </span>
                                                </p>
                                                <p>
                                                    <span className="text-(--lp-text-subtle)">
                                                        Pengalaman:
                                                    </span>{' '}
                                                    <span className="text-(--lp-text)">
                                                        {item.experience}
                                                    </span>
                                                </p>
                                                <p>
                                                    <span className="text-(--lp-text-subtle)">
                                                        Hari Kerja:
                                                    </span>{' '}
                                                    <span className="text-(--lp-text)">
                                                        {item.work_days}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 px-5 pb-5 sm:px-6 sm:pb-6">
                                        <Link
                                            href={`/cek-jadwal?barber_id=${item.id}#ketersediaan`}
                                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) px-3 py-2 text-xs font-semibold text-(--lp-text) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text)"
                                        >
                                            <Clock className="size-3.5 text-(--lp-accent-text)" />
                                            Cek Slot
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openOrderWithBarber(item.id)
                                            }
                                            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3 py-2 text-xs font-semibold text-(--lp-accent-text) transition hover:bg-(--lp-accent) hover:text-(--lp-accent-fg)"
                                        >
                                            <MessageCircle className="size-3.5" />
                                            Booking
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Gallery & Testimonials */}
            {(sections.show_gallery || sections.show_testimonials) && (
                <section
                    id="galeri"
                    className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
                >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            {sectionCopy.gallery_eyebrow && (
                                <p className="text-xs font-semibold tracking-[0.2em] text-(--lp-accent-text) uppercase">
                                    {sectionCopy.gallery_eyebrow}
                                </p>
                            )}
                            <h2 className="mt-2 font-serif text-2xl font-bold text-(--lp-text) sm:text-3xl">
                                {sectionCopy.gallery_title}
                            </h2>
                        </div>
                        {sectionCopy.gallery_subtitle && (
                            <p className="max-w-md text-xs text-(--lp-text-muted) sm:text-sm">
                                {sectionCopy.gallery_subtitle}
                            </p>
                        )}
                    </div>

                    {sections.show_gallery && gallery.length > 0 && (
                        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                            {gallery.map((g) => (
                                <div
                                    key={g.id}
                                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-(--lp-border) bg-(--lp-surface)"
                                >
                                    <div>
                                        {g.image_url && (
                                            <div className="overflow-hidden border-b border-(--lp-border)">
                                                <img
                                                    src={g.image_url}
                                                    alt={g.title}
                                                    className="aspect-4/3 w-full object-cover transition duration-300 group-hover:scale-105"
                                                />
                                            </div>
                                        )}
                                        <div className="p-5">
                                            <div className="flex items-center justify-between text-[11px] text-(--lp-accent-text)">
                                                <span className="font-semibold tracking-wider uppercase">
                                                    {g.category}
                                                </span>
                                                <span className="text-(--lp-text-subtle)">
                                                    {g.duration}
                                                </span>
                                            </div>
                                            <h3 className="mt-3 font-serif text-lg font-bold text-(--lp-text)">
                                                {g.title}
                                            </h3>
                                            <p className="mt-2 text-xs leading-relaxed text-(--lp-text-muted)">
                                                {g.caption}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {sections.show_testimonials && testimonials.length > 0 && (
                        <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
                            {testimonials.map((t) => (
                                <div
                                    key={t.id}
                                    className="rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-5 sm:p-6"
                                >
                                    <div className="flex items-center gap-1 text-(--lp-accent-text)">
                                        {Array.from({ length: t.rating }).map(
                                            (_, idx) => (
                                                <Star
                                                    key={idx}
                                                    className="size-3.5 fill-current"
                                                />
                                            ),
                                        )}
                                    </div>
                                    <p className="mt-3 text-sm leading-relaxed text-(--lp-text-muted)">
                                        “{t.quote}”
                                    </p>
                                    <div className="mt-4 border-t border-(--lp-border) pt-3">
                                        <p className="text-sm font-semibold text-(--lp-text)">
                                            {t.name}
                                        </p>
                                        <p className="text-xs text-(--lp-text-subtle)">
                                            {t.role}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Cek Jadwal CTA */}
            {sections.show_schedule_cta && (
                <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-(--lp-accent-border) bg-(--lp-surface) p-6 sm:flex-row sm:items-center sm:p-8">
                        <div>
                            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-(--lp-accent-text) uppercase">
                                <ShieldCheck className="size-4" />
                                Sudah Punya Kode Booking?
                            </p>
                            <h3 className="mt-2 font-serif text-xl font-bold text-(--lp-text) sm:text-2xl">
                                Cek Jadwal & Antrean Hari Ini Secara Langsung
                            </h3>
                            <p className="mt-1 text-xs text-(--lp-text-muted) sm:text-sm">
                                Masukkan kode booking atau nomor WhatsApp Anda
                                untuk melihat status cukur terbaru.
                            </p>
                        </div>
                        <Link
                            href="/cek-jadwal"
                            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-(--lp-accent) px-5 py-3 text-sm font-bold text-(--lp-accent-fg) transition hover:bg-(--lp-accent-hover) sm:w-auto"
                        >
                            Buka Halaman Cek Jadwal
                        </Link>
                    </div>
                </section>
            )}

            <QuickOrderModal
                open={orderOpen}
                onOpenChange={setOrderOpen}
                barbers={barbers}
                initialBarberId={selectedBarberId}
            />
        </PublicLayout>
    );
}
