import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import type { SharedProps } from '@/types/barber';

export function FlashToaster() {
    const { flash } = usePage<SharedProps>().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
        if (flash?.info) {
            toast.info(flash.info);
        }
    }, [flash?.success, flash?.error, flash?.info]);

    return (
        <Toaster
            position="top-right"
            theme="dark"
            richColors
            toastOptions={{
                className: 'border border-zinc-800 bg-zinc-900 text-stone-100',
            }}
        />
    );
}
