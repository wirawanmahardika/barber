import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Check,
    ExternalLink,
    Image as ImageIcon,
    LayoutTemplate,
    MessageSquareQuote,
    Palette,
    Pencil,
    Plus,
    RotateCcw,
    Save,
    Scissors,
    Sparkles,
    Star,
    Store,
    Trash2,
    Upload,
    Users,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { AdminLayout } from '@/components/barber/AdminLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
    type BarberItem,
    type BarberProfile,
    type GalleryItem,
    type HeroLayout,
    type LandingAppearance,
    type LandingHero,
    type LandingSectionCopy,
    type LandingSections,
    type LandingTheme,
    THEME_PRESETS,
    type TestimonialItem,
} from '@/types/barber';

interface AppearancePageProps {
    profile: BarberProfile;
    hero: LandingHero;
    appearance: LandingAppearance;
    sectionCopy: LandingSectionCopy;
    barbers: BarberItem[];
    gallery: GalleryItem[];
    testimonials: TestimonialItem[];
}

type ActiveTab = 'brand' | 'theme' | 'barbers' | 'gallery' | 'testimonials';

const SECTION_LABELS: Array<{ key: keyof LandingSections; label: string; desc: string }> = [
    { key: 'show_stats', label: 'Statistik Hero', desc: 'Tampilkan rating, jumlah kapster aktif, dan jadwal hari ini.' },
    { key: 'show_booking_flow', label: 'Kartu Alur Kunjungan', desc: 'Tampilkan panduan 3 langkah booking & info jam buka.' },
    { key: 'show_barbers', label: 'Tim Kapster', desc: 'Tampilkan daftar kapster aktif dengan tombol booking langsung.' },
    { key: 'show_gallery', label: 'Galeri Gaya', desc: 'Tampilkan inspirasi potongan rambut & foto hasil cukur.' },
    { key: 'show_testimonials', label: 'Testimoni Klien', desc: 'Tampilkan ulasan dan rating dari pelanggan.' },
    { key: 'show_schedule_cta', label: 'Banner Cek Jadwal', desc: 'Tampilkan banner ajakan cek status antrean di bagian bawah.' },
];

