import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Plus,
    RotateCcw,
    Search,
    SearchX,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { DomainBadges } from '@/components/domain-badges';
import { NativeSelect } from '@/components/form-controls';
import { Highlight } from '@/components/highlight';
import { pageContainer, PageHero } from '@/components/page-hero';
import { Pagination } from '@/components/pagination';
import { tableHead } from '@/components/section-card';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useLiveSearch } from '@/hooks/use-live-search';
import { formatAmount } from '@/lib/format';
import { cn } from '@/lib/utils';
import { create, index, show } from '@/routes/suppliers';
import type { Option, Paginated, SupplierRow } from '@/types/suppliers';

type Filters = {
    search?: string;
    status?: string;
    domain?: string;
    lot?: string;
    wilaya?: string;
    documents?: string;
    sort?: string;
};

type Props = {
    suppliers: Paginated<SupplierRow>;
    filters: Filters;
    statuses: Option[];
    statusCounts: Record<string, number>;
    domains: Option[];
    lots: Option[];
    wilayas: string[];
};

const documentOptions: Option[] = [
    { value: 'attention', label: 'À renouveler (expirés ou bientôt)' },
    { value: 'ok', label: 'À jour' },
];

const sortOptions: Option[] = [
    { value: 'name', label: 'Raison sociale (A → Z)' },
    { value: 'code', label: 'Numéro fournisseur' },
    { value: 'amount', label: 'Montant des engagements (décroissant)' },
    { value: 'recent', label: 'Ajoutés récemment' },
];

/** Lots affichés d'office ; au-delà, « + N autres » déplie la liste pour garder des lignes courtes. */
const VISIBLE_LOTS = 3;

function LotChips({ lots }: { lots: string[] }) {
    const [expanded, setExpanded] = useState(false);

    if (lots.length === 0) {
        return null;
    }

    const hidden = lots.length - VISIBLE_LOTS;
    const shown = expanded || hidden <= 0 ? lots : lots.slice(0, VISIBLE_LOTS);

    return (
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
            {shown.map((lot) => (
                <span
                    key={lot}
                    className="rounded-sm border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                    {lot}
                </span>
            ))}
            {hidden > 0 && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                    className="rounded-sm px-1.5 py-0.5 text-[11px] font-semibold text-ink underline-offset-2 hover:underline dark:text-white"
                >
                    {expanded
                        ? 'Réduire'
                        : `+ ${hidden} autre${hidden > 1 ? 's' : ''} lot${hidden > 1 ? 's' : ''}`}
                </button>
            )}
        </div>
    );
}

function FilterSelect({
    id,
    label,
    ...props
}: React.ComponentProps<typeof NativeSelect> & { id: string; label: string }) {
    return (
        <div className="grid gap-1.5">
            <label
                htmlFor={id}
                className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
            >
                {label}
            </label>
            <NativeSelect id={id} className="h-10 bg-background" {...props} />
        </div>
    );
}

