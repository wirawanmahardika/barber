import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Lock, Scissors, ShieldCheck } from 'lucide-react';
import { FlashToaster } from '@/components/barber/FlashToaster';
import type { SharedProps } from '@/types/barber';

export default function KapsterLogin() {
    const { barber } = usePage<SharedProps>().props;

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 py-12 text-stone-100">
            <Head title={`Login Kapster — ${barber.full_name}`} />
            <FlashToaster />

            <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl">
                <div className="flex flex-col items-center text-center">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-400">
                        <Scissors className="size-6" />
                    </span>
                    <h1 className="mt-4 font-serif text-2xl font-bold text-stone-100">Panel Kapster {barber.name}</h1>
                    <p className="mt-1 text-xs text-zinc-400">
                        Masuk untuk melihat jadwal & memperbarui status tugas cukur Anda.
                    </p>
                </div>

                <Form action="/kapster/login" method="post" className="mt-6 space-y-4">
                    {({ processing, errors }) => (
                        <>
                            <div>
                                <label htmlFor="email" className="mb-1 block text-xs font-medium text-zinc-300">
                                    Email Kapster
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="raka@karsabarber.id"
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className="mb-1 block text-xs font-medium text-zinc-300">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-stone-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
                                />
                                {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password}</p>}
                            </div>

                            <input type="hidden" name="remember" value="1" />

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                <Lock className="size-4" />
                                {processing ? 'Memproses...' : 'Masuk ke Panel Kapster'}
                            </button>
                        </>
                    )}
                </Form>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-zinc-800 pt-5 text-xs">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-zinc-400 transition hover:text-amber-400"
                    >
                        <ArrowLeft className="size-3.5" />
                        Beranda
                    </Link>
                    <Link
                        href="/admin/login"
                        className="inline-flex items-center gap-1.5 text-zinc-400 transition hover:text-amber-400"
                    >
                        <ShieldCheck className="size-3.5" />
                        Login Admin
                    </Link>
                </div>
            </div>
        </div>
    );
}
