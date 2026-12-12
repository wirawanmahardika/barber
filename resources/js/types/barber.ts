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
}

export interface SharedProps {
    name: string;
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
        } | null;
    };
    barber: BarberProfile;
    flash: {
        success: string | null;
        error: string | null;
        info: string | null;
    };
    [key: string]: unknown;
}

export interface BarberItem {
    id: number;
    name: string;
    role: string;
    specialty: string | null;
    experience: string;
    work_days: string;
    is_active?: boolean;
    bookings_count?: number;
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
