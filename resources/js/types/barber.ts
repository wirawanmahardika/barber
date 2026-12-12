export type LandingTheme = 'dark' | 'light';

export type HeroLayout = 'split' | 'banner';

export interface LandingSections {
    show_stats: boolean;
    show_booking_flow: boolean;
    show_barbers: boolean;
    show_gallery: boolean;
    show_testimonials: boolean;
    show_schedule_cta: boolean;
}

export interface LandingHero {
    badge_text: string;
    primary_cta_text: string;
    secondary_cta_text: string;
    rating_value: string;
    rating_label: string;
    layout: HeroLayout;
}

export interface LandingAppearance {
    theme: LandingTheme;
    sections: LandingSections;
}

export interface LandingSectionCopy {
    barbers_eyebrow: string;
    barbers_title: string;
    barbers_subtitle: string;
    gallery_eyebrow: string;
    gallery_title: string;
    gallery_subtitle: string;
}

export interface GalleryItem {
    id: string;
    title: string;
    category: string;
    duration: string;
    caption: string;
    image_path?: string | null;
    image_url?: string | null;
}

export interface TestimonialItem {
    id: string;
    name: string;
    role: string;
    quote: string;
    rating: number;
}

export interface BarberProfile {
    name: string;
    full_name: string;
    tagline: string;
    description: string;
    whatsapp: string;
    address: string;
    maps_url: string;
    open_time: string;
    close_time: string;
    logo_path?: string | null;
    logo_url?: string | null;
    hero_image_path?: string | null;
    hero_image_url?: string | null;
}

export interface SharedProps {
    name: string;
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role?: 'admin' | 'kapster';
            barber_id?: number | null;
        } | null;
    };
    barber: BarberProfile;
    landing: {
        hero: LandingHero;
        appearance: LandingAppearance;
        section_copy: LandingSectionCopy;
    };
    flash: {
        success: string | null;
        error: string | null;
        info: string | null;
    };
    [key: string]: unknown;
}

export const THEME_PRESETS: Array<{
    id: LandingTheme;
    name: string;
    description: string;
    swatches: [string, string, string];
}> = [
    {
        id: 'dark',
        name: 'Dark Mode',
        description: 'Tampilan gelap elegan dengan aksen emas hangat.',
        swatches: ['#09090b', '#18181b', '#f59e0b'],
    },
    {
        id: 'light',
        name: 'Light Mode',
        description: 'Tampilan terang bersih & minimalis.',
        swatches: ['#fafaf9', '#ffffff', '#b45309'],
    },
];

export interface BarberItem {
    id: number;
    name: string;
    role: string;
    specialty: string | null;
    experience: string;
    work_days: string;
    photo_path?: string | null;
    photo_url?: string | null;
    is_active?: boolean;
    bookings_count?: number;
    login_email?: string | null;
}

export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface BookingItem {
    id: number;
    booking_code: string;
    customer_name: string;
    customer_phone: string;
    barber_id: number;
    barber_name: string;
    booking_date: string;
    booking_date_formatted: string;
    start_time: string;
    end_time: string;
    duration_minutes: number;
    status: BookingStatus;
    status_label: string;
    notes: string;
    whatsapp_url: string;
}

export interface AvailabilitySlot {
    time: string;
    end_time: string;
    available: boolean;
    is_past: boolean;
    is_booked: boolean;
}

export interface RequestedSlotCheck {
    time: string;
    end_time: string;
    available: boolean;
    reason: 'available' | 'booked' | 'outside_hours' | 'past';
    conflict_range: string | null;
}

export interface BarberAvailabilityItem {
    id: number;
    name: string;
    role: string;
    specialty: string | null;
    experience: string;
    work_days: string;
    photo_url: string | null;
    available_count: number;
    booked_count: number;
    booked_ranges: Array<{
        start_time: string;
        end_time: string;
        status_label: string;
    }>;
    slots: AvailabilitySlot[];
    requested_check: RequestedSlotCheck | null;
}

export interface AvailabilityPayload {
    date: string;
    date_formatted: string;
    today_date: string;
    tomorrow_date: string;
    open_time: string;
    close_time: string;
    duration_minutes: number;
    requested_time: string;
    slot_times: string[];
    barbers: BarberAvailabilityItem[];
}

export function statusBadgeStyle(status: string): string {
    switch (status) {
        case 'pending':
            return 'border-zinc-700 bg-zinc-800/80 text-zinc-300';
        case 'confirmed':
            return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
        case 'in_progress':
            return 'border-sky-500/40 bg-sky-500/15 text-sky-300';
        case 'completed':
            return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
        case 'cancelled':
            return 'border-rose-500/40 bg-rose-500/15 text-rose-300';
        default:
            return 'border-zinc-700 bg-zinc-800 text-zinc-300';
    }
}
