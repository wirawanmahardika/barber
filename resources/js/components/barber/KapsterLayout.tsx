import { Link, router, usePage } from '@inertiajs/react';
import { CalendarCheck2, ExternalLink, LogOut, Moon, Scissors, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { FlashToaster } from '@/components/barber/FlashToaster';
import { useAdminTheme } from '@/hooks/use-barber-theme';
import { useFavicon } from '@/hooks/use-favicon';
import type { SharedProps } from '@/types/barber';

interface KapsterLayoutProps {
    children: ReactNode;
    kapsterName?: string;
    kapsterRole?: string;
    kapsterPhotoUrl?: string | null;
}

export function KapsterLayout({ children, kapsterName, kapsterRole, kapsterPhotoUrl }: KapsterLayoutProps) {
    const { barber, auth } = usePage<SharedProps>().props;
    const { theme: adminTheme, toggleTheme: toggleAdminTheme } = useAdminTheme('dark');
    useFavicon(barber.logo_url);

    const handleLogout = () => {
        router.post('/kapster/logout');
    };

    const displayName = kapsterName || auth.user?.name || 'Kapster';

    return (
        <div
            className="admin-shell min-h-screen bg-zinc-950 pb-12 text-stone-100"
            data-admin-theme={adminTheme}
        >
            <FlashToaster />

            <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-md">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Link href="/kapster" className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-500/40 bg-amber-500/15 font-serif text-sm font-bold text-amber-400">
                            {kapsterPhotoUrl ? (
                                <img src={kapsterPhotoUrl} alt={displayName} className="size-full object-cover" />
                            ) : barber.logo_url ? (
                                <img src={barber.logo_url} alt={barber.name} className="size-full object-cover" />
                            ) : (
                                <Scissors className="size-4" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <span className="block truncate font-serif text-base font-bold text-stone-100">
                                Panel Kapster · {barber.name}
                            </span>
                            <span className="hidden truncate text-[11px] text-zinc-400 sm:block">
                                {displayName}
                                {kapsterRole ? ` · ${kapsterRole}` : ''}
                            </span>
                        </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-2 text-xs">
                        <button
                            type="button"
                            onClick={toggleAdminTheme}
                            aria-label={adminTheme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                            title={adminTheme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
                            className="inline-flex size-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-400"
                        >
                            {adminTheme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                        </button>
                        <Link
                            href="/cek-jadwal"
                            className="hidden min-h-9 items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-1.5 text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-400 sm:inline-flex"
                        >
                            <CalendarCheck2 className="size-3.5" />
                            <span>Cek Jadwal</span>
                            <ExternalLink className="size-3" />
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

            <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">{children}</main>
        </div>
    );
}
