import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    FileCheck2,
    Infinity as Permanent,
    XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    LabelList,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { formatAmount, formatCompactAmount } from '@/lib/format';
import { cn } from '@/lib/utils';
import { show } from '@/routes/suppliers';

/**
 * Graphiques du bas du tableau de bord.
 * Couleurs : variables --viz-* de resources/css/app.css (palette validée pour les daltoniens, clair et sombre).
 * Les 3 types d'engagement gardent toujours la même couleur ; les couleurs d'état (vert, orange, rouge)
 * sont réservées aux délais et aux documents, toujours accompagnées d'une icône et d'un libellé.
 */

type Row = { key: string; label: string; value: number };

export type Analytics = {
    months: Record<string, string | number>[];
    types: { value: string; label: string }[];
    timeliness: Row[];
    quality: { rating: number; label: string; value: number }[];
    average_quality: number | null;
    lots: (Row & { name: string; domain: string | null })[];
    documents: Row[];
};

type TopSupplier = { id: number; name: string; amount: number };

const TYPE_COLORS: Record<string, string> = {
    purchase_order: 'var(--viz-1)',
    consultation: 'var(--viz-2)',
    contract: 'var(--viz-3)',
};

const STATUS: Record<string, { color: string; icon: LucideIcon }> = {
    on_time: { color: 'var(--viz-good)', icon: CheckCircle2 },
    late: { color: 'var(--viz-serious)', icon: Clock },
    overdue: { color: 'var(--viz-critical)', icon: AlertTriangle },
    running: { color: 'var(--viz-neutral)', icon: Clock },
    valid: { color: 'var(--viz-good)', icon: FileCheck2 },
    permanent: { color: 'var(--viz-neutral)', icon: Permanent },
    expiring: { color: 'var(--viz-warning)', icon: AlertTriangle },
    expired: { color: 'var(--viz-critical)', icon: XCircle },
};

const number = (value: number) => value.toLocaleString('fr-FR');
const percent = (part: number, total: number) =>
    total > 0 ? `${Math.round((part / total) * 100)} %` : '—';
const axisTick = { fill: 'var(--viz-ink-2)', fontSize: 12 };

/** Montant court pour un axe : 1 950 000 000 → « 1,95 Mds », 260 000 000 → « 260 M ». */
const axisAmount = (value: number) => {
    if (value >= 1_000_000_000) {
        return `${(value / 1_000_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} Mds`;
    }
    if (value >= 1_000_000) {
        return `${Math.round(value / 1_000_000).toLocaleString('fr-FR')} M`;
    }
    return value >= 1000 ? `${Math.round(value / 1000).toLocaleString('fr-FR')} k` : String(value);
};

/* ------------------------------------------------------------------ éléments communs */

function ChartCard({
    eyebrow,
    title,
    subtitle,
    actions,
    className,
    children,
}: {
    eyebrow: string;
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <article
            className={cn(
                'flex flex-col rounded-lg border bg-card p-5 shadow-sm md:p-6',
                className,
            )}
        >
            <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {eyebrow}
                    </p>
                    <h3 className="mt-1 font-display text-lg leading-snug font-bold text-ink dark:text-white">
                        {title}
                    </h3>
                    {subtitle && (
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {subtitle}
                        </p>
                    )}
                </div>
                {actions}
            </header>
            <div className="flex-1">{children}</div>
        </article>
    );
}

function Swatch({ color }: { color: string }) {
    return (
        <span
            aria-hidden
            className="inline-block size-2.5 shrink-0 rounded-[3px]"
            style={{ background: color }}
        />
    );
}

/** Infobulle commune : titre + une ligne par série (pastille de couleur, libellé, valeur). */
function TooltipCard({
    title,
    rows,
    footer,
}: {
    title: string;
    rows: { color?: string; label: string; value: string }[];
    footer?: { label: string; value: string };
}) {
    return (
        <div className="min-w-48 rounded-md border bg-popover px-3 py-2.5 text-sm text-popover-foreground shadow-lg">
            <p className="mb-1.5 font-semibold">{title}</p>
            <ul className="grid gap-1">
                {rows.map((row) => (
                    <li key={row.label} className="flex items-center gap-2">
                        {row.color && <Swatch color={row.color} />}
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className="ml-auto pl-3 font-semibold tabular-nums">
                            {row.value}
                        </span>
                    </li>
                ))}
            </ul>
            {footer && (
                <p className="mt-1.5 flex border-t pt-1.5 font-semibold">
                    {footer.label}
                    <span className="ml-auto pl-3 tabular-nums">{footer.value}</span>
                </p>
            )}
        </div>
    );
}

