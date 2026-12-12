import { Head, router, useForm } from '@inertiajs/react';
import { KeyRound, Lock, Pencil, Plus, Power, Trash2, Upload } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { AdminLayout } from '@/components/barber/AdminLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { BarberItem } from '@/types/barber';

interface AdminBarbersProps {
    barbers: BarberItem[];
}

export default function AdminBarbersIndex({ barbers }: AdminBarbersProps) {
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editing, setEditing] = useState<BarberItem | null>(null);

    const [createPhotoPreview, setCreatePhotoPreview] = useState<string | null>(null);
    const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(null);

    const createForm = useForm<{
        name: string;
        role: string;
        specialty: string;
        experience: string;
        work_days: string;
        photo: File | null;
        email: string;
        password: string;
    }>({
        name: '',
        role: 'Senior Barber',
        specialty: '',
        experience: '4 Tahun',
        work_days: 'Senin - Minggu',
        photo: null,
        email: '',
        password: '',
    });

    const editForm = useForm<{
        name: string;
        role: string;
        specialty: string;
        experience: string;
        work_days: string;
        photo: File | null;
        remove_photo: boolean;
        email: string;
        password: string;
    }>({
        name: '',
        role: '',
        specialty: '',
        experience: '',
        work_days: '',
        photo: null,
        remove_photo: false,
        email: '',
        password: '',
    });

    useEffect(() => {
        if (!createForm.data.photo) {
            setCreatePhotoPreview(null);
            return;
        }
        const url = URL.createObjectURL(createForm.data.photo);
        setCreatePhotoPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [createForm.data.photo]);

    useEffect(() => {
        if (!editForm.data.photo) {
            setEditPhotoPreview(null);
            return;
        }
        const url = URL.createObjectURL(editForm.data.photo);
        setEditPhotoPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [editForm.data.photo]);

    const submitCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/barbers', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset('name', 'specialty', 'photo', 'email', 'password');
                setCreateModalOpen(false);
            },
        });
    };

    const openEdit = (barber: BarberItem) => {
        editForm.setData({
            name: barber.name,
            role: barber.role,
            specialty: barber.specialty ?? '',
            experience: barber.experience,
            work_days: barber.work_days,
            photo: null,
            remove_photo: false,
            email: barber.login_email ?? '',
            password: '',
        });
        setEditing(barber);
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        editForm.transform((data) => ({
            ...data,
            _method: 'put',
        }));
        editForm.post(`/admin/barbers/${editing.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const handleToggle = (barber: BarberItem) => {
        router.patch(`/admin/barbers/${barber.id}/toggle`, {}, { preserveScroll: true });
    };

    const handleDelete = (barber: BarberItem) => {
        if (!window.confirm(`Hapus kapster "${barber.name}" secara permanen?`)) return;
        router.delete(`/admin/barbers/${barber.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout activeNav="barbers">
            <Head title="Kelola Kapster — Admin" />

            {/* Mobile Header Action */}
            <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
                <div>
                    <h1 className="font-serif text-xl font-bold text-stone-100">Tim Kapster</h1>
                    <p className="text-xs text-zinc-400">{barbers.length} kapster terdaftar</p>
                </div>
                <button
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950"
                >
                    <Plus className="size-4" />
                    Tambah Kapster
                </button>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Desktop Side Form */}
                <div className="hidden lg:col-span-4 lg:block">
                    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
                        <h1 className="font-serif text-xl font-bold text-stone-100">Tambah Kapster</h1>
                        <form onSubmit={submitCreate} className="mt-4 space-y-3">
                            <input
                                type="text"
                                value={createForm.data.name}
                                onChange={(e) => createForm.setData('name', e.target.value)}
                                required
                                placeholder="Nama kapster"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                            <input
                                type="text"
                                value={createForm.data.role}
                                onChange={(e) => createForm.setData('role', e.target.value)}
                                required
                                placeholder="Jabatan"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                            <input
                                type="text"
                                value={createForm.data.specialty}
                                onChange={(e) => createForm.setData('specialty', e.target.value)}
                                placeholder="Spesialisasi"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    value={createForm.data.experience}
                                    onChange={(e) => createForm.setData('experience', e.target.value)}
                                    required
                                    placeholder="Pengalaman"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                                <input
                                    type="text"
                                    value={createForm.data.work_days}
                                    onChange={(e) => createForm.setData('work_days', e.target.value)}
                                    required
                                    placeholder="Hari kerja"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-xs text-zinc-400">Foto Kapster (Opsional, maks 4 MB)</label>
                                {createPhotoPreview && (
                                    <img
                                        src={createPhotoPreview}
                                        alt="Preview"
                                        className="aspect-4/3 w-full rounded-xl border border-zinc-800 object-cover"
                                    />
                                )}
                                <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-700 bg-zinc-950 px-3 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-amber-500/50">
                                    <Upload className="size-3.5 text-amber-400" />
                                    <span className="truncate">
                                        {createForm.data.photo ? createForm.data.photo.name : 'Upload Foto Kapster'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => createForm.setData('photo', e.target.files?.[0] ?? null)}
                                    />
                                </label>
                                {createForm.errors.photo && (
                                    <p className="text-xs text-rose-400">{createForm.errors.photo}</p>
                                )}
                            </div>
                            <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                                    <KeyRound className="size-3.5" />
                                    Akun Login Panel Kapster (Opsional)
                                </p>
                                <input
                                    type="email"
                                    value={createForm.data.email}
                                    onChange={(e) => createForm.setData('email', e.target.value)}
                                    placeholder="Email login kapster"
                                    className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                                />
                                {createForm.errors.email && (
                                    <p className="text-xs text-rose-400">{createForm.errors.email}</p>
                                )}
                                <input
                                    type="password"
                                    value={createForm.data.password}
                                    onChange={(e) => createForm.setData('password', e.target.value)}
                                    placeholder="Password login (min. 6 karakter)"
                                    className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                                />
                                {createForm.errors.password && (
                                    <p className="text-xs text-rose-400">{createForm.errors.password}</p>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={createForm.processing}
                                className="min-h-11 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400"
                            >
                                Simpan Kapster
                            </button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-8">
                    {/* Mobile Cards */}
                    <div className="space-y-3 md:hidden">
                        {barbers.map((item) => {
                            const locked = (item.bookings_count ?? 0) > 0;
                            return (
                                <div
                                    key={item.id}
                                    className={`rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 ${
                                        item.is_active ? '' : 'opacity-70'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-500/30 bg-amber-500/10 font-serif text-base font-bold text-amber-400">
                                                {item.photo_url ? (
                                                    <img src={item.photo_url} alt={item.name} className="size-full object-cover" />
                                                ) : (
                                                    item.name.slice(0, 1)
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-base font-bold text-stone-100">{item.name}</p>
                                                <p className="text-xs text-amber-400">{item.role}</p>
                                            </div>
                                        </div>
                                        {item.is_active ? (
                                            <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                                Aktif
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-400">
                                                Nonaktif
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-2.5 space-y-1 text-xs text-zinc-400">
                                        <p>Spesialisasi: {item.specialty || '-'}</p>
                                        <p>
                                            {item.experience} · {item.work_days} · {item.bookings_count ?? 0} booking
                                        </p>
                                        <p className="flex items-center gap-1.5 text-[11px]">
                                            <KeyRound className="size-3 text-amber-400" />
                                            {item.login_email ? (
                                                <span className="text-zinc-300">{item.login_email}</span>
                                            ) : (
                                                <span className="text-zinc-500">Belum ada akun login panel</span>
                                            )}
                                        </p>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(item)}
                                            className="inline-flex min-h-10 grow items-center justify-center gap-1.5 rounded-xl border border-zinc-700 px-3 text-xs font-medium text-zinc-200"
                                        >
                                            <Pencil className="size-3.5" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleToggle(item)}
                                            className={`inline-flex min-h-10 grow items-center justify-center gap-1.5 rounded-xl border border-zinc-700 px-3 text-xs font-medium ${
                                                item.is_active ? 'text-amber-300' : 'text-emerald-300'
                                            }`}
                                        >
                                            <Power className="size-3.5" />
                                            {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                        {locked ? (
                                            <span className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-zinc-800 px-3 text-xs text-zinc-600">
                                                <Lock className="size-3.5" />
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item)}
                                                aria-label="Hapus kapster"
                                                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-rose-500/30 px-3 text-rose-400"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/50 md:block">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-zinc-800 bg-zinc-900 text-xs uppercase text-zinc-400">
                                <tr>
                                    <th className="px-4 py-3">Kapster</th>
                                    <th className="px-4 py-3">Hari Kerja</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/80">
                                {barbers.map((item) => {
                                    const locked = (item.bookings_count ?? 0) > 0;
                                    return (
                                        <tr key={item.id} className={item.is_active ? '' : 'opacity-65'}>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-500/30 bg-amber-500/10 font-serif text-sm font-bold text-amber-400">
                                                        {item.photo_url ? (
                                                            <img src={item.photo_url} alt={item.name} className="size-full object-cover" />
                                                        ) : (
                                                            item.name.slice(0, 1)
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-stone-100">{item.name}</p>
                                                        <p className="text-xs text-zinc-500">
                                                            {item.role} · {item.specialty || '-'}
                                                        </p>
                                                        <p className="text-xs text-zinc-500">
                                                            {item.experience} · {item.bookings_count ?? 0} booking
                                                        </p>
                                                        <p className="mt-0.5 flex items-center gap-1 text-[11px]">
                                                            <KeyRound className="size-3 text-amber-400" />
                                                            {item.login_email ? (
                                                                <span className="text-zinc-300">{item.login_email}</span>
                                                            ) : (
                                                                <span className="text-zinc-500">Belum ada akun login</span>
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-zinc-300">{item.work_days}</td>
                                            <td className="px-4 py-3.5">
                                                {item.is_active ? (
                                                    <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                                                        Aktif
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-400">
                                                        Nonaktif
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(item)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:border-amber-500/50 hover:text-amber-400"
                                                    >
                                                        <Pencil className="size-3" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggle(item)}
                                                        className={`inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-xs ${
                                                            item.is_active
                                                                ? 'text-amber-300 hover:bg-amber-500/10'
                                                                : 'text-emerald-300 hover:bg-emerald-500/10'
                                                        }`}
                                                    >
                                                        <Power className="size-3" />
                                                        {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                    </button>
                                                    {locked ? (
                                                        <span
                                                            title="Sudah memiliki riwayat booking, gunakan Nonaktifkan"
                                                            className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-zinc-800 px-2.5 py-1 text-xs text-zinc-600"
                                                        >
                                                            <Lock className="size-3" />
                                                            Terkunci
                                                        </span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(item)}
                                                            className="inline-flex items-center rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                                                            title="Hapus kapster"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Mobile Create Modal */}
            <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">Tambah Kapster</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitCreate} className="mt-2 space-y-3.5">
                        <input
                            type="text"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            required
                            placeholder="Nama kapster"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <input
                            type="text"
                            value={createForm.data.role}
                            onChange={(e) => createForm.setData('role', e.target.value)}
                            required
                            placeholder="Jabatan"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <input
                            type="text"
                            value={createForm.data.specialty}
                            onChange={(e) => createForm.setData('specialty', e.target.value)}
                            placeholder="Spesialisasi"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="text"
                                value={createForm.data.experience}
                                onChange={(e) => createForm.setData('experience', e.target.value)}
                                required
                                placeholder="Pengalaman"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                            <input
                                type="text"
                                value={createForm.data.work_days}
                                onChange={(e) => createForm.setData('work_days', e.target.value)}
                                required
                                placeholder="Hari kerja"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-xs text-zinc-300">Foto Kapster (Opsional)</label>
                            {createPhotoPreview && (
                                <img
                                    src={createPhotoPreview}
                                    alt="Preview"
                                    className="aspect-4/3 w-full rounded-xl border border-zinc-800 object-cover"
                                />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => createForm.setData('photo', e.target.files?.[0] ?? null)}
                                className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                            />
                        </div>
                        <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                                <KeyRound className="size-3.5" />
                                Akun Login Panel Kapster (Opsional)
                            </p>
                            <input
                                type="email"
                                value={createForm.data.email}
                                onChange={(e) => createForm.setData('email', e.target.value)}
                                placeholder="Email login kapster"
                                className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                            />
                            {createForm.errors.email && (
                                <p className="text-xs text-rose-400">{createForm.errors.email}</p>
                            )}
                            <input
                                type="password"
                                value={createForm.data.password}
                                onChange={(e) => createForm.setData('password', e.target.value)}
                                placeholder="Password login (min. 6 karakter)"
                                className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                            />
                            {createForm.errors.password && (
                                <p className="text-xs text-rose-400">{createForm.errors.password}</p>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={createForm.processing}
                            className="min-h-11 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-zinc-950"
                        >
                            Simpan Kapster
                        </button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
                <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">Edit Kapster</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitEdit} className="mt-2 space-y-3.5">
                        <div>
                            <label className="mb-1.5 block text-xs text-zinc-300">Nama Kapster</label>
                            <input
                                type="text"
                                value={editForm.data.name}
                                onChange={(e) => editForm.setData('name', e.target.value)}
                                required
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs text-zinc-300">Jabatan</label>
                            <input
                                type="text"
                                value={editForm.data.role}
                                onChange={(e) => editForm.setData('role', e.target.value)}
                                required
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs text-zinc-300">Spesialisasi</label>
                            <input
                                type="text"
                                value={editForm.data.specialty}
                                onChange={(e) => editForm.setData('specialty', e.target.value)}
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Pengalaman</label>
                                <input
                                    type="text"
                                    value={editForm.data.experience}
                                    onChange={(e) => editForm.setData('experience', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs text-zinc-300">Hari Kerja</label>
                                <input
                                    type="text"
                                    value={editForm.data.work_days}
                                    onChange={(e) => editForm.setData('work_days', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-xs text-zinc-300">Foto Kapster</label>
                            {(editPhotoPreview || (editing?.photo_url && !editForm.data.remove_photo)) && (
                                <img
                                    src={editPhotoPreview ?? editing?.photo_url ?? ''}
                                    alt={editing?.name ?? 'Foto kapster'}
                                    className="aspect-4/3 w-full rounded-xl border border-zinc-800 object-cover"
                                />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    editForm.setData('photo', file);
                                    if (file) editForm.setData('remove_photo', false);
                                }}
                                className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                            />
                            {editing?.photo_url && (
                                <label className="flex items-center gap-2 text-xs text-zinc-400">
                                    <input
                                        type="checkbox"
                                        checked={editForm.data.remove_photo}
                                        onChange={(e) => editForm.setData('remove_photo', e.target.checked)}
                                        className="rounded border-zinc-600 bg-zinc-950"
                                    />
                                    Hapus foto saat ini
                                </label>
                            )}
                            {editForm.errors.photo && (
                                <p className="text-xs text-rose-400">{editForm.errors.photo}</p>
                            )}
                        </div>
                        <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                                <KeyRound className="size-3.5" />
                                Akun Login Panel Kapster
                            </p>
                            <div>
                                <label className="mb-1 block text-[11px] text-zinc-400">Email Login</label>
                                <input
                                    type="email"
                                    value={editForm.data.email}
                                    onChange={(e) => editForm.setData('email', e.target.value)}
                                    placeholder="kapster@karsabarber.id"
                                    className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                                />
                                {editForm.errors.email && (
                                    <p className="mt-1 text-xs text-rose-400">{editForm.errors.email}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] text-zinc-400">
                                    {editing?.login_email
                                        ? 'Password Baru (kosongkan jika tidak ingin ubah)'
                                        : 'Password Login (min. 6 karakter)'}
                                </label>
                                <input
                                    type="password"
                                    value={editForm.data.password}
                                    onChange={(e) => editForm.setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="min-h-10 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-stone-100"
                                />
                                {editForm.errors.password && (
                                    <p className="mt-1 text-xs text-rose-400">{editForm.errors.password}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="min-h-11 rounded-xl border border-zinc-700 px-4 py-2 text-xs text-zinc-300"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="min-h-11 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-zinc-950"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
