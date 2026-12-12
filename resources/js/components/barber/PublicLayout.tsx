import { Link, usePage } from '@inertiajs/react';
import { CalendarCheck2, Menu, MessageCircle, Scissors, ShieldCheck } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { FlashToaster } from '@/components/barber/FlashToaster';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { SharedProps } from '@/types/barber';

interface PublicLayoutProps {
    children: ReactNode;
    onOpenQuickOrder?: () => void;
}

export function PublicLayout({ children, onOpenQuickOrder }: PublicLayoutProps) {
    const { barber } = usePage<SharedProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col bg-zinc-950 text-stone-100">
            <FlashToaster />

            <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/95 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
                    <Link href="/" className="flex items-center gap-2.5 sm:gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 sm:size-10">
                            <Scissors className="size-4 sm:size-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-serif text-base font-bold tracking-wider text-stone-100 sm:text-lg">
                                {barber.name}
                            </p>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 sm:text-[11px]">
                                Booking Jadwal
                            </p>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-300 md:flex">
                        <a href="/#kapster" className="transition hover:text-amber-400">
                            Kapster
                        </a>
                        <a href="/#galeri" className="transition hover:text-amber-400">
                            Galeri
                        </a>
                        <Link href="/cek-jadwal" className="transition hover:text-amber-400">
                            Cek Jadwal
                        </Link>
                        <Link href="/admin" className="text-zinc-500 transition hover:text-stone-200">
                            Admin
                        </Link>
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/cek-jadwal"
                            className="hidden min-h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-400 transition hover:bg-amber-500 hover:text-zinc-950 sm:inline-flex"
                        >
                            <CalendarCheck2 className="size-4" />
                            Cek Jadwal
                        </Link>

                        {onOpenQuickOrder ? (
                            <button
                                type="button"
                                onClick={onOpenQuickOrder}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 sm:text-sm"
                            >
                                <MessageCircle className="size-4" />
                                <span>Order WA</span>
                            </button>
                        ) : (
                            <Link
                                href="/"
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 sm:text-sm"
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
                                    className="inline-flex size-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 md:hidden"
                                >
                                    <Menu className="size-5" />
                                </button>
                            </SheetTrigger>
                            <SheetContent side="right" className="border-zinc-800 bg-zinc-950 text-stone-100">
                                <SheetHeader>
                                    <SheetTitle className="font-serif text-left text-xl text-amber-400">
                                        {barber.full_name}
                                    </SheetTitle>
                                </SheetHeader>
                                <div className="mt-6 flex flex-col gap-3 text-sm font-medium">
                                    <a
                                        href="/#kapster"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center rounded-xl border border-zinc-800/80 bg-zinc-900/60 px-4 text-stone-200"
                                    >
                                        Tim Kapster
                                    </a>
                                    <a
                                        href="/#galeri"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center rounded-xl border border-zinc-800/80 bg-zinc-900/60 px-4 text-stone-200"
                                    >
                                        Galeri & Testimoni
                                    </a>
                                    <Link
                                        href="/cek-jadwal"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 text-amber-300"
                                    >
                                        <CalendarCheck2 className="size-4" />
                                        Cek Jadwal Saya
                                    </Link>
                                    <Link
                                        href="/admin"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex min-h-12 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-zinc-300"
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

            <footer className="border-t border-zinc-800 bg-zinc-900/40 py-10 text-center text-xs text-zinc-500">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <p className="font-serif text-base font-bold text-stone-200">{barber.full_name}</p>
                    <p className="mt-1">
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