/** Légende : pastille (ou icône d'état), libellé, valeur et part. */
function Legend({
    items,
    total,
    format = number,
}: {
    items: (Row & { color: string; icon?: LucideIcon })[];
    total: number;
    format?: (value: number) => string;
}) {
    return (
        <ul className="grid gap-2 text-sm">
            {items.map((item) => (
                <li key={item.key} className="flex items-center gap-2">
                    {item.icon ? (
                        <item.icon
                            className="size-4 shrink-0"
                            style={{ color: item.color }}
                            aria-hidden
                        />
                    ) : (
                        <Swatch color={item.color} />
                    )}
                    <span className="min-w-0 truncate">{item.label}</span>
                    <span className="ml-auto font-semibold tabular-nums">
                        {format(item.value)}
                    </span>
                    <span className="w-11 text-right text-xs text-muted-foreground tabular-nums">
                        {percent(item.value, total)}
                    </span>
                </li>
            ))}
        </ul>
    );
}

/** Anneau avec un chiffre au centre. */
function Donut({
    data,
    center,
    centerLabel,
    format,
}: {
    data: (Row & { color: string })[];
    center: string;
    centerLabel: string;
    format: (value: number) => string;
}) {
    const total = data.reduce((sum, row) => sum + row.value, 0);

    return (
        <div className="relative mx-auto aspect-square w-full max-w-56">
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={data.filter((row) => row.value > 0)}
                        dataKey="value"
                        nameKey="label"
                        innerRadius="68%"
                        outerRadius="100%"
                        paddingAngle={1.5}
                        cornerRadius={4}
                        stroke="var(--card)"
                        strokeWidth={2}
                        startAngle={90}
                        endAngle={-270}
                        isAnimationActive
                    >
                        {data
                            .filter((row) => row.value > 0)
                            .map((row) => (
                                <Cell key={row.key} fill={row.color} />
                            ))}
                    </Pie>
                    <Tooltip
                        cursor={false}
                        content={({ active, payload }) => {
                            const row = payload?.[0]?.payload as (Row & { color: string }) | undefined;

                            return active && row ? (
                                <TooltipCard
                                    title={row.label}
                                    rows={[
                                        { color: row.color, label: 'Valeur', value: format(row.value) },
                                        { label: 'Part', value: percent(row.value, total) },
                                    ]}
                                />
                            ) : null;
                        }}
                    />
                </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold text-ink tabular-nums dark:text-white">
                    {center}
                </span>
                <span className="max-w-28 text-xs text-muted-foreground">
                    {centerLabel}
                </span>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ 1. Évolution mensuelle */

function MonthlyChart({ analytics }: { analytics: Analytics }) {
    const [measure, setMeasure] = useState<'amount' | 'count'>('amount');
    const total = analytics.months.reduce(
        (sum, month) =>
            sum + analytics.types.reduce((s, type) => s + Number(month[`${type.value}_${measure}`] ?? 0), 0),
        0,
    );
    const format = (value: number) =>
        measure === 'amount' ? formatCompactAmount(value) : number(value);
    const lastType = analytics.types.at(-1)?.value;

    return (
        <ChartCard
            className="lg:col-span-2"
            eyebrow="Évolution sur 12 mois"
            title={
                measure === 'amount'
                    ? `${formatCompactAmount(total)} engagés en 12 mois`
                    : `${number(total)} engagements en 12 mois`
            }
            subtitle="Par mois et par type d’engagement, selon la date de l’engagement."
            actions={
                <div className="inline-flex rounded-md border bg-muted/50 p-0.5 text-xs font-semibold" role="group" aria-label="Mesure affichée">
                    {(
                        [
                            ['amount', 'Montant'],
                            ['count', 'Nombre'],
                        ] as const
                    ).map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={measure === value}
                            onClick={() => setMeasure(value)}
                            className={cn(
                                'rounded px-3 py-1.5 transition-colors',
                                measure === value
                                    ? 'bg-card text-ink shadow-sm dark:text-white'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            }
        >
            <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {analytics.types.map((type) => (
                    <li key={type.value} className="flex items-center gap-2">
                        <Swatch color={TYPE_COLORS[type.value]} />
                        {type.label}
                    </li>
                ))}
            </ul>
            <div className="h-72" role="img" aria-label="Engagements par mois et par type sur les 12 derniers mois">
                <ResponsiveContainer>
                    <BarChart data={analytics.months} margin={{ top: 8, right: 4, bottom: 0, left: 4 }} barCategoryGap="28%">
                        <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
                        <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: 'var(--viz-axis)' }} />
                        <YAxis
                            tick={axisTick}
                            tickLine={false}
                            axisLine={false}
                            width={measure === 'amount' ? 58 : 36}
                            allowDecimals={false}
                            tickFormatter={(value: number) =>
                                measure === 'amount' ? axisAmount(value) : number(value)
                            }
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--viz-grid)', opacity: 0.6 }}
                            content={({ active, payload, label }) =>
                                active && payload?.length ? (
                                    <TooltipCard
                                        title={String(label)}
                                        rows={analytics.types.map((type) => ({
                                            color: TYPE_COLORS[type.value],
                                            label: type.label,
                                            value: format(Number(payload[0].payload[`${type.value}_${measure}`] ?? 0)),
                                        }))}
                                        footer={{
                                            label: 'Total',
                                            value: format(
                                                analytics.types.reduce(
                                                    (s, type) => s + Number(payload[0].payload[`${type.value}_${measure}`] ?? 0),
                                                    0,
                                                ),
                                            ),
                                        }}
                                    />
                                ) : null
                            }
                        />
                        {analytics.types.map((type) => (
                            <Bar
                                key={type.value}
                                dataKey={`${type.value}_${measure}`}
                                name={type.label}
                                stackId="engagements"
                                fill={TYPE_COLORS[type.value]}
                                stroke="var(--card)"
                                strokeWidth={1.5}
                                radius={type.value === lastType ? [4, 4, 0, 0] : 0}
                                maxBarSize={34}
                            />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ 2. Répartition par type */

function TypesChart({ engagements }: { engagements: { value: string; label: string; count: number; amount: number }[] }) {
    const data = engagements.map((type) => ({
        key: type.value,
        label: type.label,
        value: type.amount,
        color: TYPE_COLORS[type.value],
    }));
    const total = data.reduce((sum, row) => sum + row.value, 0);
    const main = [...data].sort((a, b) => b.value - a.value)[0];

    return (
        <ChartCard
            eyebrow="Répartition par type"
            title={main ? `Les ${main.label.toLowerCase()}s pèsent ${percent(main.value, total)} du montant` : 'Répartition par type'}
            subtitle="Montant total des engagements, hors engagements annulés."
        >
            <Donut data={data} center={axisAmount(total)} centerLabel="DZD engagés au total" format={formatAmount} />
            <div className="mt-5">
                <Legend items={data} total={total} format={(value) => formatCompactAmount(value)} />
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ 3. Respect des délais */

function TimelinessChart({ rows }: { rows: Row[] }) {
    const data = rows.map((row) => ({ ...row, color: STATUS[row.key].color, icon: STATUS[row.key].icon }));
    const measured = rows.filter((row) => row.key !== 'running').reduce((sum, row) => sum + row.value, 0);
    const onTime = rows.find((row) => row.key === 'on_time')?.value ?? 0;
    const total = rows.reduce((sum, row) => sum + row.value, 0);

    return (
        <ChartCard
            eyebrow="Respect des délais"
            title={`${percent(onTime, measured)} des engagements livrés à temps`}
            subtitle="Sur les engagements dont la date prévue est connue."
        >
            <Donut data={data} center={percent(onTime, measured)} centerLabel="à temps" format={number} />
            <div className="mt-5">
                <Legend items={data} total={total} />
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ 4. Principaux fournisseurs */

function TopSuppliersChart({ suppliers }: { suppliers: TopSupplier[] }) {
    const leader = suppliers[0];

    return (
        <ChartCard
            className="lg:col-span-2"
            eyebrow="Principaux fournisseurs"
            title={leader ? `${leader.name} en tête avec ${formatCompactAmount(leader.amount)}` : 'Principaux fournisseurs'}
            subtitle="Montant cumulé des engagements. Cliquez sur une barre pour ouvrir la fiche."
        >
            <div style={{ height: Math.max(220, suppliers.length * 40) }} role="img" aria-label="Montant des engagements des huit principaux fournisseurs">
                <ResponsiveContainer>
                    <BarChart data={suppliers} layout="vertical" margin={{ top: 0, right: 92, bottom: 0, left: 0 }} barCategoryGap="24%">
                        <CartesianGrid horizontal={false} stroke="var(--viz-grid)" />
                        <XAxis type="number" hide />
                        <YAxis
                            type="category"
                            dataKey="name"
                            width={210}
                            tickLine={false}
                            axisLine={{ stroke: 'var(--viz-axis)' }}
                            tick={{ ...axisTick, fill: 'var(--viz-ink)' }}
                            tickFormatter={(name: string) => (name.length > 30 ? `${name.slice(0, 29)}…` : name)}
                        />
                        <Tooltip
                            cursor={{ fill: 'var(--viz-grid)', opacity: 0.6 }}
                            content={({ active, payload }) => {
                                const row = payload?.[0]?.payload as TopSupplier | undefined;

                                return active && row ? (
                                    <TooltipCard
                                        title={row.name}
                                        rows={[{ color: 'var(--viz-seq)', label: 'Montant des engagements', value: formatAmount(row.amount) }]}
                                    />
                                ) : null;
                            }}
                        />
                        <Bar
                            dataKey="amount"
                            fill="var(--viz-seq)"
                            radius={[0, 4, 4, 0]}
                            maxBarSize={22}
                            className="cursor-pointer"
                            onClick={(entry: { payload?: TopSupplier }) => entry.payload && router.visit(show(entry.payload.id))}
                        >
                            <LabelList
                                dataKey="amount"
                                position="right"
                                formatter={(value) => formatCompactAmount(Number(value))}
                                style={{ fill: 'var(--viz-ink)', fontSize: 12, fontWeight: 600 }}
                            />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ 5. Lots les plus fournis */

function LotsChart({ lots }: { lots: Analytics['lots'] }) {
    const top = lots[0];

    return (
        <ChartCard
            eyebrow="Fournisseurs actifs par lot"
            title={top ? `${top.label} : ${top.value} fournisseurs actifs` : 'Fournisseurs actifs par lot'}
            subtitle="Les huit lots les mieux couverts. Survolez pour le nom du lot."
        >
            <div style={{ height: Math.max(220, lots.length * 34) }} role="img" aria-label="Nombre de fournisseurs actifs des huit lots les mieux couverts">
                <ResponsiveContainer>
                    <BarChart data={lots} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }} barCategoryGap="22%">
                        <XAxis type="number" hide allowDecimals={false} />
                        <YAxis type="category" dataKey="label" width={56} tickLine={false} axisLine={{ stroke: 'var(--viz-axis)' }} tick={{ ...axisTick, fill: 'var(--viz-ink)' }} />
                        <Tooltip
                            cursor={{ fill: 'var(--viz-grid)', opacity: 0.6 }}
                            content={({ active, payload }) => {
                                const row = payload?.[0]?.payload as Analytics['lots'][number] | undefined;

                                return active && row ? (
                                    <TooltipCard
                                        title={`${row.label} · ${row.name}`}
                                        rows={[
                                            { label: 'Domaine', value: row.domain ?? '—' },
                                            { color: 'var(--viz-seq)', label: 'Fournisseurs actifs', value: number(row.value) },
                                        ]}
                                    />
                                ) : null;
                            }}
                        />
                        <Bar dataKey="value" fill="var(--viz-seq)" radius={[0, 4, 4, 0]} maxBarSize={20}>
                            <LabelList dataKey="value" position="right" style={{ fill: 'var(--viz-ink)', fontSize: 12, fontWeight: 600 }} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ 6. Qualité des prestations */

function QualityChart({ quality, average }: { quality: Analytics['quality']; average: number | null }) {
    const rated = quality.reduce((sum, row) => sum + row.value, 0);

    return (
        <ChartCard
            eyebrow="Qualité des prestations"
            title={average === null ? 'Aucune appréciation' : `Qualité moyenne : ${average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} / 5`}
            subtitle={`${number(rated)} réceptions notées, de 1 (insuffisante) à 5 (excellente).`}
        >
            <div className="h-60" role="img" aria-label="Nombre de réceptions par note de qualité">
                <ResponsiveContainer>
                    <BarChart data={quality} margin={{ top: 20, right: 4, bottom: 0, left: 4 }} barCategoryGap="22%">
                        <CartesianGrid vertical={false} stroke="var(--viz-grid)" />
                        <XAxis
                            dataKey="rating"
                            tickLine={false}
                            axisLine={{ stroke: 'var(--viz-axis)' }}
                            tick={axisTick}
                            tickFormatter={(rating: number) => `${rating} ★`}
                        />
                        <YAxis hide allowDecimals={false} />
                        <Tooltip
                            cursor={{ fill: 'var(--viz-grid)', opacity: 0.6 }}
                            content={({ active, payload }) => {
                                const row = payload?.[0]?.payload as Analytics['quality'][number] | undefined;

                                return active && row ? (
                                    <TooltipCard
                                        title={`${row.rating} / 5 — ${row.label}`}
                                        rows={[
                                            { color: 'var(--viz-seq)', label: 'Réceptions', value: number(row.value) },
                                            { label: 'Part', value: percent(row.value, rated) },
                                        ]}
                                    />
                                ) : null;
                            }}
                        />
                        <Bar dataKey="value" fill="var(--viz-seq)" radius={[4, 4, 0, 0]} maxBarSize={44}>
                            <LabelList dataKey="value" position="top" style={{ fill: 'var(--viz-ink)', fontSize: 12, fontWeight: 600 }} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ 7. État des documents */

function DocumentsChart({ documents }: { documents: Row[] }) {
    const total = documents.reduce((sum, row) => sum + row.value, 0);
    const data = documents.map((row) => ({ ...row, color: STATUS[row.key].color, icon: STATUS[row.key].icon }));
    const attention = documents.filter((row) => row.key === 'expired' || row.key === 'expiring').reduce((s, r) => s + r.value, 0);

    return (
        <ChartCard
            eyebrow="Documents administratifs"
            title={`${number(attention)} pièces à renouveler sur ${number(total)}`}
            subtitle="Pièces en vigueur des fournisseurs non archivés."
        >
            <div className="flex h-9 w-full gap-[2px] overflow-hidden rounded-md" role="img" aria-label={`État des documents : ${data.map((row) => `${row.label} ${row.value}`).join(', ')}`}>
                {data
                    .filter((row) => row.value > 0)
                    .map((row) => (
                        <div
                            key={row.key}
                            title={`${row.label} : ${number(row.value)} (${percent(row.value, total)})`}
                            className="h-full transition-[filter] first:rounded-l-md last:rounded-r-md hover:brightness-110"
                            style={{ width: `${(row.value / total) * 100}%`, background: row.color }}
                        />
                    ))}
            </div>
            <div className="mt-5">
                <Legend items={data} total={total} />
            </div>
        </ChartCard>
    );
}

/* ------------------------------------------------------------------ ensemble */

export function DashboardCharts({
    analytics,
    engagements,
    topSuppliers,
}: {
    analytics: Analytics;
    engagements: { value: string; label: string; count: number; amount: number }[];
    topSuppliers: TopSupplier[];
}) {
    return (
        <div className="grid gap-5 lg:grid-cols-3">
            <MonthlyChart analytics={analytics} />
            <TypesChart engagements={engagements} />
            <TopSuppliersChart suppliers={topSuppliers} />
            <TimelinessChart rows={analytics.timeliness} />
            <LotsChart lots={analytics.lots} />
            <QualityChart quality={analytics.quality} average={analytics.average_quality} />
            <DocumentsChart documents={analytics.documents} />
        </div>
    );
}
