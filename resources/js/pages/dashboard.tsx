import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowRight, FileText, Plus } from "lucide-react";
import { useState } from "react";
import {
    heroGhostButton,
    pageContainer,
    PageHero,
    SectionHeading,
} from "@/components/page-hero";
// Graphiques mis en commentaire (voir en bas de la page) :
// import { DashboardCharts } from "@/components/dashboard-charts";
// import type { Analytics } from "@/components/dashboard-charts";
import { Reveal } from "@/components/reveal";
import { ValidityBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { formatAmount, formatCompactAmount, formatDate } from "@/lib/format";
import { dashboard } from "@/routes";
import { index as procurements } from "@/routes/procurements";
import { create, index, show } from "@/routes/suppliers";
import type { DocumentValidity, SupplierStatus } from "@/types/suppliers";

type Alert = {
    id: number;
    type: string;
    expires_at: string;
    validity: DocumentValidity;
    supplier: { id: number; name: string };
};

type Props = {
    stats: {
        active: number;
        pending: number;
        expired: number;
        expiring: number;
        incomplete: number;
        amount: number;
        engagements_overdue: number;
        preselection_expiring: number;
    };
    statuses: { value: SupplierStatus; label: string; total: number }[];
    engagements: {
        value: string;
        label: string;
        count: number;
        amount: number;
    }[];
    alerts: Alert[];
    topSuppliers: { id: number; name: string; amount: number }[];
    // analytics: Analytics;
};

const number = (index: number) => String(index + 1).padStart(2, "0");

function AlertExplorer({ alerts }: { alerts: Alert[] }) {
    const [selectedId, setSelectedId] = useState(alerts[0]?.id);
    const selected =
        alerts.find((alert) => alert.id === selectedId) ?? alerts[0];
    const position = alerts.indexOf(selected);

    return (
        <div className="grid overflow-hidden rounded-md border lg:grid-cols-[1.1fr_1fr]">
            <ul>
                {alerts.map((alert, index) => (
                    <li key={alert.id} className="border-b last:border-0">
                        <Link
                            href={show(alert.supplier.id)}
                            data-active={alert.id === selected.id}
                            onMouseEnter={() => setSelectedId(alert.id)}
                            onFocus={() => setSelectedId(alert.id)}
                            className="row-link flex items-center gap-4 px-4 py-3.5 md:px-6"
                        >
                            <span className="font-display text-xl text-muted-foreground tabular-nums">
                                {number(index)}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-display font-bold text-ink">
                                    {alert.supplier.name}
                                </span>
                                <span className="block truncate text-sm text-muted-foreground">
                                    {alert.type}, le{" "}
                                    {formatDate(alert.expires_at)}
                                </span>
                            </span>
                            <span className="hidden sm:block">
                                <ValidityBadge validity={alert.validity} />
                            </span>
                            <ArrowRight
                                className="row-arrow size-4 shrink-0"
                                aria-hidden
                            />
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="relative isolate hidden min-h-80 flex-col justify-center overflow-hidden p-10 text-white lg:flex">
                <img
                    src="/images/usine-encc.jpg"
                    alt=""
                    className="absolute inset-0 -z-20 size-full object-cover"
                />
                <div className="absolute inset-0 -z-10 bg-[#1c1c36]/75" />
                <div className="flex items-center gap-3 text-sm tabular-nums">
                    {number(position)}
                    <span className="h-px w-24 bg-white/80" />
                </div>
                <p
                    key={`name-${selected.id}`}
                    className="rise mt-4 font-display text-3xl font-bold"
                >
                    {selected.supplier.name}
                </p>
                <p
                    key={`doc-${selected.id}`}
                    className="rise mt-3 text-lg text-white/90"
                >
                    {selected.type}
                    <br />
                    {selected.validity === "expired"
                        ? "Expiré le "
                        : "Expire le "}
                    {formatDate(selected.expires_at)}
                </p>
                <div className="mt-6">
                    <Button
                        variant="outline"
                        className={heroGhostButton}
                        asChild
                    >
                        <Link href={show(selected.supplier.id)}>
                            Ouvrir la fiche
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard({
    stats,
    alerts,
    topSuppliers,
    engagements,
    // analytics,
}: Props) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Tableau de bord" />

            <PageHero
                photo
                eyebrow="Tableau de bord"
                title={
                    <>
                        Vos fournisseurs,
                        <br />
                        <span className="text-brand">en un coup d'œil</span>
                    </>
                }
                description="Suivez les dossiers à valider, les documents à renouveler et les montants engagés."
                actions={
                    <>
                        {auth.can.manageSuppliers && (
                            <Button size="lg" asChild>
                                <Link href={create()}>
                                    <Plus />
                                    Nouveau fournisseur
                                </Link>
                            </Button>
                        )}
                        <Button
                            size="lg"
                            variant="outline"
                            className={heroGhostButton}
                            asChild
                        >
                            <Link href={procurements()}>
                                <FileText />
                                Commandes & marchés
                            </Link>
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className={heroGhostButton}
                            asChild
                        >
                            <Link href={index()}>Voir les fournisseurs</Link>
                        </Button>
                    </>
                }
                stats={[
                    { label: "Fournisseurs actifs", value: stats.active },
                    { label: "En attente de validation", value: stats.pending },
                    { label: "Documents expirés", value: stats.expired },
                    {
                        label: "Montant des engagements",
                        value: stats.amount,
                        format: (value) => formatCompactAmount(value),
                        title: formatAmount(stats.amount),
                    },
                ]}
            />

            <section className={`${pageContainer} pt-12 md:pt-16`}>
                <Reveal>
                    <SectionHeading
                        eyebrow="Commandes & marchés"
                        title="Engagements avec les fournisseurs"
                    />
                </Reveal>
                <Reveal delay={80} className="mt-6">
                    <ul className="grid gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            ...engagements.map((item) => ({
                                label: item.label,
                                value: item.count,
                                detail: formatCompactAmount(item.amount),
                                href: procurements({
                                    query: { type: item.value },
                                }),
                            })),
                            {
                                label: "En retard, à relancer",
                                value: stats.engagements_overdue,
                                detail: `${stats.preselection_expiring} présélection(s) COPEO à renouveler`,
                                href: procurements({
                                    query: { execution: "overdue" },
                                }),
                            },
                        ].map((item) => (
                            <li key={item.label} className="bg-card">
                                <Link
                                    href={item.href}
                                    className="row-link flex h-full items-center justify-between gap-4 px-5 py-4"
                                >
                                    <span>
                                        <span className="block font-display text-3xl font-bold tabular-nums">
                                            {item.value}
                                        </span>
                                        <span className="text-sm font-semibold">
                                            {item.label}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {item.detail}
                                        </span>
                                    </span>
                                    <ArrowRight
                                        className="row-arrow size-4 shrink-0"
                                        aria-hidden
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Reveal>
            </section>

            <section className={`${pageContainer} py-12 md:py-16`}>
                <Reveal>
                    <SectionHeading
                        eyebrow="À traiter"
                        title="Documents à renouveler"
                        description={`${stats.expired} document(s) expiré(s), ${stats.expiring} à renouveler sous 30 jours et ${stats.incomplete} dossier(s) incomplet(s).`}
                    />
                </Reveal>
                <Reveal delay={100} className="mt-8">
                    {alerts.length > 0 ? (
                        <AlertExplorer alerts={alerts} />
                    ) : (
                        <p className="rounded-md border p-6 text-muted-foreground">
                            Aucun document à renouveler.
                        </p>
                    )}
                </Reveal>
            </section>

            {/* GRAPHIQUES DU TABLEAU DE BORD - mis en commentaire.
                Pour les réactiver : supprimer cette ligne de commentaire et la ligne de fin plus bas,
                puis décommenter les deux imports « dashboard-charts » en haut du fichier
                et la ligne « analytics » (type Props et paramètres de Dashboard).
                Côté serveur : décommenter la ligne « analytics » dans app/Http/Controllers/DashboardController.php.
            <section className="border-t bg-muted/40 py-12 md:py-16">
                <div className={pageContainer}>
                    <Reveal>
                        <SectionHeading
                            eyebrow="Analyses"
                            title="Les chiffres en graphiques"
                            description="Survolez un graphique pour le détail ; les montants sont en dinars (DZD)."
                        />
                    </Reveal>
                    <Reveal delay={80} className="mt-8">
                        <DashboardCharts
                            analytics={analytics}
                            engagements={engagements}
                            topSuppliers={topSuppliers}
                        />
                    </Reveal>
                </div>
            </section>
            FIN DES GRAPHIQUES */}

            {auth.can.manageSuppliers && (
                <section className="bg-brand py-12 text-center text-navy md:py-16">
                    <Reveal className={pageContainer}>
                        <h2 className="font-display text-3xl font-extrabold">
                            Un nouveau fournisseur à référencer ?
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl">
                            Créez sa fiche : elle restera en attente jusqu'à la
                            validation d'un responsable.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
                            <Button
                                size="lg"
                                className="bg-graphite text-white"
                                asChild
                            >
                                <Link href={create()}>Créer une fiche</Link>
                            </Button>
                            <Link
                                href={index()}
                                className="row-link inline-flex items-center gap-2 !bg-transparent font-semibold !shadow-none"
                            >
                                Voir tous les fournisseurs
                                <ArrowRight
                                    className="row-arrow size-4"
                                    aria-hidden
                                />
                            </Link>
                        </div>
                    </Reveal>
                </section>
            )}
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: "Tableau de bord", href: dashboard() }],
};