export default function SuppliersIndex({
    suppliers,
    filters,
    statuses,
    statusCounts,
    domains,
    lots,
    wilayas,
}: Props) {
    const { auth } = usePage().props;
    const { search, setSearch, visit, reset, loading } = useLiveSearch(
        index.url(),
        filters,
    );

    const wilayaOptions = wilayas.map((wilaya) => ({
        value: wilaya,
        label: wilaya,
    }));
    const totalAll = Object.values(statusCounts).reduce(
        (sum, count) => sum + count,
        0,
    );

    const labelOf = (options: Option[], value?: string) =>
        options.find((option) => option.value === value)?.label ?? value;

    // Filtres actifs, chacun retirable d'un clic.
    const chips = [
        filters.search && {
            key: 'search',
            label: `« ${filters.search} »`,
        },
        filters.domain && {
            key: 'domain',
            label: `Domaine : ${labelOf(domains, filters.domain)}`,
        },
        filters.lot && {
            key: 'lot',
            label: `Lot : ${labelOf(lots, filters.lot)}`,
        },
        filters.wilaya && {
            key: 'wilaya',
            label: `Wilaya : ${filters.wilaya}`,
        },
        filters.documents && {
            key: 'documents',
            label: `Documents : ${labelOf(documentOptions, filters.documents)}`,
        },
        filters.status && {
            key: 'status',
            label: `Statut : ${labelOf(statuses, filters.status)}`,
        },
    ].filter(Boolean) as { key: keyof Filters; label: string }[];

    const removeChip = (key: keyof Filters) => {
        if (key === 'search') {
            setSearch('');
            visit({ search: '' });

            return;
        }

        visit({ [key]: '' });
    };

    return (
        <>
            <Head title="Fournisseurs" />

            <PageHero
                eyebrow="Référentiel"
                title="Fichier fournisseurs"
                description="Recherchez un fournisseur, puis affinez par domaine de travail, lot, wilaya, état des documents ou statut."
                actions={
                    auth.can.manageSuppliers && (
                        <Button size="lg" asChild>
                            <Link href={create()}>
                                <Plus />
                                Nouveau fournisseur
                            </Link>
                        </Button>
                    )
                }
            />

            <div className={`${pageContainer} flex flex-col gap-5 py-8`}>
                <div className="rise overflow-hidden rounded-lg border bg-card shadow-sm">
                    <div className="grid gap-4 p-4 md:p-5">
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
                                placeholder="Nom, numéro, NIF, NIS, registre de commerce, contact, domaine ou wilaya"
                                aria-label="Rechercher un fournisseur"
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
                                        className="rounded-sm text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        <X className="size-5" aria-hidden />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                            <FilterSelect
                                id="filter-domain"
                                label="Domaine de travail"
                                placeholder="Tous les domaines"
                                value={filters.domain ?? ''}
                                onChange={(event) =>
                                    visit({ domain: event.target.value })
                                }
                                options={domains}
                            />
                            <FilterSelect
                                id="filter-lot"
                                label="Lot"
                                placeholder="Tous les lots"
                                value={filters.lot ?? ''}
                                onChange={(event) =>
                                    visit({ lot: event.target.value })
                                }
                                options={lots}
                            />
                            <FilterSelect
                                id="filter-wilaya"
                                label="Wilaya"
                                placeholder="Toutes les wilayas"
                                value={filters.wilaya ?? ''}
                                onChange={(event) =>
                                    visit({ wilaya: event.target.value })
                                }
                                options={wilayaOptions}
                            />
                            <FilterSelect
                                id="filter-documents"
                                label="Documents"
                                placeholder="Tous"
                                value={filters.documents ?? ''}
                                onChange={(event) =>
                                    visit({ documents: event.target.value })
                                }
                                options={documentOptions}
                            />
                            <FilterSelect
                                id="filter-sort"
                                label="Trier par"
                                value={filters.sort ?? 'name'}
                                onChange={(event) =>
                                    visit({
                                        sort:
                                            event.target.value === 'name'
                                                ? ''
                                                : event.target.value,
                                    })
                                }
                                options={sortOptions}
                            />
                        </div>
                    </div>

                    <div
                        className="flex flex-wrap items-center gap-2 border-t bg-muted/40 px-4 py-3 md:px-5"
                        role="group"
                        aria-label="Filtrer par statut"
                    >
                        {[{ value: '', label: 'Tous' }, ...statuses].map(
                            (status) => {
                                const active =
                                    (filters.status ?? '') === status.value;
                                const count =
                                    status.value === ''
                                        ? totalAll
                                        : (statusCounts[status.value] ?? 0);

                                return (
                                    <button
                                        key={status.value}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() =>
                                            visit({ status: status.value })
                                        }
                                        className={cn(
                                            'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all',
                                            active
                                                ? 'border-strong bg-strong text-on-strong shadow-sm'
                                                : 'bg-background hover:border-ink/40 hover:bg-brand-soft dark:hover:bg-white/5',
                                        )}
                                    >
                                        {status.label}
                                        <span
                                            className={cn(
                                                'rounded-full px-1.5 text-xs tabular-nums',
                                                active
                                                    ? 'bg-strong-accent text-strong'
                                                    : 'bg-muted text-muted-foreground',
                                            )}
                                        >
                                            {count}
                                        </span>
                                    </button>
                                );
                            },
                        )}
                    </div>
                </div>

                <div
                    className="rise flex flex-wrap items-center gap-2"
                    style={{ animationDelay: '60ms' }}
                >
                    <p
                        className="mr-2 text-sm font-semibold text-ink dark:text-white"
                        aria-live="polite"
                    >
                        {suppliers.total} fournisseur
                        {suppliers.total > 1 ? 's' : ''}
                    </p>
                    {chips.map((chip) => (
                        <button
                            key={chip.key}
                            type="button"
                            onClick={() => removeChip(chip.key)}
                            className="group inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-brand-soft py-1 pr-2 pl-3 text-xs font-medium text-ink transition-colors hover:border-ink/40 dark:border-white/15 dark:bg-white/5 dark:text-white"
                            aria-label={`Retirer le filtre ${chip.label}`}
                        >
                            {chip.label}
                            <X
                                className="size-3.5 opacity-60 group-hover:opacity-100"
                                aria-hidden
                            />
                        </button>
                    ))}
                    {(chips.length > 0 || filters.sort) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={reset}
                            className="text-muted-foreground"
                        >
                            <RotateCcw />
                            Réinitialiser
                        </Button>
                    )}
                </div>

                <div
                    className={cn(
                        'rise overflow-x-auto rounded-lg border bg-card shadow-sm transition-opacity',
                        loading && 'opacity-60',
                    )}
                    style={{ animationDelay: '100ms' }}
                    aria-busy={loading}
                >
                    <table className="w-full text-sm">
                        <thead className={tableHead}>
                            <tr className="border-b">
                                <th className="px-5 py-3 font-semibold">
                                    Fournisseur
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    Domaine de travail
                                </th>
                                <th className="px-5 py-3 font-semibold">NIF</th>
                                <th className="px-5 py-3 font-semibold">
                                    Wilaya
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    Statut
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    Documents
                                </th>
                                <th className="px-5 py-3 text-right font-semibold">
                                    Montant des engagements
                                </th>
                                <th className="w-10 px-3 py-3">
                                    <span className="sr-only">Ouvrir</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {suppliers.data.map((supplier, position) => (
                                <tr
                                    key={supplier.id}
                                    onClick={() =>
                                        router.visit(show.url(supplier.id))
                                    }
                                    className="row-link rise cursor-pointer border-b last:border-0"
                                    style={{
                                        animationDelay: `${position * 35}ms`,
                                    }}
                                >
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-baseline gap-2">
                                            {supplier.code && (
                                                <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                                    <Highlight
                                                        text={supplier.code}
                                                        query={filters.search}
                                                    />
                                                </span>
                                            )}
                                            <Link
                                                href={show(supplier.id)}
                                                className="font-display font-bold text-ink dark:text-white"
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                            >
                                                <Highlight
                                                    text={supplier.name}
                                                    query={filters.search}
                                                />
                                            </Link>
                                        </div>
                                        {supplier.activity && (
                                            <div className="mt-0.5 text-xs text-muted-foreground">
                                                <Highlight
                                                    text={supplier.activity}
                                                    query={filters.search}
                                                />
                                            </div>
                                        )}
                                        <LotChips lots={supplier.lots} />
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        <DomainBadges
                                            domains={supplier.domains}
                                        />
                                    </td>
                                    <td className="px-5 py-3.5 font-mono text-xs whitespace-nowrap">
                                        {supplier.tax_id ? (
                                            <Highlight
                                                text={supplier.tax_id}
                                                query={filters.search}
                                            />
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        {supplier.wilaya ? (
                                            <Highlight
                                                text={supplier.wilaya}
                                                query={filters.search}
                                            />
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge
                                            status={supplier.status}
                                            label={supplier.status_label}
                                        />
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        {supplier.attention_documents > 0 ? (
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                <AlertTriangle
                                                    className="size-3.5"
                                                    aria-hidden
                                                />
                                                {supplier.attention_documents} à
                                                renouveler
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                <CheckCircle2
                                                    className="size-3.5 text-emerald-600 dark:text-emerald-400"
                                                    aria-hidden
                                                />
                                                À jour
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-right font-medium whitespace-nowrap tabular-nums">
                                        {formatAmount(supplier.amount)}
                                    </td>
                                    <td className="px-3 py-3.5">
                                        <ArrowRight
                                            className="row-arrow size-4"
                                            aria-hidden
                                        />
                                    </td>
                                </tr>
                            ))}
                            {suppliers.data.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-5 py-14">
                                        <div className="flex flex-col items-center gap-3 text-center">
                                            <span className="grid size-12 place-items-center rounded-full bg-muted">
                                                <SearchX
                                                    className="size-6 text-muted-foreground"
                                                    aria-hidden
                                                />
                                            </span>
                                            <p className="font-semibold text-ink dark:text-white">
                                                Aucun fournisseur ne correspond
                                                à ces critères.
                                            </p>
                                            <p className="max-w-md text-sm text-muted-foreground">
                                                Vérifiez l'orthographe ou
                                                retirez un filtre.
                                            </p>
                                            {chips.length > 0 && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={reset}
                                                >
                                                    <RotateCcw />
                                                    Effacer tous les filtres
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination page={suppliers} />
            </div>
        </>
    );
}

SuppliersIndex.layout = {
    breadcrumbs: [{ title: 'Fichier fournisseurs', href: index() }],
};
