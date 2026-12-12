import { Link, router, usePage } from '@inertiajs/react';
import { CalendarDays, ExternalLink, LogOut, Moon, Palette, Scissors, Sun, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { FlashToaster } from '@/components/barber/FlashToaster';
import { useAdminTheme } from '@/hooks/use-barber-theme';
import { useFavicon } from '@/hooks/use-favicon';
import type { SharedProps } from '@/types/barber';

interface AdminLayoutProps {
    children: ReactNode;
    activeNav: 'bookings' | 'barbers' | 'appearance';
}

export function AdminLayout({ children, activeNav }: AdminLayoutProps) {
    const { barber, auth } = usePage<SharedProps>().props;
    const { theme: adminTheme, toggleTheme: toggleAdminTheme } = useAdminTheme('dark');
    useFavicon(barber.logo_url);

    const navItems = [
        { key: 'bookings', label: 'Jadwal', desktopLabel: 'Jadwal Booking', href: '/admin', icon: CalendarDays },
        { key: 'barbers', label: 'Kapster', desktopLabel: 'Kapster', href: '/admin/barbers', icon: Users },
        { key: 'appearance', label: 'Tampilan', desktopLabel: 'Tampilan', href: '/admin/appearance', icon: Palette },
    ] as const;

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    return (
        <div
            className="admin-shell min-h-screen bg-zinc-950 pb-24 text-stone-100 md:pb-12"
            data-admin-theme={adminTheme}
        >
            <FlashToaster />

            <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="flex min-w-0 items-center gap-5">
                        <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-amber-500 text-zinc-950">
                                {barber.logo_url ? (
                                    <img
                                        src={barber.logo_url}
                                        alt={barber.name}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <Scissors className="size-4" />
                                )}
                            </span>
                            <div className="min-w-0">
                                <span className="block truncate font-serif text-base font-bold text-stone-100">
                                    Admin {barber.name}
                                </span>
                                <span className="hidden truncate text-[11px] text-zinc-400 sm:block">
                                    {auth.user?.email}
                                </span>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-1 text-sm md:flex">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const active = activeNav === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium transition ${
                                            active
                                                ? 'bg-amber-500/15 text-amber-400'
                                                : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-stone-100'
                                        }`}
                                    >
                                        <Icon className="size-4" />
                                        <span>{item.desktopLabel}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 text-xs">
                        <button
                            type="button"
                            onClick={toggleAdminTheme}
                            aria-label={adminTheme === 'dark' ? 'Ganti admin ke Light Mode' : 'Ganti admin ke Dark Mode'}
                            title={adminTheme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                            className="inline-flex size-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-400"
                        >
                            {adminTheme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                        </button>
                        <Link
                            href="/cek-jadwal"
                            className="hidden min-h-9 items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-1.5 text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-400 sm:inline-flex"
                        >
                            <span>Cek Jadwal</span>
                            <ExternalLink className="size-3.5" />
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-zinc-800 px-3 py-1.5 font-medium text-zinc-300 transition hover:bg-rose-500/20 hover:text-rose-300"
                        >
                            <LogOut className="size-3.5" />
                            <span>Keluar</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">{children}</main>

            {/* Mobile Sticky Bottom Navigation */}
            <nav
                aria-label="Navigasi Admin Mobile"
                className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-900/95 px-2 py-2 backdrop-blur-md md:hidden"
            >
                <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = activeNav === item.key;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition ${
                                    active
                                        ? 'bg-amber-500/15 text-amber-400'
                                        : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-stone-100'
                                }`}
                            >
                                <Icon className="size-5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                    <Link
                        href="/cek-jadwal"
                        className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold text-zinc-400 transition hover:bg-zinc-800/60 hover:text-stone-100"
                    >
                        <ExternalLink className="size-5" />
                        <span>Cek Jadwal</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
