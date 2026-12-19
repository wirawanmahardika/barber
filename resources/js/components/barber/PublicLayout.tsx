import { Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck2,
    ChevronRight,
    Clock,
    Home,
    Images,
    MapPin,
    Menu,
    MessageCircle,
    Moon,
    Scissors,
    ShieldCheck,
    Sun,
    Users,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { FlashToaster } from '@/components/barber/FlashToaster';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { usePublicTheme } from '@/hooks/use-barber-theme';
import { useFavicon } from '@/hooks/use-favicon';
import type { SharedProps } from '@/types/barber';

interface PublicLayoutProps {
    children: ReactNode;
    onOpenQuickOrder?: () => void;
}

export function PublicLayout({
    children,
    onOpenQuickOrder,
}: PublicLayoutProps) {
    const { barber, landing } = usePage<SharedProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    const defaultTheme = landing?.appearance?.theme ?? 'dark';
    const { theme, toggleTheme } = usePublicTheme(defaultTheme);
    useFavicon(barber.logo_url);
    const sections = landing?.appearance?.sections;
    const showBarbers = sections?.show_barbers ?? true;
    const showGallery =
        (sections?.show_gallery ?? true) ||
        (sections?.show_testimonials ?? true);

    return (
        <div
            className="landing-theme flex min-h-screen flex-col bg-(--lp-bg) text-(--lp-text)"
            data-theme={theme}
        >
            <FlashToaster />

            <header className="sticky top-0 z-40 border-b border-(--lp-border) bg-(--lp-header) backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 sm:gap-3"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) text-(--lp-accent-text) sm:size-10">
                            {barber.logo_url ? (
                                <img
                                    src={barber.logo_url}
                                    alt={barber.name}
                                    className="size-full object-cover"
                                />
                            ) : (
                                <Scissors className="size-4 sm:size-5" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-serif text-base font-bold tracking-wider text-(--lp-text) sm:text-lg">
                                {barber.name}
                            </p>
                            <p className="text-[10px] tracking-[0.2em] text-(--lp-text-muted) uppercase sm:text-[11px]">
                                Booking Jadwal
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm font-medium text-(--lp-text-muted) md:flex">
                        {showBarbers && (
                            <a
                                href="/#kapster"
                                className="transition hover:text-(--lp-accent-text)"
                            >
                                Kapster
                            </a>
                        )}
                        {showGallery && (
                            <a
                                href="/#galeri"
                                className="transition hover:text-(--lp-accent-text)"
                            >
                                Galeri
                            </a>
                        )}
                        <Link
                            href="/cek-jadwal"
                            className="transition hover:text-(--lp-accent-text)"
                        >
                            Cek Jadwal
                        </Link>
                        <Link
                            href="/kapster"
                            className="text-(--lp-text-subtle) transition hover:text-(--lp-text)"
                        >
                            Panel Kapster
                        </Link>
                        <Link
                            href="/admin"
                            className="text-(--lp-text-subtle) transition hover:text-(--lp-text)"
                        >
                            Admin
                        </Link>
                    </nav>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={
                                theme === 'dark'
                                    ? 'Ganti ke Light Mode'
                                    : 'Ganti ke Dark Mode'
                            }
                            title={
                                theme === 'dark'
                                    ? 'Ganti ke Light Mode'
                                    : 'Ganti ke Dark Mode'
                            }
                            className="inline-flex size-10 items-center justify-center rounded-xl border border-(--lp-border) bg-(--lp-surface) text-(--lp-text-muted) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text)"
                        >
                            {theme === 'dark' ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </button>

                        <Link
                            href="/cek-jadwal"
                            className="hidden min-h-10 items-center gap-1.5 rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3.5 py-2 text-xs font-semibold text-(--lp-accent-text) transition hover:bg-(--lp-accent) hover:text-(--lp-accent-fg) sm:inline-flex"
                        >
                            <CalendarCheck2 className="size-4" />
                            Cek Jadwal
                        </Link>

                        {onOpenQuickOrder ? (
                            <button
                                type="button"
                                onClick={onOpenQuickOrder}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-(--lp-accent) px-3.5 py-2 text-xs font-bold text-(--lp-accent-fg) transition hover:bg-(--lp-accent-hover) sm:text-sm"
                            >
                                <MessageCircle className="size-4" />
                                <span>Order WA</span>
                            </button>
                        ) : (
                            <Link
                                href="/"
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-(--lp-accent) px-3.5 py-2 text-xs font-bold text-(--lp-accent-fg) transition hover:bg-(--lp-accent-hover) sm:text-sm"
                            >
                                <MessageCircle className="size-4" />
                                <span>Order WA</span>
                            </Link>
                        )}

                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Buka menu navigasi"
                                    className="inline-flex size-10 items-center justify-center rounded-xl border border-(--lp-border) bg-(--lp-surface) text-(--lp-text-muted) md:hidden"
                                >
                                    <Menu className="size-5" />
                                </button>
                            </SheetTrigger>
                            <SheetContent
                                side="right"
                                className="landing-theme flex w-[86vw] max-w-85 flex-col gap-0 border-(--lp-border) bg-(--lp-bg) p-0 text-(--lp-text) shadow-2xl"
                                data-theme={theme}
                            >
                                {/* Drawer Brand Header */}
                                <SheetHeader className="border-b border-(--lp-border) bg-(--lp-surface-muted) px-5 pt-5 pr-14 pb-4">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) text-(--lp-accent-text)">
                                            {barber.logo_url ? (
                                                <img
                                                    src={barber.logo_url}
                                                    alt={barber.name}
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <Scissors className="size-5" />
                                            )}
                                        </span>
                                        <div className="min-w-0 text-left">
                                            <SheetTitle className="truncate font-serif text-lg font-bold tracking-wide text-(--lp-text)">
                                                {barber.name}
                                            </SheetTitle>
                                            <SheetDescription className="truncate text-[11px] text-(--lp-text-muted)">
                                                Buka {barber.open_time} –{' '}
                                                {barber.close_time} WIB
                                            </SheetDescription>
                                        </div>
                                    </div>
                                </SheetHeader>

                                {/* Scrollable Drawer Body */}
                                <div className="flex grow flex-col gap-5 overflow-y-auto px-5 py-5">
                                    {/* Quick Action CTA */}
                                    {onOpenQuickOrder ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMobileOpen(false);
                                                onOpenQuickOrder();
                                            }}
                                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-(--lp-accent) px-4 py-3 text-sm font-bold text-(--lp-accent-fg) shadow-sm transition hover:bg-(--lp-accent-hover)"
                                        >
                                            <MessageCircle className="size-4" />
                                            <span>Booking via WhatsApp</span>
                                        </button>
                                    ) : (
                                        <Link
                                            href="/"
                                            onClick={() => setMobileOpen(false)}
                                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-(--lp-accent) px-4 py-3 text-sm font-bold text-(--lp-accent-fg) shadow-sm transition hover:bg-(--lp-accent-hover)"
                                        >
                                            <MessageCircle className="size-4" />
                                            <span>Booking via WhatsApp</span>
                                        </Link>
                                    )}

                                    {/* Main Navigation Section */}
                                    <div className="space-y-2">
                                        <p className="px-1 text-[11px] font-semibold tracking-[0.16em] text-(--lp-text-subtle) uppercase">
                                            Menu Utama
                                        </p>
                                        <div className="flex flex-col gap-1.5">
                                            <Link
                                                href="/"
                                                onClick={() =>
                                                    setMobileOpen(false)
                                                }
                                                className="group flex min-h-12 items-center justify-between rounded-2xl border border-(--lp-border) bg-(--lp-surface) px-3.5 py-2.5 text-sm font-medium text-(--lp-text) transition hover:border-(--lp-accent-border)"
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span className="flex size-8 items-center justify-center rounded-xl bg-(--lp-surface-muted) text-(--lp-text-muted) transition group-hover:text-(--lp-accent-text)">
                                                        <Home className="size-4" />
                                                    </span>
                                                    <span>Beranda</span>
                                                </span>
                                                <ChevronRight className="size-4 text-(--lp-text-subtle) transition group-hover:translate-x-0.5 group-hover:text-(--lp-accent-text)" />
                                            </Link>

                                            {showBarbers && (
                                                <a
                                                    href="/#kapster"
                                                    onClick={() =>
                                                        setMobileOpen(false)
                                                    }
                                                    className="group flex min-h-12 items-center justify-between rounded-2xl border border-(--lp-border) bg-(--lp-surface) px-3.5 py-2.5 text-sm font-medium text-(--lp-text) transition hover:border-(--lp-accent-border)"
                                                >
                                                    <span className="flex items-center gap-3">
                                                        <span className="flex size-8 items-center justify-center rounded-xl bg-(--lp-surface-muted) text-(--lp-text-muted) transition group-hover:text-(--lp-accent-text)">
                                                            <Users className="size-4" />
                                                        </span>
                                                        <span>Tim Kapster</span>
                                                    </span>
                                                    <ChevronRight className="size-4 text-(--lp-text-subtle) transition group-hover:translate-x-0.5 group-hover:text-(--lp-accent-text)" />
                                                </a>
                                            )}

                                            {showGallery && (
                                                <a
                                                    href="/#galeri"
                                                    onClick={() =>
                                                        setMobileOpen(false)
                                                    }
                                                    className="group flex min-h-12 items-center justify-between rounded-2xl border border-(--lp-border) bg-(--lp-surface) px-3.5 py-2.5 text-sm font-medium text-(--lp-text) transition hover:border-(--lp-accent-border)"
                                                >
                                                    <span className="flex items-center gap-3">
                                                        <span className="flex size-8 items-center justify-center rounded-xl bg-(--lp-surface-muted) text-(--lp-text-muted) transition group-hover:text-(--lp-accent-text)">
                                                            <Images className="size-4" />
                                                        </span>
                                                        <span>
                                                            Galeri & Testimoni
                                                        </span>
                                                    </span>
                                                    <ChevronRight className="size-4 text-(--lp-text-subtle) transition group-hover:translate-x-0.5 group-hover:text-(--lp-accent-text)" />
                                                </a>
                                            )}

                                            <Link
                                                href="/cek-jadwal"
                                                onClick={() =>
                                                    setMobileOpen(false)
                                                }
                                                className="group flex min-h-12 items-center justify-between rounded-2xl border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3.5 py-2.5 text-sm font-semibold text-(--lp-accent-text) transition hover:bg-(--lp-accent) hover:text-(--lp-accent-fg)"
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span className="flex size-8 items-center justify-center rounded-xl bg-(--lp-accent)/15">
                                                        <CalendarCheck2 className="size-4" />
                                                    </span>
                                                    <span>Cek Jadwal Saya</span>
                                                </span>
                                                <ChevronRight className="size-4 transition group-hover:translate-x-0.5" />
                                            </Link>
                                        </div>
                                    </div>

                                    {/* Staff Access Section */}
                                    <div className="space-y-2">
                                        <p className="px-1 text-[11px] font-semibold tracking-[0.16em] text-(--lp-text-subtle) uppercase">
                                            Akses Staf
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Link
                                                href="/kapster"
                                                onClick={() =>
                                                    setMobileOpen(false)
                                                }
                                                className="flex flex-col items-start gap-2 rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-3.5 text-xs font-semibold text-(--lp-text) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text)"
                                            >
                                                <span className="flex size-8 items-center justify-center rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) text-(--lp-accent-text)">
                                                    <Scissors className="size-4" />
                                                </span>
                                                <span>Panel Kapster</span>
                                            </Link>
                                            <Link
                                                href="/admin"
                                                onClick={() =>
                                                    setMobileOpen(false)
                                                }
                                                className="flex flex-col items-start gap-2 rounded-2xl border border-(--lp-border) bg-(--lp-surface) p-3.5 text-xs font-semibold text-(--lp-text) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text)"
                                            >
                                                <span className="flex size-8 items-center justify-center rounded-xl bg-(--lp-surface-muted) text-(--lp-text-muted)">
                                                    <ShieldCheck className="size-4" />
                                                </span>
                                                <span>Admin Panel</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                {/* Drawer Footer: Theme Toggle & Location */}
                                <div className="mt-auto space-y-3 border-t border-(--lp-border) bg-(--lp-surface-muted) px-5 py-4">
                                    <button
                                        type="button"
                                        onClick={toggleTheme}
                                        className="flex min-h-11 w-full items-center justify-between rounded-xl border border-(--lp-border) bg-(--lp-surface) px-3.5 text-xs font-semibold text-(--lp-text) transition hover:border-(--lp-accent-border)"
                                    >
                                        <span className="flex items-center gap-2.5">
                                            {theme === 'dark' ? (
                                                <Sun className="size-4 text-(--lp-accent-text)" />
                                            ) : (
                                                <Moon className="size-4 text-(--lp-accent-text)" />
                                            )}
                                            <span>
                                                {theme === 'dark'
                                                    ? 'Mode Gelap'
                                                    : 'Mode Terang'}
                                            </span>
                                        </span>
                                        <span className="rounded-full border border-(--lp-border) bg-(--lp-surface-muted) px-2.5 py-0.5 text-[10px] font-medium text-(--lp-text-muted)">
                                            {theme === 'dark'
                                                ? 'Ganti Terang'
                                                : 'Ganti Gelap'}
                                        </span>
                                    </button>

                                    <div className="space-y-1 text-[11px] text-(--lp-text-muted)">
                                        <p className="flex items-center gap-1.5">
                                            <Clock className="size-3.5 shrink-0 text-(--lp-accent-text)" />
                                            <span>
                                                Setiap hari · {barber.open_time}{' '}
                                                – {barber.close_time} WIB
                                            </span>
                                        </p>
                                        {barber.address &&
                                            (barber.maps_url ? (
                                                <a
                                                    href={barber.maps_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-start gap-1.5 text-(--lp-text-muted) transition hover:text-(--lp-accent-text)"
                                                >
                                                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-(--lp-accent-text)" />
                                                    <span className="line-clamp-2 underline-offset-2 hover:underline">
                                                        {barber.address}
                                                    </span>
                                                </a>
                                            ) : (
                                                <p className="flex items-start gap-1.5">
                                                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-(--lp-accent-text)" />
                                                    <span className="line-clamp-2">
                                                        {barber.address}
                                                    </span>
                                                </p>
                                            ))}
                                    </div>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            <main className="grow">{children}</main>

            <footer className="border-t border-(--lp-border) bg-(--lp-surface-muted) py-10 text-center text-xs text-(--lp-text-subtle)">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <p className="font-serif text-base font-bold text-(--lp-text)">
                        {barber.full_name}
                    </p>
                    <p className="mt-1 text-(--lp-text-muted)">
                        {barber.address} · Buka {barber.open_time} –{' '}
                        {barber.close_time} WIB
                    </p>
                    {barber.maps_url && (
                        <p className="mt-2">
                            <a
                                href={barber.maps_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-(--lp-accent-text) hover:underline"
                            >
                                <MapPin className="size-3.5" />
                                Lihat Lokasi di Google Maps
                            </a>
                        </p>
                    )}
                    <p className="mt-4">
                        &copy; {new Date().getFullYear()} {barber.full_name}.
                        Sistem Jadwal & Antrean Barbershop.
                    </p>
                </div>
            </footer>
        </div>
    );
}
