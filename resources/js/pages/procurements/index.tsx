import { Head, Link, usePage } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import {
    CompletionDialog,
    ExecutionCell,
    QualityStars,
} from '@/components/execution';
import { NewEngagementDialog } from '@/components/new-engagement-dialog';
import { pageContainer, PageHero } from '@/components/page-hero';
import { Pagination } from '@/components/pagination';
import { tableHead } from '@/components/section-card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useLiveSearch } from '@/hooks/use-live-search';
import { formatAmount, formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { index } from '@/routes/procurements';
import { show } from '@/routes/suppliers';
import type { Option, Paginated, ProcurementRow } from '@/types/suppliers';

type Props = {
    procurements: Paginated<ProcurementRow>;
    filters: { search?: string; type?: string; execution?: string };
    types: Option[];
    executions: Option[];
    qualityLabels: Record<number, string>;
    suppliers: Option[];
    procurementStates: Option[];
};

function Chips({
    label,
    options,
    value,
    onChange,
}: {
    label: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={label}
        >
            <span className="mr-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {label}
            </span>
            {[{ value: '', label: 'Tous' }, ...options].map((option) => {
                const active = value === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all',
                            active
                                ? 'border-strong bg-strong text-on-strong shadow-sm'
                                : 'bg-background hover:border-ink/40 hover:bg-brand-soft dark:hover:bg-white/5',
                        )}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}

export default function ProcurementsIndex({
    procurements,
    filters,
    types,
    executions,
    qualityLabels,
    suppliers,
    procurementStates,
}: Props) {
    const { auth } = usePage().props;
    const { search, setSearch, visit, loading } = useLiveSearch(
        index.url(),
        filters,
    );

    return (
        <>
            <Head title="Commandes & marchés" />

            <PageHero
                eyebrow="Historique des engagements"
                title="Commandes & marchés"
                description="Tous les bons de commande, consultations et marchés passés avec les fournisseurs. À la livraison, « Réceptionner » enregistre la date réelle et l'appréciation, reprises sur la fiche du fournisseur."
                actions={
                    auth.can.manageSuppliers && (
                        <NewEngagementDialog
                            suppliers={suppliers}
                            procurementTypes={types}
                            procurementStates={procurementStates}
                        />
                    )
                }
            />

            <div className={`${pageContainer} flex flex-col gap-5 py-8`}>
                <div className="rise overflow-hidden rounded-lg border bg-card shadow-sm">
                    <div className="p-4 md:p-5">
                        <div className="relative">
                            <Search
                                className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
                                aria-hidden
                            />
                            <Input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Rechercher par référence, objet ou fournisseur"
                                aria-label="Rechercher un engagement"
                                className="h-12 bg-background pr-12 pl-12 text-base [&::-webkit-search-cancel-button]:hidden"
                            />
                            <div className="absolute top-1/2 right-4 flex -translate-y-1/2 items-center gap-2">
                                {loading && (
                                    <Spinner className="text-muted-foreground" />
                                )}
                                {search && (
                                    <button
                                        type="button"
                                        aria-label="Effacer la recherche"
                                        onClick={() => setSearch('')}
                                        className="text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        <X className="size-5" aria-hidden />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-x-8 gap-y-3 border-t bg-muted/40 px-4 py-3 md:px-5">
                        <Chips
                            label="Exécution"
                            options={executions}
                            value={filters.execution ?? ''}
                            onChange={(value) => visit({ execution: value })}
                        />
                        <Chips
                            label="Type"
                            options={types}
                            value={filters.type ?? ''}
                            onChange={(value) => visit({ type: value })}
                        />
                    </div>
                </div>

                <div
                    className={cn(
                        'rise overflow-x-auto rounded-lg border bg-card shadow-sm transition-opacity',
                        loading && 'opacity-60',
                    )}
                    style={{ animationDelay: '100ms' }}
                >
                    <table className="w-full text-sm">
                        <thead className={tableHead}>
                            <tr className="border-b">
                                <th className="px-5 py-3 font-semibold">
                                    Engagement
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    Fournisseur
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    Exécution
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    Qualité
                                </th>
                                <th className="px-5 py-3 text-right font-semibold">
                                    Montant
                                </th>
                                {auth.can.manageSuppliers && (
                                    <th className="px-5 py-3">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {procurements.data.map((procurement, position) => (
                                <tr
                                    key={procurement.id}
                                    className={cn(
                                        'rise border-b align-top transition-colors last:border-0 hover:bg-muted/40',
                                        procurement.timeliness === 'overdue' &&
                                            'bg-amber-50/60 dark:bg-amber-950/20',
                                    )}
                                    style={{
                                        animationDelay: `${position * 35}ms`,
                                    }}
                                >
                                    <td className="min-w-56 px-5 py-3.5">
                                        <div className="font-semibold text-ink dark:text-white">
                                            {procurement.reference}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            <strong>{procurement.type_label}</strong> ·{' '}
                                            {procurement.title}
                                        </div>
                                        <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                                            Le{' '}
                                            {formatDate(procurement.awarded_at)}
                                        </div>
                                    </td>
                                    {/* Largeur fixe : un nom long passe sur deux lignes au lieu d'élargir le tableau. */}
                                    <td className="w-52 max-w-52 px-5 py-3.5 break-words">
                                        {procurement.supplier && (
                                            <Link
                                                href={show(
                                                    procurement.supplier.id,
                                                )}
                                                className="font-display font-bold text-ink hover:underline dark:text-white"
                                            >
                                                {procurement.supplier.name}
                                            </Link>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <ExecutionCell
                                            procurement={procurement}
                                        />
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <QualityStars
                                            value={procurement.quality_rating}
                                            labels={qualityLabels}
                                        />
                                        {procurement.completion_note && (
                                            <div className="mt-1 max-w-56 text-xs text-muted-foreground">
                                                {procurement.completion_note}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-right font-semibold whitespace-nowrap tabular-nums">
                                        {formatAmount(
                                            procurement.amount,
                                            procurement.currency,
                                        )}
                                    </td>
                                    {auth.can.manageSuppliers && (
                                        <td className="px-5 py-3.5 text-right">
                                            {procurement.state !==
                                                'cancelled' && (
                                                <CompletionDialog
                                                    procurement={procurement}
                                                    qualityLabels={
                                                        qualityLabels
                                                    }
                                                />
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {procurements.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-muted-foreground"
                                    >
                                        {filters.search ||
                                        filters.type ||
                                        filters.execution
                                            ? 'Aucun engagement ne correspond à cette recherche.'
                                            : auth.can.manageSuppliers
                                              ? 'Aucun engagement. Ajoutez-en un avec le bouton « Nouvel engagement » ci-dessus, ou depuis la fiche d’un fournisseur.'
                                              : 'Aucun engagement enregistré pour le moment.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination page={procurements} />
            </div>
        </>
    );
}

ProcurementsIndex.layout = {
    breadcrumbs: [{ title: 'Commandes & marchés', href: index() }],
};
