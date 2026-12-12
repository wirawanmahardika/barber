import { usePage } from '@inertiajs/react';
import { MessageCircle, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePublicTheme } from '@/hooks/use-barber-theme';
import type { BarberItem, SharedProps } from '@/types/barber';

interface QuickOrderModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    barbers: BarberItem[];
    initialBarberId?: number | null;
    initialDate?: string | null;
    initialTime?: string | null;
}

export function QuickOrderModal({
    open,
    onOpenChange,
    barbers,
    initialBarberId = null,
    initialDate = null,
    initialTime = null,
}: QuickOrderModalProps) {
    const { barber, landing } = usePage<SharedProps>().props;
    const { theme } = usePublicTheme(landing?.appearance?.theme ?? 'dark');
    const todayIso = new Date().toISOString().slice(0, 10);

    const [customerName, setCustomerName] = useState('');
    const [barberId, setBarberId] = useState<string>(initialBarberId ? String(initialBarberId) : '');
    const [date, setDate] = useState(initialDate || todayIso);
    const [time, setTime] = useState(initialTime || '14:00');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (open) {
            setBarberId(initialBarberId ? String(initialBarberId) : '');
            if (initialDate) setDate(initialDate);
            if (initialTime) setTime(initialTime);
        }
    }, [open, initialBarberId, initialDate, initialTime]);

    const selectedBarber = useMemo(
        () => barbers.find((b) => String(b.id) === barberId),
        [barbers, barberId],
    );

    const messageText = useMemo(() => {
        const lines = [
            `Halo ${barber.full_name}, saya ingin pesan jadwal cukur:`,
            '',
            `Nama: ${customerName.trim() || '(Belum diisi)'}`,
            `Kapster: ${selectedBarber ? selectedBarber.name : 'Bebas / Yang Tersedia'}`,
            `Tanggal: ${date}`,
            `Jam Pilihan: ${time} WIB`,
        ];
        if (notes.trim()) {
            lines.push(`Catatan Gaya: ${notes.trim()}`);
        }
        lines.push('', 'Jenis potongan/layanan nanti dibahas langsung di tempat ya. Mohon info ketersediaan jadwalnya. Terima kasih!');
        return lines.join('\n');
    }, [barber.full_name, customerName, selectedBarber, date, time, notes]);

    const whatsappUrl = `https://wa.me/${barber.whatsapp.replace(/\D+/g, '')}?text=${encodeURIComponent(messageText)}`;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="landing-theme max-h-[90vh] max-w-lg overflow-y-auto border-(--lp-border) bg-(--lp-surface) text-(--lp-text)"
                data-theme={theme}
            >
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-serif text-xl text-(--lp-text)">
                        <MessageCircle className="size-5 shrink-0 text-emerald-500" />
                        Pesan Jadwal via WhatsApp
                    </DialogTitle>
                    <DialogDescription className="text-(--lp-text-muted)">
                        Cukup isi nama, kapster, dan jam kunjungan. Model potongan atau perawatan ditentukan langsung saat tiba di barbershop.
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-2 space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-(--lp-text-muted)">Nama Anda</label>
                        <input
                            type="text"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Contoh: Budi Santoso"
                            className="min-h-11 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) px-3.5 py-2.5 text-sm text-(--lp-text) placeholder:text-(--lp-text-subtle) focus:border-(--lp-accent) focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-(--lp-text-muted)">Kapster Favorit</label>
                        <select
                            value={barberId}
                            onChange={(e) => setBarberId(e.target.value)}
                            className="min-h-11 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) px-3.5 py-2.5 text-sm text-(--lp-text) focus:border-(--lp-accent) focus:outline-none"
                        >
                            <option value="">Bebas / Yang Tersedia</option>
                            {barbers.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name} ({b.role})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-(--lp-text-muted)">Tanggal</label>
                            <input
                                type="date"
                                value={date}
                                min={todayIso}
                                onChange={(e) => setDate(e.target.value)}
                                className="min-h-11 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) px-3.5 py-2.5 text-sm text-(--lp-text) focus:border-(--lp-accent) focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-(--lp-text-muted)">
                                Jam ({barber.open_time}–{barber.close_time})
                            </label>
                            <input
                                type="time"
                                value={time}
                                min={barber.open_time}
                                max={barber.close_time}
                                onChange={(e) => setTime(e.target.value)}
                                className="min-h-11 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) px-3.5 py-2.5 text-sm text-(--lp-text) focus:border-(--lp-accent) focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-(--lp-text-muted)">Catatan Singkat (Opsional)</label>
                        <input
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Contoh: Low fade, datang sama anak, dll"
                            className="min-h-11 w-full rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) px-3.5 py-2.5 text-sm text-(--lp-text) placeholder:text-(--lp-text-subtle) focus:border-(--lp-accent) focus:outline-none"
                        />
                    </div>

                    <div className="rounded-xl border border-(--lp-border) bg-(--lp-surface-elevated) p-3">
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-(--lp-text-subtle)">
                            Preview Pesan WhatsApp
                        </p>
                        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-(--lp-text-muted)">
                            {messageText}
                        </pre>
                    </div>

                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.99]"
                    >
                        <Send className="size-4" />
                        Kirim Pesanan ke WhatsApp
                    </a>
                </div>
            </DialogContent>
        </Dialog>
    );
}
