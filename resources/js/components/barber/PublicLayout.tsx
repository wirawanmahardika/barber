import { Link, usePage } from '@inertiajs/react';
import { CalendarCheck2, Menu, MessageCircle, Moon, Scissors, ShieldCheck, Sun } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { FlashToaster } from '@/components/barber/FlashToaster';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { usePublicTheme } from '@/hooks/use-barber-theme';
import { useFavicon } from '@/hooks/use-favicon';
import type { SharedProps } from '@/types/barber';

interface PublicLayoutProps {
    children: ReactNode;
    onOpenQuickOrder?: () => void;
}

export function PublicLayout({ children, onOpenQuickOrder }: PublicLayoutProps) {
    const { barber, landing } = usePage<SharedProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    const defaultTheme = landing?.appearance?.theme ?? 'dark';
    const { theme, toggleTheme } = usePublicTheme(defaultTheme);
    useFavicon(barber.logo_url);
    const sections = landing?.appearance?.sections;
    const showBarbers = sections?.show_barbers ?? true;
    const showGallery = (sections?.show_gallery ?? true) || (sections?.show_testimonials ?? true);

    return (
        <div
            className="landing-theme flex min-h-screen flex-col bg-(--lp-bg) text-(--lp-text)"
            data-theme={theme}
        >
            <FlashToaster />

            <header className="sticky top-0 z-40 border-b border-(--lp-border) bg-(--lp-header) backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-2.5 sm:gap-3">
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
                            <p className="text-[10px] uppercase tracking-[0.2em] text-(--lp-text-muted) sm:text-[11px]">
                                Booking Jadwal
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm font-medium text-(--lp-text-muted) md:flex">
                        {showBarbers && (
                            <a href="/#kapster" className="transition hover:text-(--lp-accent-text)">
                                Kapster
                            </a>
                        )}
                        {showGallery && (
                            <a href="/#galeri" className="transition hover:text-(--lp-accent-text)">
                                Galeri
                            </a>
                        )}
                        <Link href="/cek-jadwal" className="transition hover:text-(--lp-accent-text)">
                            Cek Jadwal
                        </Link>
                        <Link href="/kapster" className="text-(--lp-text-subtle) transition hover:text-(--lp-text)">
                            Panel Kapster
                        </Link>
                        <Link href="/admin" className="text-(--lp-text-subtle) transition hover:text-(--lp-text)">
                            Admin
                        </Link>
                    </nav>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={theme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                            title={theme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                            className="inline-flex size-10 items-center justify-center rounded-xl border border-(--lp-border) bg-(--lp-surface) text-(--lp-text-muted) transition hover:border-(--lp-accent-border) hover:text-(--lp-accent-text)"
                        >
                            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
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
                                className="landing-theme border-(--lp-border) bg-(--lp-bg) text-(--lp-text)"
                                data-theme={theme}
                            >
                                <SheetHeader>
                                    <SheetTitle className="text-left font-serif text-xl text-(--lp-accent-text)">
                                        {barber.full_name}
                                    </SheetTitle>
                                </SheetHeader>
                                <div className="mt-6 flex flex-col gap-3 text-sm font-medium">
                                    {showBarbers && (
                                        <a
                                            href="/#kapster"
                                            onClick={() => setMobileOpen(false)}
                                            className="flex min-h-12 items-center rounded-xl border border-(--lp-border) bg-(--lp-surface) px-4 text-(--lp-text)"
                                        >
                                            Tim Kapster
                                        </a>
                                    )}
                                    {showGallery && (
                                        <a
                                            href="/#galeri"
                                            onClick={() => setMobileOpen(false)}
                                            className="flex min-h-12 items-center rounded-xl border border-(--lp-border) bg-(--lp-surface) px-4 text-(--lp-text)"
                                        >
                                            Galeri & Testimoni
                                        </a>
                                    )}
                                    <Link
                                        href="/cek-jadwal"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center gap-2 rounded-xl border border-(--lp-accent-border) bg-(--lp-accent-soft) px-4 text-(--lp-accent-text)"
                                    >
                                        <CalendarCheck2 className="size-4" />
                                        Cek Jadwal Saya
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={toggleTheme}
                                        className="flex min-h-12 items-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-surface) px-4 text-(--lp-text)"
                                    >
                                        {theme === 'dark' ? <Sun className="size-4 text-(--lp-accent-text)" /> : <Moon className="size-4 text-(--lp-accent-text)" />}
                                        {theme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                                    </button>
                                    <Link
                                        href="/kapster"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-surface) px-4 text-(--lp-text-muted)"
                                    >
                                        <Scissors className="size-4" />
                                        Panel Kapster
                                    </Link>
                                    <Link
                                        href="/admin"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center gap-2 rounded-xl border border-(--lp-border) bg-(--lp-surface) px-4 text-(--lp-text-muted)"
                                    >
                                        <ShieldCheck className="size-4" />
                                        Admin Panel
                                    </Link>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            <main className="grow">{children}</main>

            <footer className="border-t border-(--lp-border) bg-(--lp-surface-muted) py-10 text-center text-xs text-(--lp-text-subtle)">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <p className="font-serif text-base font-bold text-(--lp-text)">{barber.full_name}</p>
                    <p className="mt-1 text-(--lp-text-muted)">
                        {barber.address} · Buka {barber.open_time} – {barber.close_time} WIB
                    </p>
                    <p className="mt-4">
                        &copy; {new Date().getFullYear()} {barber.full_name}. Sistem Jadwal & Antrean Barbershop.
                    </p>
                </div>
            </footer>
        </div>
    );
}
