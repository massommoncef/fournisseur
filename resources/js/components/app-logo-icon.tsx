import { cn } from '@/lib/utils';

export default function AppLogoIcon({ className }: { className?: string }) {
    return (
        <img
            src="/images/logo-encc.png"
            alt="Logo ENCC"
            className={cn('rounded-full bg-white object-contain', className)}
        />
    );
}
