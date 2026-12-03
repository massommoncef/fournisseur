import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Bloc d'information bien délimité : en-tête avec icône, titre et actions, puis contenu.
 * L'identifiant sert d'ancre aux onglets de la page (défilement doux).
 */
export function SectionCard({
    id,
    icon: Icon,
    title,
    description,
    actions,
    tone = 'default',
    className,
    bodyClassName,
    delay,
    children,
}: {
    id?: string;
    icon: LucideIcon;
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    tone?: 'default' | 'success' | 'warning';
    className?: string;
    bodyClassName?: string;
    delay?: number;
    children: ReactNode;
}) {
    return (
        <section
            id={id}
            aria-labelledby={id ? `${id}-title` : undefined}
            className={cn(
                'rise scroll-mt-36 overflow-hidden rounded-lg border bg-card shadow-sm',
                tone === 'success' &&
                    'border-emerald-300 dark:border-emerald-800',
                tone === 'warning' && 'border-amber-300 dark:border-amber-800',
                className,
            )}
            style={delay ? { animationDelay: `${delay}ms` } : undefined}
        >
            <header
                className={cn(
                    'flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5',
                    tone === 'default' && 'bg-muted/50',
                    tone === 'success' &&
                        'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/60',
                    tone === 'warning' &&
                        'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/60',
                )}
            >
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        className={cn(
                            'grid size-9 shrink-0 place-items-center rounded-md',
                            tone === 'default' &&
                                'bg-strong text-strong-accent',
                            tone === 'success' &&
                                'bg-emerald-600 text-white dark:bg-emerald-500',
                            tone === 'warning' &&
                                'bg-amber-500 text-white dark:bg-amber-600',
                        )}
                    >
                        <Icon className="size-4.5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                        <h2
                            id={id ? `${id}-title` : undefined}
                            className="text-base leading-tight font-bold text-ink dark:text-white"
                        >
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                </div>
                {actions && (
                    <div className="flex flex-wrap items-center gap-2">
                        {actions}
                    </div>
                )}
            </header>
            <div className={cn('p-5', bodyClassName)}>{children}</div>
        </section>
    );
}

/**
 * Une information de la fiche dans sa propre case : libellé en petites capitales, valeur bien lisible.
 */
export function InfoTile({
    icon: Icon,
    label,
    value,
    href,
    mono,
    className,
}: {
    icon?: LucideIcon;
    label: string;
    value?: ReactNode;
    href?: string;
    mono?: boolean;
    className?: string;
}) {
    const empty = value === null || value === undefined || value === '';

    return (
        <div
            className={cn(
                'min-w-0 rounded-md border bg-background px-3.5 py-3 transition-colors hover:border-ink/30 dark:hover:border-white/30',
                className,
            )}
        >
            <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {Icon && <Icon className="size-3.5" aria-hidden />}
                {label}
            </dt>
            <dd
                className={cn(
                    'mt-1 text-sm font-medium break-words text-foreground',
                    mono && 'font-mono tracking-tight',
                )}
            >
                {empty ? (
                    <span className="font-normal text-muted-foreground italic">
                        Non renseigné
                    </span>
                ) : href ? (
                    <a
                        href={href}
                        className="underline decoration-brand decoration-2 underline-offset-4 hover:decoration-ink dark:hover:decoration-white"
                    >
                        {value}
                    </a>
                ) : (
                    value
                )}
            </dd>
        </div>
    );
}

/**
 * Petit indicateur chiffré pour un résumé (nombre de consultations, d'offres...).
 */
export function MiniStat({
    label,
    value,
    tone = 'default',
}: {
    label: string;
    value: ReactNode;
    tone?: 'default' | 'success' | 'warning';
}) {
    return (
        <div
            className={cn(
                'rounded-md border px-4 py-3',
                tone === 'default' && 'bg-background',
                tone === 'success' &&
                    'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/50',
                tone === 'warning' &&
                    'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/50',
            )}
        >
            <div className="font-display text-2xl font-bold text-ink tabular-nums dark:text-white">
                {value}
            </div>
            <div className="text-xs text-muted-foreground">{label}</div>
        </div>
    );
}

/**
 * En-tête et cellules de tableau homogènes dans toutes les sections.
 */
export const tableHead =
    'bg-muted/40 text-left text-[11px] font-semibold tracking-wider text-muted-foreground uppercase';
export const th = 'px-4 py-2.5 font-semibold';
export const td = 'px-4 py-3 align-middle';
