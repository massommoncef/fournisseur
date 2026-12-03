import { cn } from '@/lib/utils';

// Une couleur par domaine de travail (libellés « A. Travaux », « B. Services et études », « C. Fournitures »).
const tones: Record<string, string> = {
    A: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
    B: 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
    C: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
};

/**
 * Domaines de travail du fournisseur, déduits de ses lots (remplace l'ancien « fichier » type 1, 2 ou 3).
 */
export function DomainBadges({
    domains,
    className,
}: {
    domains: string[] | null | undefined;
    className?: string;
}) {
    if (!domains || domains.length === 0) {
        return (
            <span
                className={cn(
                    'inline-flex rounded-sm border border-dashed px-1.5 py-0.5 text-xs text-muted-foreground',
                    className,
                )}
            >
                Aucun lot
            </span>
        );
    }

    return (
        <span className={cn('inline-flex flex-wrap gap-1', className)}>
            {domains.map((domain) => (
                <span
                    key={domain}
                    className={cn(
                        'inline-flex items-center rounded-sm border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap',
                        tones[domain.charAt(0)] ?? tones.A,
                    )}
                >
                    {domain}
                </span>
            ))}
        </span>
    );
}