export default function AdminAppearanceIndex({
    profile,
    hero,
    appearance,
    sectionCopy,
    barbers,
    gallery,
    testimonials,
}: AppearancePageProps) {
    const [activeTab, setActiveTab] = useState<ActiveTab>('brand');

    // Section Copy Form (Kapster & Inspirasi Gaya headings)
    const sectionCopyForm = useForm<LandingSectionCopy>({
        barbers_eyebrow: sectionCopy.barbers_eyebrow,
        barbers_title: sectionCopy.barbers_title,
        barbers_subtitle: sectionCopy.barbers_subtitle,
        gallery_eyebrow: sectionCopy.gallery_eyebrow,
        gallery_title: sectionCopy.gallery_title,
        gallery_subtitle: sectionCopy.gallery_subtitle,
    });

    // Quick Barber Edit (Photo & Info)
    const [editingBarber, setEditingBarber] = useState<BarberItem | null>(null);
    const [barberPhotoPreview, setBarberPhotoPreview] = useState<string | null>(null);
    const barberEditForm = useForm<{
        name: string;
        role: string;
        specialty: string;
        experience: string;
        work_days: string;
        photo: File | null;
        remove_photo: boolean;
    }>({
        name: '',
        role: '',
        specialty: '',
        experience: '',
        work_days: '',
        photo: null,
        remove_photo: false,
    });

    // Gallery Local Previews
    const [galleryCreatePreview, setGalleryCreatePreview] = useState<string | null>(null);
    const [galleryEditPreview, setGalleryEditPreview] = useState<string | null>(null);

    // Brand & Hero Form
    const profileForm = useForm<{
        name: string;
        full_name: string;
        tagline: string;
        description: string;
        whatsapp: string;
        address: string;
        maps_url: string;
        open_time: string;
        close_time: string;
        badge_text: string;
        primary_cta_text: string;
        secondary_cta_text: string;
        rating_value: string;
        rating_label: string;
        logo: File | null;
        remove_logo: boolean;
        hero_image: File | null;
        remove_hero_image: boolean;
    }>({
        name: profile.name,
        full_name: profile.full_name,
        tagline: profile.tagline,
        description: profile.description,
        whatsapp: profile.whatsapp,
        address: profile.address,
        maps_url: profile.maps_url,
        open_time: profile.open_time,
        close_time: profile.close_time,
        badge_text: hero.badge_text,
        primary_cta_text: hero.primary_cta_text,
        secondary_cta_text: hero.secondary_cta_text,
        rating_value: hero.rating_value,
        rating_label: hero.rating_label,
        logo: null,
        remove_logo: false,
        hero_image: null,
        remove_hero_image: false,
    });

    // Theme & Layout Form
    const themeForm = useForm<{
        theme: LandingTheme;
        hero_layout: HeroLayout;
        sections: LandingSections;
    }>({
        theme: appearance.theme,
        hero_layout: hero.layout,
        sections: { ...appearance.sections },
    });

    // Gallery Forms
    const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
    const galleryCreateForm = useForm<{
        title: string;
        category: string;
        duration: string;
        caption: string;
        image: File | null;
    }>({
        title: '',
        category: 'Fade & Taper',
        duration: '45 mnt',
        caption: '',
        image: null,
    });

    const galleryEditForm = useForm<{
        title: string;
        category: string;
        duration: string;
        caption: string;
        image: File | null;
        remove_image: boolean;
    }>({
        title: '',
        category: '',
        duration: '',
        caption: '',
        image: null,
        remove_image: false,
    });

    useEffect(() => {
        if (!barberEditForm.data.photo) {
            setBarberPhotoPreview(null);
            return;
        }
        const url = URL.createObjectURL(barberEditForm.data.photo);
        setBarberPhotoPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [barberEditForm.data.photo]);

    useEffect(() => {
        if (!galleryCreateForm.data.image) {
            setGalleryCreatePreview(null);
            return;
        }
        const url = URL.createObjectURL(galleryCreateForm.data.image);
        setGalleryCreatePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [galleryCreateForm.data.image]);

    useEffect(() => {
        if (!galleryEditForm.data.image) {
            setGalleryEditPreview(null);
            return;
        }
        const url = URL.createObjectURL(galleryEditForm.data.image);
        setGalleryEditPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [galleryEditForm.data.image]);

    // Testimonial Forms
    const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
    const testimonialCreateForm = useForm({
        name: '',
        role: '',
        quote: '',
        rating: 5,
    });

    const testimonialEditForm = useForm({
        name: '',
        role: '',
        quote: '',
        rating: 5,
    });

    const submitProfile = (e: FormEvent) => {
        e.preventDefault();
        profileForm.post('/admin/appearance/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                profileForm.setData((prev) => ({
                    ...prev,
                    logo: null,
                    remove_logo: false,
                    hero_image: null,
                    remove_hero_image: false,
                }));
            },
        });
    };

    const submitTheme = (e: FormEvent) => {
        e.preventDefault();
        themeForm.put('/admin/appearance/theme', {
            preserveScroll: true,
        });
    };

    const submitSectionCopy = (e: FormEvent) => {
        e.preventDefault();
        sectionCopyForm.put('/admin/appearance/sections', {
            preserveScroll: true,
        });
    };

    const openEditBarber = (item: BarberItem) => {
        barberEditForm.setData({
            name: item.name,
            role: item.role,
            specialty: item.specialty ?? '',
            experience: item.experience,
            work_days: item.work_days,
            photo: null,
            remove_photo: false,
        });
        setEditingBarber(item);
    };

    const submitEditBarber = (e: FormEvent) => {
        e.preventDefault();
        if (!editingBarber) return;
        barberEditForm.transform((data) => ({
            ...data,
            _method: 'put',
        }));
        barberEditForm.post(`/admin/barbers/${editingBarber.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setEditingBarber(null),
        });
    };

    const toggleSection = (key: keyof LandingSections) => {
        themeForm.setData('sections', {
            ...themeForm.data.sections,
            [key]: !themeForm.data.sections[key],
        });
    };

    const submitCreateGallery = (e: FormEvent) => {
        e.preventDefault();
        galleryCreateForm.post('/admin/appearance/gallery', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                galleryCreateForm.reset('title', 'caption', 'image');
            },
        });
    };

    const openEditGallery = (item: GalleryItem) => {
        galleryEditForm.setData({
            title: item.title,
            category: item.category,
            duration: item.duration,
            caption: item.caption,
            image: null,
            remove_image: false,
        });
        setEditingGallery(item);
    };

    const submitEditGallery = (e: FormEvent) => {
        e.preventDefault();
        if (!editingGallery) return;
        galleryEditForm.post(`/admin/appearance/gallery/${editingGallery.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setEditingGallery(null),
        });
    };

    const handleDeleteGallery = (item: GalleryItem) => {
        if (!window.confirm(`Hapus item galeri "${item.title}"?`)) return;
        router.delete(`/admin/appearance/gallery/${item.id}`, { preserveScroll: true });
    };

    const submitCreateTestimonial = (e: FormEvent) => {
        e.preventDefault();
        testimonialCreateForm.post('/admin/appearance/testimonials', {
            preserveScroll: true,
            onSuccess: () => testimonialCreateForm.reset('name', 'role', 'quote'),
        });
    };

    const openEditTestimonial = (item: TestimonialItem) => {
        testimonialEditForm.setData({
            name: item.name,
            role: item.role,
            quote: item.quote,
            rating: item.rating,
        });
        setEditingTestimonial(item);
    };

    const submitEditTestimonial = (e: FormEvent) => {
        e.preventDefault();
        if (!editingTestimonial) return;
        testimonialEditForm.put(`/admin/appearance/testimonials/${editingTestimonial.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingTestimonial(null),
        });
    };

    const handleDeleteTestimonial = (item: TestimonialItem) => {
        if (!window.confirm(`Hapus testimoni dari "${item.name}"?`)) return;
        router.delete(`/admin/appearance/testimonials/${item.id}`, { preserveScroll: true });
    };

    const handleResetDefaults = () => {
        if (!window.confirm('Kembalikan seluruh teks, tema, galeri, dan testimoni ke pengaturan awal?')) return;
        router.post('/admin/appearance/reset', {}, { preserveScroll: true });
    };

    const tabs: Array<{ key: ActiveTab; label: string; icon: typeof Store }> = [
        { key: 'brand', label: 'Brand & Hero', icon: Store },
        { key: 'theme', label: 'Tema & Layout', icon: Palette },
        { key: 'barbers', label: `Kapster (${barbers.length})`, icon: Users },
        { key: 'gallery', label: `Inspirasi Gaya (${gallery.length})`, icon: ImageIcon },
        { key: 'testimonials', label: `Testimoni (${testimonials.length})`, icon: MessageSquareQuote },
    ];

    return (
        <AdminLayout activeNav="appearance">
            <Head title="Kustomisasi Tampilan — Admin" />

            {/* Page Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-stone-100">Kustomisasi Landing Page</h1>
                    <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                        Atur identitas brand, preset tema warna, tata letak section, galeri gaya, dan testimoni.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-zinc-950"
                    >
                        <ExternalLink className="size-3.5" />
                        Lihat Landing Page
                    </a>
                    <button
                        type="button"
                        onClick={handleResetDefaults}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-rose-500/40 hover:text-rose-300"
                    >
                        <RotateCcw className="size-3.5" />
                        Reset Default
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/70 p-1.5">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                                active
                                    ? 'bg-amber-500 text-zinc-950 shadow-xs'
                                    : 'text-zinc-400 hover:bg-zinc-800/70 hover:text-stone-100'
                            }`}
                        >
                            <Icon className="size-4" />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: BRAND & HERO */}
            {activeTab === 'brand' && (
                <form onSubmit={submitProfile} className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-12">
                        {/* Identitas & Operasional */}
                        <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6 lg:col-span-7">
                            <h2 className="font-serif text-lg font-bold text-stone-100">Identitas & Operasional</h2>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Nama Singkat (Header)</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.name}
                                        onChange={(e) => profileForm.setData('name', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                    {profileForm.errors.name && <p className="mt-1 text-xs text-rose-400">{profileForm.errors.name}</p>}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Nama Lengkap Brand</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.full_name}
                                        onChange={(e) => profileForm.setData('full_name', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                    {profileForm.errors.full_name && <p className="mt-1 text-xs text-rose-400">{profileForm.errors.full_name}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Badge Promo Hero (Opsional)</label>
                                <input
                                    type="text"
                                    value={profileForm.data.badge_text}
                                    onChange={(e) => profileForm.setData('badge_text', e.target.value)}
                                    placeholder="Contoh: Jadwal Teratur · Konsultasi Gaya di Tempat"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Judul Utama (Tagline)</label>
                                <input
                                    type="text"
                                    value={profileForm.data.tagline}
                                    onChange={(e) => profileForm.setData('tagline', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Deskripsi Hero</label>
                                <textarea
                                    rows={3}
                                    value={profileForm.data.description}
                                    onChange={(e) => profileForm.setData('description', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Teks Tombol Utama</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.primary_cta_text}
                                        onChange={(e) => profileForm.setData('primary_cta_text', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Teks Tombol Sekunder</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.secondary_cta_text}
                                        onChange={(e) => profileForm.setData('secondary_cta_text', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Nilai Rating</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.rating_value}
                                        onChange={(e) => profileForm.setData('rating_value', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Label Rating</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.rating_label}
                                        onChange={(e) => profileForm.setData('rating_label', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Nomor WhatsApp</label>
                                    <input
                                        type="text"
                                        value={profileForm.data.whatsapp}
                                        onChange={(e) => profileForm.setData('whatsapp', e.target.value)}
                                        required
                                        placeholder="6281234567890"
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Jam Buka</label>
                                    <input
                                        type="time"
                                        value={profileForm.data.open_time}
                                        onChange={(e) => profileForm.setData('open_time', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                    {profileForm.errors.open_time && <p className="mt-1 text-xs text-rose-400">{profileForm.errors.open_time}</p>}
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">Jam Tutup</label>
                                    <input
                                        type="time"
                                        value={profileForm.data.close_time}
                                        onChange={(e) => profileForm.setData('close_time', e.target.value)}
                                        required
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                    />
                                    {profileForm.errors.close_time && <p className="mt-1 text-xs text-rose-400">{profileForm.errors.close_time}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Alamat</label>
                                <input
                                    type="text"
                                    value={profileForm.data.address}
                                    onChange={(e) => profileForm.setData('address', e.target.value)}
                                    required
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Link Google Maps</label>
                                <input
                                    type="url"
                                    value={profileForm.data.maps_url}
                                    onChange={(e) => profileForm.setData('maps_url', e.target.value)}
                                    placeholder="https://maps.google.com/..."
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
                                />
                                {profileForm.errors.maps_url && <p className="mt-1 text-xs text-rose-400">{profileForm.errors.maps_url}</p>}
                            </div>
                        </div>

                        {/* Media Upload */}
                        <div className="space-y-5 lg:col-span-5">
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6">
                                <h2 className="font-serif text-lg font-bold text-stone-100">Logo Brand</h2>
                                <p className="mt-1 text-xs text-zinc-400">
                                    Opsional. Jika kosong, header akan menampilkan ikon gunting bawaan. Maksimal 2 MB.
                                </p>

                                <div className="mt-4 flex items-center gap-4">
                                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950">
                                        {profile.logo_url && !profileForm.data.remove_logo ? (
                                            <img src={profile.logo_url} alt="Logo" className="size-full object-cover" />
                                        ) : (
                                            <Scissors className="size-6 text-amber-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0 space-y-2">
                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:border-amber-500/50">
                                            <Upload className="size-3.5 text-amber-400" />
                                            <span>{profileForm.data.logo ? profileForm.data.logo.name : 'Pilih File Logo'}</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0] ?? null;
                                                    profileForm.setData('logo', file);
                                                    if (file) profileForm.setData('remove_logo', false);
                                                }}
                                            />
                                        </label>
                                        {profile.logo_url && (
                                            <label className="flex items-center gap-2 text-xs text-zinc-400">
                                                <input
                                                    type="checkbox"
                                                    checked={profileForm.data.remove_logo}
                                                    onChange={(e) => profileForm.setData('remove_logo', e.target.checked)}
                                                    className="rounded border-zinc-600 bg-zinc-950"
                                                />
                                                Hapus logo saat disimpan
                                            </label>
                                        )}
                                    </div>
                                </div>
                                {profileForm.errors.logo && <p className="mt-2 text-xs text-rose-400">{profileForm.errors.logo}</p>}
                            </div>

                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6">
                                <h2 className="font-serif text-lg font-bold text-stone-100">Foto Banner Hero</h2>
                                <p className="mt-1 text-xs text-zinc-400">
                                    Ditampilkan sebagai latar foto pada layout Banner atau aksen foto pada Hero. Maksimal 4 MB.
                                </p>

                                <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                                    {profile.hero_image_url && !profileForm.data.remove_hero_image ? (
                                        <img
                                            src={profile.hero_image_url}
                                            alt="Hero Preview"
                                            className="aspect-16/9 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex aspect-16/9 items-center justify-center text-xs text-zinc-500">
                                            Belum ada foto hero (menggunakan gradien tema)
                                        </div>
                                    )}
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:border-amber-500/50">
                                        <Upload className="size-3.5 text-amber-400" />
                                        <span>{profileForm.data.hero_image ? profileForm.data.hero_image.name : 'Upload Foto Hero'}</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] ?? null;
                                                profileForm.setData('hero_image', file);
                                                if (file) profileForm.setData('remove_hero_image', false);
                                            }}
                                        />
                                    </label>

                                    {profile.hero_image_url && (
                                        <label className="flex items-center gap-2 text-xs text-zinc-400">
                                            <input
                                                type="checkbox"
                                                checked={profileForm.data.remove_hero_image}
                                                onChange={(e) => profileForm.setData('remove_hero_image', e.target.checked)}
                                                className="rounded border-zinc-600 bg-zinc-950"
                                            />
                                            Hapus foto
                                        </label>
                                    )}
                                </div>
                                {profileForm.errors.hero_image && (
                                    <p className="mt-2 text-xs text-rose-400">{profileForm.errors.hero_image}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                <Save className="size-4" />
                                {profileForm.processing ? 'Menyimpan...' : 'Simpan Brand & Hero'}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* TAB 2: TEMA & LAYOUT */}
            {activeTab === 'theme' && (
                <form onSubmit={submitTheme} className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-7">
                        {/* Theme Preset Picker */}
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6">
                            <div className="flex items-center gap-2">
                                <Palette className="size-4 text-amber-400" />
                                <h2 className="font-serif text-lg font-bold text-stone-100">Tema Default Landing Page</h2>
                            </div>
                            <p className="mt-1 text-xs text-zinc-400">
                                Pilih tema bawaan (Dark atau Light) untuk pengunjung baru. Pengunjung juga dapat mengubah sendiri lewat tombol tema di header.
                            </p>

                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {THEME_PRESETS.map((preset) => {
                                    const selected = themeForm.data.theme === preset.id;
                                    return (
                                        <button
                                            key={preset.id}
                                            type="button"
                                            onClick={() => themeForm.setData('theme', preset.id)}
                                            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                                                selected
                                                    ? 'border-amber-500 bg-amber-500/10'
                                                    : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
                                            }`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <div className="flex items-center gap-1.5">
                                                    {preset.swatches.map((hex, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="size-5 rounded-full border border-white/15"
                                                            style={{ backgroundColor: hex }}
                                                        />
                                                    ))}
                                                </div>
                                                {selected && (
                                                    <span className="flex size-5 items-center justify-center rounded-full bg-amber-500 text-zinc-950">
                                                        <Check className="size-3.5" />
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-3 text-sm font-bold text-stone-100">{preset.name}</p>
                                            <p className="mt-0.5 text-xs text-zinc-400">{preset.description}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Hero Layout Picker */}
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6">
                            <div className="flex items-center gap-2">
                                <LayoutTemplate className="size-4 text-amber-400" />
                                <h2 className="font-serif text-lg font-bold text-stone-100">Varian Layout Hero</h2>
                            </div>

                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() => themeForm.setData('hero_layout', 'split')}
                                    className={`rounded-2xl border p-4 text-left transition ${
                                        themeForm.data.hero_layout === 'split'
                                            ? 'border-amber-500 bg-amber-500/10'
                                            : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
                                    }`}
                                >
                                    <p className="text-sm font-bold text-stone-100">Split Card (Default)</p>
                                    <p className="mt-1 text-xs text-zinc-400">
                                        Teks utama di kiri, kartu alur kunjungan atau foto di kanan.
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => themeForm.setData('hero_layout', 'banner')}
                                    className={`rounded-2xl border p-4 text-left transition ${
                                        themeForm.data.hero_layout === 'banner'
                                            ? 'border-amber-500 bg-amber-500/10'
                                            : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
                                    }`}
                                >
                                    <p className="text-sm font-bold text-stone-100">Full-Width Banner</p>
                                    <p className="mt-1 text-xs text-zinc-400">
                                        Hero terpusat dengan latar foto penuh & kartu alur di bawahnya.
                                    </p>
                                </button>
                            </div>
                        </div>

                        {/* Section Visibility Toggles */}
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6">
                            <h2 className="font-serif text-lg font-bold text-stone-100">Tampilkan / Sembunyikan Section</h2>
                            <p className="mt-1 text-xs text-zinc-400">
                                Aktifkan bagian yang ingin tampil di halaman utama.
                            </p>

                            <div className="mt-4 divide-y divide-zinc-800/80">
                                {SECTION_LABELS.map((item) => {
                                    const enabled = themeForm.data.sections[item.key];
                                    return (
                                        <div key={item.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                            <div>
                                                <p className="text-sm font-semibold text-stone-100">{item.label}</p>
                                                <p className="text-xs text-zinc-400">{item.desc}</p>
                                            </div>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={enabled}
                                                onClick={() => toggleSection(item.key)}
                                                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                                                    enabled ? 'bg-amber-500' : 'bg-zinc-700'
                                                }`}
                                            >
                                                <span
                                                    className={`inline-block size-4 rounded-full bg-white transition ${
                                                        enabled ? 'translate-x-6' : 'translate-x-1'
                                                    }`}
                                                />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={themeForm.processing}
                            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                        >
                            <Save className="size-4" />
                            {themeForm.processing ? 'Menyimpan...' : 'Simpan Tema & Layout'}
                        </button>
                    </div>

                    {/* Live Mini Preview */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-20 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                                    <Sparkles className="size-3.5" />
                                    Live Preview
                                </span>
                                <span className="text-[11px] text-zinc-500">
                                    {THEME_PRESETS.find((t) => t.id === themeForm.data.theme)?.name} ·{' '}
                                    {themeForm.data.hero_layout === 'split' ? 'Split' : 'Banner'}
                                </span>
                            </div>

                            <div
                                className="landing-theme overflow-hidden rounded-xl border border-(--lp-border) bg-(--lp-bg) text-(--lp-text) shadow-xl"
                                data-theme={themeForm.data.theme}
                            >
                                {/* Mini Header */}
                                <div className="flex items-center justify-between border-b border-(--lp-border) bg-(--lp-surface) px-3.5 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <span className="flex size-6 items-center justify-center rounded-lg border border-(--lp-accent-border) bg-(--lp-accent-soft) text-(--lp-accent-text)">
                                            <Scissors className="size-3" />
                                        </span>
                                        <span className="font-serif text-xs font-bold">{profile.name}</span>
                                    </div>
                                    <span className="rounded-lg bg-(--lp-accent) px-2.5 py-1 text-[10px] font-bold text-(--lp-accent-fg)">
                                        Order WA
                                    </span>
                                </div>

                                {/* Mini Hero */}
                                <div
                                    className={`border-b border-(--lp-border) px-4 py-5 ${
                                        themeForm.data.hero_layout === 'banner' ? 'text-center' : ''
                                    }`}
                                >
                                    <span className="inline-block rounded-full border border-(--lp-accent-border) bg-(--lp-accent-soft) px-2.5 py-0.5 text-[9px] font-semibold text-(--lp-accent-text)">
                                        {hero.badge_text || 'Barbershop'}
                                    </span>
                                    <p className="mt-2 font-serif text-base font-bold leading-snug">{profile.tagline}</p>
                                    <p className="mt-1 line-clamp-2 text-[10px] text-(--lp-text-muted)">{profile.description}</p>
                                    <div
                                        className={`mt-3 flex gap-1.5 ${
                                            themeForm.data.hero_layout === 'banner' ? 'justify-center' : ''
                                        }`}
                                    >
                                        <span className="rounded-lg bg-(--lp-accent) px-2.5 py-1 text-[10px] font-bold text-(--lp-accent-fg)">
                                            {hero.primary_cta_text}
                                        </span>
                                        <span className="rounded-lg border border-(--lp-border) bg-(--lp-surface) px-2.5 py-1 text-[10px] font-medium text-(--lp-text)">
                                            Cek Jadwal
                                        </span>
                                    </div>

                                    {themeForm.data.sections.show_stats && (
                                        <div
                                            className={`mt-3 grid grid-cols-3 gap-2 border-t border-(--lp-border) pt-2.5 text-[10px] ${
                                                themeForm.data.hero_layout === 'banner' ? 'mx-auto max-w-xs' : ''
                                            }`}
                                        >
                                            <div>
                                                <p className="font-serif font-bold text-(--lp-accent-text)">{hero.rating_value}</p>
                                                <p className="text-[9px] text-(--lp-text-muted)">{hero.rating_label}</p>
                                            </div>
                                            <div>
                                                <p className="font-serif font-bold">3</p>
                                                <p className="text-[9px] text-(--lp-text-muted)">Kapster</p>
                                            </div>
                                            <div>
                                                <p className="font-serif font-bold">8</p>
                                                <p className="text-[9px] text-(--lp-text-muted)">Hari Ini</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Mini Active Sections Indicator */}
                                <div className="space-y-2 p-3.5 text-[10px]">
                                    {themeForm.data.sections.show_booking_flow && (
                                        <div className="rounded-lg border border-(--lp-border) bg-(--lp-surface) px-3 py-2">
                                            <span className="font-semibold text-(--lp-accent-text)">Alur Booking</span>
                                            <span className="ml-2 text-(--lp-text-muted)">1. Pilih · 2. Kunci Slot · 3. Datang</span>
                                        </div>
                                    )}
                                    {themeForm.data.sections.show_barbers && (
                                        <div className="rounded-lg border border-(--lp-border) bg-(--lp-surface-muted) px-3 py-2">
                                            <span className="font-semibold">Tim Kapster</span>
                                            <span className="ml-2 text-(--lp-text-muted)">Grid kartu kapster aktif</span>
                                        </div>
                                    )}
                                    {themeForm.data.sections.show_gallery && (
                                        <div className="rounded-lg border border-(--lp-border) bg-(--lp-surface) px-3 py-2">
                                            <span className="font-semibold">Galeri Gaya</span>
                                            <span className="ml-2 text-(--lp-text-muted)">{gallery.length} item</span>
                                        </div>
                                    )}
                                    {themeForm.data.sections.show_testimonials && (
                                        <div className="rounded-lg border border-(--lp-border) bg-(--lp-surface) px-3 py-2">
                                            <span className="font-semibold">Testimoni</span>
                                            <span className="ml-2 text-(--lp-text-muted)">{testimonials.length} ulasan</span>
                                        </div>
                                    )}
                                    {themeForm.data.sections.show_schedule_cta && (
                                        <div className="rounded-lg border border-(--lp-accent-border) bg-(--lp-accent-soft) px-3 py-2 font-semibold text-(--lp-accent-text)">
                                            CTA Cek Jadwal Aktif
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            )}

            {/* TAB 3: KAPSTER */}
            {activeTab === 'barbers' && (
                <div className="space-y-6">
                    <form
                        onSubmit={submitSectionCopy}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="font-serif text-lg font-bold text-stone-100">Judul Section Kapster</h2>
                                <p className="text-xs text-zinc-400">
                                    Sesuaikan label, judul utama, dan subjudul pada bagian Tim Kapster di landing page.
                                </p>
                            </div>
                            <button
                                type="submit"
                                disabled={sectionCopyForm.processing}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                <Save className="size-3.5" />
                                Simpan Teks Section
                            </button>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Label Atas (Eyebrow)</label>
                                <input
                                    type="text"
                                    value={sectionCopyForm.data.barbers_eyebrow}
                                    onChange={(e) => sectionCopyForm.setData('barbers_eyebrow', e.target.value)}
                                    placeholder="Master Craftsmen"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Judul Utama</label>
                                <input
                                    type="text"
                                    required
                                    value={sectionCopyForm.data.barbers_title}
                                    onChange={(e) => sectionCopyForm.setData('barbers_title', e.target.value)}
                                    placeholder="Pilih Kapster Favorit Anda"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Subjudul</label>
                                <input
                                    type="text"
                                    value={sectionCopyForm.data.barbers_subtitle}
                                    onChange={(e) => sectionCopyForm.setData('barbers_subtitle', e.target.value)}
                                    placeholder="Klik kapster untuk booking via WA"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                        </div>
                    </form>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="font-serif text-lg font-bold text-stone-100">Foto & Profil Kapster</h2>
                            <p className="text-xs text-zinc-400">
                                Upload foto profil masing-masing kapster agar tampil lebih menarik di landing page.
                            </p>
                        </div>
                        <Link
                            href="/admin/barbers"
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-stone-200 transition hover:border-amber-500/50 hover:text-amber-300"
                        >
                            <Plus className="size-3.5" />
                            Tambah / Kelola Semua Kapster
                        </Link>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {barbers.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70"
                            >
                                <div>
                                    {item.photo_url ? (
                                        <img
                                            src={item.photo_url}
                                            alt={item.name}
                                            className="aspect-4/3 w-full border-b border-zinc-800 object-cover"
                                        />
                                    ) : (
                                        <div className="flex aspect-4/3 w-full flex-col items-center justify-center gap-2 border-b border-zinc-800 bg-zinc-950/70 text-zinc-500">
                                            <span className="flex size-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 font-serif text-2xl font-bold text-amber-400">
                                                {item.name.slice(0, 1)}
                                            </span>
                                            <span className="text-[11px]">Belum ada foto</span>
                                        </div>
                                    )}
                                    <div className="p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="truncate font-serif text-lg font-bold text-stone-100">
                                                {item.name}
                                            </h3>
                                            <span
                                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                                    item.is_active
                                                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                                        : 'border-zinc-700 bg-zinc-800 text-zinc-400'
                                                }`}
                                            >
                                                {item.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                        <p className="text-xs font-medium text-amber-400">{item.role}</p>
                                        <p className="mt-2 text-xs text-zinc-400">
                                            {item.specialty || 'Classic & Modern Cut'} · {item.experience}
                                        </p>
                                    </div>
                                </div>

                                <div className="border-t border-zinc-800 px-5 py-3">
                                    <button
                                        type="button"
                                        onClick={() => openEditBarber(item)}
                                        className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-zinc-950"
                                    >
                                        <Upload className="size-3.5" />
                                        Edit & Upload Foto
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 4: GALERI GAYA */}
            {activeTab === 'gallery' && (
                <div className="space-y-6">
                    <form
                        onSubmit={submitSectionCopy}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="font-serif text-lg font-bold text-stone-100">Judul Section Inspirasi Gaya</h2>
                                <p className="text-xs text-zinc-400">
                                    Kustomisasi judul dan subjudul bagian Galeri / Inspirasi Gaya di landing page.
                                </p>
                            </div>
                            <button
                                type="submit"
                                disabled={sectionCopyForm.processing}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                <Save className="size-3.5" />
                                Simpan Teks Section
                            </button>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Label Atas (Eyebrow)</label>
                                <input
                                    type="text"
                                    value={sectionCopyForm.data.gallery_eyebrow}
                                    onChange={(e) => sectionCopyForm.setData('gallery_eyebrow', e.target.value)}
                                    placeholder="Signature Styles"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Judul Utama</label>
                                <input
                                    type="text"
                                    required
                                    value={sectionCopyForm.data.gallery_title}
                                    onChange={(e) => sectionCopyForm.setData('gallery_title', e.target.value)}
                                    placeholder="Inspirasi Gaya & Testimoni"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Subjudul (Opsional)</label>
                                <input
                                    type="text"
                                    value={sectionCopyForm.data.gallery_subtitle}
                                    onChange={(e) => sectionCopyForm.setData('gallery_subtitle', e.target.value)}
                                    placeholder="Lihat berbagai model potongan rambut..."
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>
                        </div>
                    </form>

                    <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <form
                            onSubmit={submitCreateGallery}
                            className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6"
                        >
                            <h2 className="font-serif text-lg font-bold text-stone-100">Tambah Item Galeri</h2>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Judul Gaya</label>
                                <input
                                    type="text"
                                    required
                                    value={galleryCreateForm.data.title}
                                    onChange={(e) => galleryCreateForm.setData('title', e.target.value)}
                                    placeholder="Contoh: Low Taper Fade"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">Kategori</label>
                                    <input
                                        type="text"
                                        required
                                        value={galleryCreateForm.data.category}
                                        onChange={(e) => galleryCreateForm.setData('category', e.target.value)}
                                        placeholder="Fade & Taper"
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs text-zinc-400">Durasi</label>
                                    <input
                                        type="text"
                                        required
                                        value={galleryCreateForm.data.duration}
                                        onChange={(e) => galleryCreateForm.setData('duration', e.target.value)}
                                        placeholder="45 mnt"
                                        className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Deskripsi Singkat</label>
                                <textarea
                                    rows={3}
                                    required
                                    value={galleryCreateForm.data.caption}
                                    onChange={(e) => galleryCreateForm.setData('caption', e.target.value)}
                                    placeholder="Penjelasan singkat potongan rambut..."
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Foto (Opsional, maks 4 MB)</label>
                                {galleryCreatePreview && (
                                    <img
                                        src={galleryCreatePreview}
                                        alt="Preview"
                                        className="mb-2 aspect-4/3 w-full rounded-xl border border-zinc-800 object-cover"
                                    />
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => galleryCreateForm.setData('image', e.target.files?.[0] ?? null)}
                                    className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                                />
                                {galleryCreateForm.errors.image && (
                                    <p className="mt-1 text-xs text-rose-400">{galleryCreateForm.errors.image}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={galleryCreateForm.processing}
                                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                <Plus className="size-4" />
                                Tambah ke Galeri
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-8">
                        {gallery.length === 0 ? (
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center text-sm text-zinc-400">
                                Belum ada item galeri. Tambahkan inspirasi gaya di formulir sebelah kiri.
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {gallery.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70"
                                    >
                                        <div>
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.title}
                                                    className="aspect-4/3 w-full border-b border-zinc-800 object-cover"
                                                />
                                            ) : (
                                                <div className="flex aspect-4/3 w-full items-center justify-center border-b border-zinc-800 bg-zinc-950/60 text-xs text-zinc-500">
                                                    Belum ada gambar (klik Edit untuk upload)
                                                </div>
                                            )}
                                            <div className="p-5">
                                                <div className="flex items-center justify-between text-[11px] text-amber-400">
                                                    <span className="font-semibold uppercase tracking-wider">{item.category}</span>
                                                    <span className="text-zinc-500">{item.duration}</span>
                                                </div>
                                                <h3 className="mt-2 font-serif text-lg font-bold text-stone-100">{item.title}</h3>
                                                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.caption}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 border-t border-zinc-800 px-5 py-3">
                                            <button
                                                type="button"
                                                onClick={() => openEditGallery(item)}
                                                className="inline-flex min-h-9 grow items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs font-medium text-stone-200 hover:border-amber-500/50"
                                            >
                                                <Pencil className="size-3.5" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteGallery(item)}
                                                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                </div>
            )}

            {/* TAB 4: TESTIMONI */}
            {activeTab === 'testimonials' && (
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <form
                            onSubmit={submitCreateTestimonial}
                            className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6"
                        >
                            <h2 className="font-serif text-lg font-bold text-stone-100">Tambah Testimoni</h2>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Nama Pelanggan</label>
                                <input
                                    type="text"
                                    required
                                    value={testimonialCreateForm.data.name}
                                    onChange={(e) => testimonialCreateForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Arif Rahman"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Profesi / Keterangan</label>
                                <input
                                    type="text"
                                    required
                                    value={testimonialCreateForm.data.role}
                                    onChange={(e) => testimonialCreateForm.setData('role', e.target.value)}
                                    placeholder="Pelanggan Rutin"
                                    className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Rating</label>
                                <div className="flex gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => testimonialCreateForm.setData('rating', star)}
                                            className={`flex size-9 items-center justify-center rounded-lg border transition ${
                                                star <= testimonialCreateForm.data.rating
                                                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                                                    : 'border-zinc-700 bg-zinc-950 text-zinc-600'
                                            }`}
                                        >
                                            <Star className="size-4 fill-current" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-zinc-400">Ulasan</label>
                                <textarea
                                    rows={3}
                                    required
                                    value={testimonialCreateForm.data.quote}
                                    onChange={(e) => testimonialCreateForm.setData('quote', e.target.value)}
                                    placeholder="Tulis testimoni pelanggan..."
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={testimonialCreateForm.processing}
                                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60"
                            >
                                <Plus className="size-4" />
                                Tambah Testimoni
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-8">
                        {testimonials.length === 0 ? (
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center text-sm text-zinc-400">
                                Belum ada testimoni. Tambahkan ulasan klien di sebelah kiri.
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {testimonials.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5"
                                    >
                                        <div>
                                            <div className="flex items-center gap-1 text-amber-400">
                                                {Array.from({ length: item.rating }).map((_, idx) => (
                                                    <Star key={idx} className="size-3.5 fill-amber-400" />
                                                ))}
                                            </div>
                                            <p className="mt-3 text-sm leading-relaxed text-zinc-300">“{item.quote}”</p>
                                            <div className="mt-4 border-t border-zinc-800 pt-3">
                                                <p className="text-sm font-semibold text-stone-100">{item.name}</p>
                                                <p className="text-xs text-zinc-500">{item.role}</p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center gap-2 border-t border-zinc-800 pt-3">
                                            <button
                                                type="button"
                                                onClick={() => openEditTestimonial(item)}
                                                className="inline-flex min-h-9 grow items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs font-medium text-stone-200 hover:border-amber-500/50"
                                            >
                                                <Pencil className="size-3.5" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteTestimonial(item)}
                                                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Edit Barber Dialog */}
            <Dialog open={editingBarber !== null} onOpenChange={(open) => !open && setEditingBarber(null)}>
                <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">Edit Kapster & Foto</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitEditBarber} className="mt-2 space-y-3">
                        {(barberPhotoPreview || (editingBarber?.photo_url && !barberEditForm.data.remove_photo)) && (
                            <img
                                src={barberPhotoPreview ?? editingBarber?.photo_url ?? ''}
                                alt={editingBarber?.name ?? 'Foto kapster'}
                                className="aspect-4/3 w-full rounded-xl border border-zinc-800 object-cover"
                            />
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                barberEditForm.setData('photo', file);
                                if (file) barberEditForm.setData('remove_photo', false);
                            }}
                            className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                        />
                        {editingBarber?.photo_url && (
                            <label className="flex items-center gap-2 text-xs text-zinc-400">
                                <input
                                    type="checkbox"
                                    checked={barberEditForm.data.remove_photo}
                                    onChange={(e) => barberEditForm.setData('remove_photo', e.target.checked)}
                                    className="rounded border-zinc-600 bg-zinc-950"
                                />
                                Hapus foto saat ini
                            </label>
                        )}
                        <input
                            type="text"
                            required
                            value={barberEditForm.data.name}
                            onChange={(e) => barberEditForm.setData('name', e.target.value)}
                            placeholder="Nama kapster"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <input
                            type="text"
                            required
                            value={barberEditForm.data.role}
                            onChange={(e) => barberEditForm.setData('role', e.target.value)}
                            placeholder="Jabatan"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <input
                            type="text"
                            value={barberEditForm.data.specialty}
                            onChange={(e) => barberEditForm.setData('specialty', e.target.value)}
                            placeholder="Spesialisasi"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="text"
                                required
                                value={barberEditForm.data.experience}
                                onChange={(e) => barberEditForm.setData('experience', e.target.value)}
                                placeholder="Pengalaman"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                            <input
                                type="text"
                                required
                                value={barberEditForm.data.work_days}
                                onChange={(e) => barberEditForm.setData('work_days', e.target.value)}
                                placeholder="Hari kerja"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={barberEditForm.processing}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-zinc-950 hover:bg-amber-400"
                        >
                            Simpan Perubahan
                        </button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Gallery Dialog */}
            <Dialog open={editingGallery !== null} onOpenChange={(open) => !open && setEditingGallery(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">Edit Item Galeri</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitEditGallery} className="mt-2 space-y-3">
                        {(galleryEditPreview || (editingGallery?.image_url && !galleryEditForm.data.remove_image)) && (
                            <img
                                src={galleryEditPreview ?? editingGallery?.image_url ?? ''}
                                alt={editingGallery?.title ?? 'Preview galeri'}
                                className="aspect-4/3 w-full rounded-xl border border-zinc-800 object-cover"
                            />
                        )}
                        <input
                            type="text"
                            required
                            value={galleryEditForm.data.title}
                            onChange={(e) => galleryEditForm.setData('title', e.target.value)}
                            placeholder="Judul gaya"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="text"
                                required
                                value={galleryEditForm.data.category}
                                onChange={(e) => galleryEditForm.setData('category', e.target.value)}
                                placeholder="Kategori"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                            <input
                                type="text"
                                required
                                value={galleryEditForm.data.duration}
                                onChange={(e) => galleryEditForm.setData('duration', e.target.value)}
                                placeholder="Durasi"
                                className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                            />
                        </div>
                        <textarea
                            rows={3}
                            required
                            value={galleryEditForm.data.caption}
                            onChange={(e) => galleryEditForm.setData('caption', e.target.value)}
                            placeholder="Deskripsi"
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                galleryEditForm.setData('image', file);
                                if (file) galleryEditForm.setData('remove_image', false);
                            }}
                            className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-500/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-amber-300"
                        />
                        {editingGallery?.image_url && (
                            <label className="flex items-center gap-2 text-xs text-zinc-400">
                                <input
                                    type="checkbox"
                                    checked={galleryEditForm.data.remove_image}
                                    onChange={(e) => galleryEditForm.setData('remove_image', e.target.checked)}
                                    className="rounded border-zinc-600 bg-zinc-950"
                                />
                                Hapus foto saat ini
                            </label>
                        )}
                        <button
                            type="submit"
                            disabled={galleryEditForm.processing}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-zinc-950 hover:bg-amber-400"
                        >
                            Simpan Perubahan
                        </button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Testimonial Dialog */}
            <Dialog open={editingTestimonial !== null} onOpenChange={(open) => !open && setEditingTestimonial(null)}>
                <DialogContent className="border-zinc-800 bg-zinc-900 text-stone-100">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-xl text-stone-100">Edit Testimoni</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitEditTestimonial} className="mt-2 space-y-3">
                        <input
                            type="text"
                            required
                            value={testimonialEditForm.data.name}
                            onChange={(e) => testimonialEditForm.setData('name', e.target.value)}
                            placeholder="Nama pelanggan"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <input
                            type="text"
                            required
                            value={testimonialEditForm.data.role}
                            onChange={(e) => testimonialEditForm.setData('role', e.target.value)}
                            placeholder="Profesi / keterangan"
                            className="min-h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => testimonialEditForm.setData('rating', star)}
                                    className={`flex size-9 items-center justify-center rounded-lg border transition ${
                                        star <= testimonialEditForm.data.rating
                                            ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                                            : 'border-zinc-700 bg-zinc-950 text-zinc-600'
                                    }`}
                                >
                                    <Star className="size-4 fill-current" />
                                </button>
                            ))}
                        </div>
                        <textarea
                            rows={3}
                            required
                            value={testimonialEditForm.data.quote}
                            onChange={(e) => testimonialEditForm.setData('quote', e.target.value)}
                            placeholder="Ulasan"
                            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-stone-100"
                        />
                        <button
                            type="submit"
                            disabled={testimonialEditForm.processing}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-zinc-950 hover:bg-amber-400"
                        >
                            Simpan Perubahan
                        </button>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
