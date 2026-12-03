import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    MinusCircle,
    XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DocumentValidity, SupplierStatus } from '@/types/suppliers';

const tones = {
    good: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
    warning:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
    critical:
        'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
    neutral: 'border-border bg-muted text-muted-foreground',
};

function Pill({
    icon: Icon,
    tone,
    label,
}: {
    icon: LucideIcon;
    tone: keyof typeof tones;
    label: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                tones[tone],
            )}
        >
            <Icon className="size-3" aria-hidden />
            {label}
        </span>
    );
}

const statusStyles: Record<
    SupplierStatus,
    { icon: LucideIcon; tone: keyof typeof tones }
> = {
    active: { icon: CheckCircle2, tone: 'good' },
    pending: { icon: Clock, tone: 'warning' },
    suspended: { icon: XCircle, tone: 'critical' },
    archived: { icon: MinusCircle, tone: 'neutral' },
};

export function StatusBadge({
    status,
    label,
}: {
    status: SupplierStatus;
    label: string;
}) {
    return <Pill {...statusStyles[status]} label={label} />;
}

const validityStyles: Record<
    DocumentValidity,
    { icon: LucideIcon; tone: keyof typeof tones; label: string }
> = {
    valid: { icon: CheckCircle2, tone: 'good', label: 'Valide' },
    expiring: { icon: AlertTriangle, tone: 'warning', label: 'Expire bientôt' },
    expired: { icon: XCircle, tone: 'critical', label: 'Expiré' },
    permanent: { icon: MinusCircle, tone: 'neutral', label: 'Sans expiration' },
};

export function ValidityBadge({ validity }: { validity: DocumentValidity }) {
    return <Pill {...validityStyles[validity]} />;
}
