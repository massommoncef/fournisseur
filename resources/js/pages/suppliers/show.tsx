import { Form, Head, Link, usePage } from "@inertiajs/react";
import {
    AlertTriangle,
    BadgeCheck,
    Briefcase,
    Building2,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    Download,
    FilePlus2,
    FileText,
    Hash,
    History,
    Landmark,
    Mail,
    MapPin,
    Pencil,
    Phone,
    Printer,
    Globe,
    Plus,
    ShieldCheck,
    Trash2,
    UserRound,
    XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DomainBadges } from "@/components/domain-badges";
import {
    CompletionDialog,
    ExecutionCell,
    QualityStars,
} from "@/components/execution";
import { FormSelect } from "@/components/form-select";
import InputError from "@/components/input-error";
import {
    heroDangerButton,
    heroGhostButton,
    pageContainer,
    PageHero,
} from "@/components/page-hero";
import {
    InfoTile,
    SectionCard,
    tableHead,
    td,
    th,
} from "@/components/section-card";
import { SectionNav } from "@/components/section-nav";
import type { SectionLink } from "@/components/section-nav";
import { StatusBadge, ValidityBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
    formatAmount,
    formatCompactAmount,
    formatDate,
    formatDateTime,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { download } from "@/routes/documents";
import { destroy, edit, index, preselection, status } from "@/routes/suppliers";
import { store as storeDocument } from "@/routes/suppliers/documents";
import {
    document as procurementDocument,
    update as updateProcurement,
} from "@/routes/procurements";
import { store as storeProcurement } from "@/routes/suppliers/procurements";
import type {
    Option,
    ProcurementRow,
    EngagementSummary,
    SupplierDetail,
    PrequalificationGrid,
    SupplierDocumentRow,
} from "@/types/suppliers";

type Props = {
    supplier: SupplierDetail;
    documents: SupplierDocumentRow[];
    requiredDocuments: string[];
    missingDocuments: string[];
    missingPrequalificationDocuments: string[];
    grids: PrequalificationGrid[];
    minScore: number;
    procurements: ProcurementRow[];
    totalAmount: number;
    documentTypes: string[];
    procurementTypes: Option[];
    procurementStates: Option[];
    statuses: Option[];
    engagementSummary: EngagementSummary;
    qualityLabels: Record<number, string>;
    history: {
        id: number;
        action: string;
        user: string | null;
        created_at: string;
    }[];
};

const actionLabels: Record<string, string> = {
    created: "Création de la fiche",
    updated: "Modification de la fiche",
    downloaded: "Téléchargement d’une pièce",
};

function Field({
    id,
    label,
    error,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

function StatusDialog({
    supplier,
    statuses,
}: Pick<Props, "supplier" | "statuses">) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="lg" className={heroGhostButton}>
                    <ShieldCheck />
                    Changer le statut
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Changer le statut</DialogTitle>
                </DialogHeader>
                <Form
                    action={status(supplier.id)}
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                >
                    {({ processing, errors }) => (
                        <>
                            <Field
                                id="status"
                                label="Nouveau statut"
                                error={errors.status}
                            >
                                <FormSelect
                                    id="status"
                                    name="status"
                                    defaultValue={supplier.status}
                                    options={statuses}
                                />
                            </Field>
                            <Field
                                id="status_reason"
                                label="Motif"
                                error={errors.status_reason}
                            >
                                <Input
                                    id="status_reason"
                                    name="status_reason"
                                    required
                                />
                            </Field>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Confirmer
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function PreselectionDialog({
    supplier,
    grids,
    minScore,
}: Pick<Props, "supplier" | "grids" | "minScore">) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="lg" className={heroGhostButton}>
                    <BadgeCheck />
                    Décision COPEO
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Inscrire à la liste de présélection
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                    Décision de la commission d'ouverture des plis et
                    d'évaluation des offres. Le fournisseur pourra être consulté
                    pour les appels d'offres pendant deux ans à partir de cette
                    date. L'application vérifie d'abord les critères du cahier
                    des charges : entreprise nationale ou de droit algérien,
                    trois ans d'existence, dossier complet et note technique
                    d'au moins {minScore}/100.
                </p>
                <Form
                    action={preselection(supplier.id)}
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                >
                    {({ processing, errors }) => (
                        <>
                            {errors.preselection && (
                                <div
                                    role="alert"
                                    className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                                >
                                    {errors.preselection}
                                </div>
                            )}
                            <Field
                                id="preselected_at"
                                label="Date de la décision"
                                error={errors.preselected_at}
                            >
                                <Input
                                    id="preselected_at"
                                    name="preselected_at"
                                    type="date"
                                    required
                                    defaultValue={supplier.preselected_at ?? ""}
                                />
                            </Field>
                            <Field
                                id="preselection_reference"
                                label="Référence du procès-verbal"
                                error={errors.preselection_reference}
                            >
                                <Input
                                    id="preselection_reference"
                                    name="preselection_reference"
                                    required
                                    maxLength={100}
                                    defaultValue={
                                        supplier.preselection_reference ?? ""
                                    }
                                />
                            </Field>
                            <Field
                                id="preselection_score"
                                label="Note technique attribuée (sur 100)"
                                error={errors.preselection_score}
                            >
                                <Input
                                    id="preselection_score"
                                    name="preselection_score"
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="0.5"
                                    required
                                    aria-describedby="preselection_score_hint"
                                    defaultValue={
                                        supplier.preselection_score ?? ""
                                    }
                                />
                                <p
                                    id="preselection_score_hint"
                                    className="text-xs text-muted-foreground"
                                >
                                    Minimum {minScore}/100 pour être retenu.
                                    {grids.length > 0 &&
                                        ` Partie calculée par l'application : ${grids
                                            .map(
                                                (grid) =>
                                                    `${formatPoints(grid.computed)}/${grid.computed_max} (${grid.label.toLowerCase()})`,
                                            )
                                            .join(
                                                ", ",
                                            )}. La COPEO ajoute la qualité de l'offre et la capacité financière (20 points).`}
                                </p>
                            </Field>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Enregistrer la décision
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function DeleteDialog({ supplier }: Pick<Props, "supplier">) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="lg"
                    className={heroDangerButton}
                >
                    <Trash2 />
                    Supprimer
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Supprimer « {supplier.name} » ?</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                    Réservé aux fiches créées par erreur, par exemple un
                    doublon. La suppression est définitive et sera inscrite au
                    journal des actions.
                </p>
                <Form
                    action={destroy(supplier.id)}
                    className="flex justify-end gap-2"
                >
                    {({ processing }) => (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Annuler
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={processing}
                            >
                                {processing && <Spinner />}
                                Supprimer définitivement
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function DocumentDialog({
    supplier,
    documentTypes,
}: Pick<Props, "supplier" | "documentTypes">) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <FilePlus2 />
                    Ajouter un document
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Ajouter un document</DialogTitle>
                </DialogHeader>
                <Form
                    action={storeDocument(supplier.id)}
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                >
                    {({ processing, errors }) => (
                        <>
                            <Field
                                id="type"
                                label="Type de document"
                                error={errors.type}
                            >
                                <FormSelect
                                    id="type"
                                    name="type"
                                    defaultValue={documentTypes[0]}
                                    options={documentTypes.map((type) => ({
                                        value: type,
                                        label: type,
                                    }))}
                                />
                            </Field>
                            <Field
                                id="file"
                                label="Fichier (PDF, JPG ou PNG, 10 Mo maximum)"
                                error={errors.file}
                            >
                                <Input
                                    id="file"
                                    name="file"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    required
                                />
                            </Field>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field
                                    id="issued_at"
                                    label="Date d'émission"
                                    error={errors.issued_at}
                                >
                                    <Input
                                        id="issued_at"
                                        name="issued_at"
                                        type="date"
                                    />
                                </Field>
                                <Field
                                    id="expires_at"
                                    label="Date d'expiration"
                                    error={errors.expires_at}
                                >
                                    <Input
                                        id="expires_at"
                                        name="expires_at"
                                        type="date"
                                    />
                                </Field>
                            </div>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Enregistrer
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

const typeTones: Record<string, string> = {
    purchase_order:
        "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300",
    consultation:
        "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300",
    contract:
        "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
};

function TypeBadge({ type, label }: { type: string; label: string }) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-sm border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap",
                typeTones[type] ?? typeTones.purchase_order,
            )}
        >
            {label}
        </span>
    );
}

/**
 * Ajout d'un engagement (bon de commande, consultation, marché) ou modification d'un engagement existant,
 * avec sa pièce jointe (bon de commande signé, contrat, PV de réception…).
 */
function EngagementDialog({
    supplier,
    procurementTypes,
    procurementStates,
    procurement,
}: Pick<Props, "supplier" | "procurementTypes" | "procurementStates"> & {
    procurement?: ProcurementRow;
}) {
    const [open, setOpen] = useState(false);
    const editing = procurement !== undefined;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {editing ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Modifier ${procurement.reference}`}
                    >
                        <Pencil />
                        Modifier
                    </Button>
                ) : (
                    <Button variant="outline" size="sm">
                        <Plus />
                        Ajouter un engagement
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>
                        {editing
                            ? `Modifier ${procurement.reference}`
                            : "Ajouter un engagement"}
                    </DialogTitle>
                    <DialogDescription>
                        Bon de commande, consultation ou marché passé avec{" "}
                        {supplier.name}.
                    </DialogDescription>
                </DialogHeader>
                <Form
                    action={
                        editing
                            ? updateProcurement(procurement.id)
                            : storeProcurement(supplier.id)
                    }
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field
                                    id="procurement_type"
                                    label="Type d’engagement"
                                    error={errors.type}
                                >
                                    <FormSelect
                                        id="procurement_type"
                                        name="type"
                                        defaultValue={
                                            procurement?.type ??
                                            procurementTypes[0].value
                                        }
                                        options={procurementTypes}
                                    />
                                </Field>
                                <Field
                                    id="state"
                                    label="État"
                                    error={errors.state}
                                >
                                    <FormSelect
                                        id="state"
                                        name="state"
                                        defaultValue={
                                            procurement?.state ??
                                            procurementStates[1]?.value ??
                                            procurementStates[0].value
                                        }
                                        options={procurementStates}
                                    />
                                </Field>
                            </div>
                            <Field
                                id="reference"
                                label="Référence (n° de bon de commande, de consultation ou de marché)"
                                error={errors.reference}
                            >
                                <Input
                                    id="reference"
                                    name="reference"
                                    required
                                    defaultValue={procurement?.reference}
                                />
                            </Field>
                            <Field
                                id="title"
                                label="Objet"
                                error={errors.title}
                            >
                                <Input
                                    id="title"
                                    name="title"
                                    required
                                    defaultValue={procurement?.title}
                                />
                            </Field>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <Field
                                    id="amount"
                                    label="Montant (DZD)"
                                    error={errors.amount}
                                >
                                    <Input
                                        id="amount"
                                        name="amount"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        defaultValue={procurement?.amount ?? ""}
                                    />
                                </Field>
                                <Field
                                    id="awarded_at"
                                    label="Date de l’engagement"
                                    error={errors.awarded_at}
                                >
                                    <Input
                                        id="awarded_at"
                                        name="awarded_at"
                                        type="date"
                                        defaultValue={
                                            procurement?.awarded_at ?? ""
                                        }
                                    />
                                </Field>
                                <Field
                                    id="due_at"
                                    label="Date prévue d’achèvement"
                                    error={errors.due_at}
                                >
                                    <Input
                                        id="due_at"
                                        name="due_at"
                                        type="date"
                                        defaultValue={procurement?.due_at ?? ""}
                                    />
                                </Field>
                            </div>
                            <Field
                                id="document"
                                label="Pièce jointe : bon de commande, contrat, PV… (PDF, JPG ou PNG, 10 Mo maximum)"
                                error={errors.document}
                            >
                                <Input
                                    id="document"
                                    name="document"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                />
                                {procurement?.has_document && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Pièce actuelle :{" "}
                                        {procurement.document_name}. Un nouveau
                                        fichier la remplace.
                                    </p>
                                )}
                            </Field>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Enregistrer
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
    const Icon = ok ? CheckCircle2 : XCircle;

    return (
        <li
            className={cn(
                "flex items-start gap-2.5 rounded-md border px-3 py-2 text-sm",
                ok
                    ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/40"
                    : "border-red-200 bg-red-50/60 dark:border-red-900 dark:bg-red-950/40",
            )}
        >
            <Icon
                className={`mt-0.5 size-4 shrink-0 ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
                aria-label={ok ? "Critère rempli" : "Critère non rempli"}
            />
            <span>{children}</span>
        </li>
    );
}

function formatPoints(value: number): string {
    return value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
}

function GridCard({ grid }: { grid: PrequalificationGrid }) {
    return (
        <div className="rounded-md border bg-background p-4">
            <p className="text-sm font-bold text-ink dark:text-white">
                Barème « {grid.label} »
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
                Calcul indicatif selon l'article 17 du cahier des charges. La
                qualité de l'offre et la capacité financière (20 points) sont
                appréciées par la COPEO.
            </p>
            <table className="mt-3 w-full text-sm">
                <tbody>
                    {grid.criteria.map((criterion) => (
                        <tr
                            key={criterion.label}
                            className="border-b last:border-0"
                        >
                            <td className="py-1.5 pr-3">
                                <span className="font-medium">
                                    {criterion.label}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {criterion.detail}
                                </span>
                            </td>
                            <td className="py-1.5 text-right whitespace-nowrap tabular-nums">
                                {criterion.points === null ? (
                                    <span className="text-amber-700 dark:text-amber-300">
                                        à renseigner
                                    </span>
                                ) : (
                                    <>
                                        <strong>
                                            {formatPoints(criterion.points)}
                                        </strong>
                                        <span className="text-muted-foreground">
                                            {" "}
                                            / {criterion.max}
                                        </span>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                    <tr>
                        <td className="pt-2 font-bold">Total calculé</td>
                        <td className="pt-2 text-right font-bold whitespace-nowrap tabular-nums">
                            {formatPoints(grid.computed)} / {grid.computed_max}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

const preselectionLabels: Record<string, string> = {
    valid: "Présélection en cours de validité",
    expired: "Présélection expirée : nouvelle décision COPEO nécessaire",
    none: "Pas de présélection COPEO (facultative)",
};

function SelectionSection({
    supplier,
    missingDocuments,
    grids,
    minScore,
}: Pick<Props, "supplier" | "missingDocuments" | "grids" | "minScore">) {
    return (
        <SectionCard
            id="selection"
            icon={BadgeCheck}
            title="Sélection"
            description="Domaines de travail, ancienneté et lots sur lesquels le fournisseur est consulté."
            delay={60}
        >
            <div className="grid gap-5 lg:grid-cols-2">
                <dl className="grid content-start gap-3 sm:grid-cols-2">
                    <InfoTile
                        icon={Landmark}
                        label="Domaines de travail"
                        value={<DomainBadges domains={supplier.domains} />}
                    />
                    <InfoTile
                        icon={CalendarDays}
                        label="Existence"
                        value={
                            supplier.years_of_existence !== null &&
                            `${supplier.years_of_existence} an${supplier.years_of_existence > 1 ? "s" : ""}, depuis le ${formatDate(supplier.founded_at)}`
                        }
                    />
                    <div className="rounded-md border bg-background px-3.5 py-3 sm:col-span-2">
                        <dt className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            Lots ({supplier.lots.length})
                        </dt>
                        <dd className="mt-2 flex flex-wrap gap-1.5">
                            {supplier.lots.length > 0 ? (
                                supplier.lots.map((lot) => (
                                    <span
                                        key={lot.id}
                                        className="rounded-sm border border-ink/10 bg-brand-soft px-2.5 py-1 text-xs font-semibold text-ink dark:border-white/10 dark:bg-white/5 dark:text-white"
                                    >
                                        {lot.name}
                                    </span>
                                ))
                            ) : (
                                <span className="text-sm text-amber-800 dark:text-amber-300">
                                    Aucun lot : ce fournisseur ne sera consulté
                                    nulle part.
                                </span>
                            )}
                        </dd>
                    </div>
                </dl>

                {/* Présélection COPEO : facultative depuis la réunion du 29/11/2026 (plus de fichier type 3). */}
                <div className="rounded-md border bg-background p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-ink dark:text-white">
                        <ShieldCheck className="size-4" aria-hidden />
                        {preselectionLabels[supplier.preselection_status]}
                    </p>
                    {supplier.preselected_at && (
                        <p className="mt-1 text-sm text-muted-foreground">
                            Décision du {formatDate(supplier.preselected_at)} (
                            {supplier.preselection_reference}), valable jusqu'au{" "}
                            <strong className="text-foreground">
                                {formatDate(supplier.preselection_expires_at)}
                            </strong>
                            {supplier.preselection_score !== null && (
                                <>
                                    {" "}
                                    · note technique{" "}
                                    <strong className="text-foreground">
                                        {formatPoints(
                                            supplier.preselection_score,
                                        )}
                                        /100
                                    </strong>
                                </>
                            )}
                            .
                        </p>
                    )}
                    <p className="mt-3 mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        Critères du cahier des charges (COPEO)
                    </p>
                    <ul className="grid gap-1.5">
                        <Check ok={supplier.is_national}>
                            Entreprise nationale ou de droit algérien
                            {!supplier.is_national &&
                                ` (enregistrée en ${supplier.country})`}
                        </Check>
                        <Check ok={supplier.meets_existence_requirement}>
                            Trois ans d'existence et plus
                        </Check>
                        <Check ok={missingDocuments.length === 0}>
                            Dossier complet : statuts, bilans, solvabilité,
                            références, moyens humains et matériels,
                            documentation technique
                        </Check>
                        <Check ok={supplier.status === "active"}>
                            Fournisseur actif
                        </Check>
                        {supplier.preselection_score !== null && (
                            <Check ok={supplier.preselection_score >= minScore}>
                                Note technique d'au moins {minScore}/100
                            </Check>
                        )}
                    </ul>
                    <p className="mt-3 text-xs text-muted-foreground">
                        Le fournisseur est consulté automatiquement dès qu'il
                        est actif et possède le lot demandé.
                    </p>
                </div>
            </div>
            {grids.length > 0 && (
                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                    {grids.map((grid) => (
                        <GridCard key={grid.grid} grid={grid} />
                    ))}
                </div>
            )}
        </SectionCard>
    );
}

function DocumentsSection(props: Props) {
    const { documents, requiredDocuments, missingDocuments } = props;
    const { auth } = usePage().props;
    const [showReplaced, setShowReplaced] = useState(false);
    const current = documents.filter((document) => !document.replaced);
    const replaced = documents.filter((document) => document.replaced);
    const provided = requiredDocuments.length - missingDocuments.length;
    const percent = requiredDocuments.length
        ? Math.round((provided / requiredDocuments.length) * 100)
        : 100;
    const rows = showReplaced ? [...current, ...replaced] : current;

    return (
        <SectionCard
            id="documents"
            icon={FileText}
            title="Documents administratifs"
            description={`${provided} pièce${provided > 1 ? "s" : ""} exigée${provided > 1 ? "s" : ""} fournie${provided > 1 ? "s" : ""} sur ${requiredDocuments.length}`}
            tone={missingDocuments.length > 0 ? "warning" : "default"}
            actions={auth.can.manageSuppliers && <DocumentDialog {...props} />}
            delay={100}
            bodyClassName="p-0"
        >
            <div className="grid gap-3 border-b p-5">
                <div
                    className="h-2 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Dossier complet"
                >
                    <div
                        className={cn(
                            "h-full rounded-full transition-[width] duration-1000 ease-out",
                            percent === 100 ? "bg-emerald-500" : "bg-amber-500",
                        )}
                        style={{ width: `${percent}%` }}
                    />
                </div>
                {missingDocuments.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5 text-sm">
                        <span className="mr-1 inline-flex items-center gap-1 font-semibold text-amber-900 dark:text-amber-200">
                            <AlertTriangle className="size-4" aria-hidden />
                            Pièces manquantes :
                        </span>
                        {missingDocuments.map((type) => (
                            <span
                                key={type}
                                className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
                            >
                                {type}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="size-4" aria-hidden />
                        Dossier de base complet.
                    </p>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className={tableHead}>
                        <tr className="border-b">
                            <th className={th}>Type</th>
                            <th className={th}>Émission</th>
                            <th className={th}>Expiration</th>
                            <th className={th}>État</th>
                            <th className={th}>Ajouté par</th>
                            <th className={th}>
                                <span className="sr-only">Fichier</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((document) => (
                            <tr
                                key={document.id}
                                className={cn(
                                    "border-b transition-colors last:border-0 hover:bg-muted/40",
                                    document.replaced &&
                                        "bg-muted/20 text-muted-foreground",
                                )}
                            >
                                <td className={cn(td, "font-medium")}>
                                    <span className="flex items-center gap-2">
                                        <FileText
                                            className="size-4 shrink-0 text-muted-foreground"
                                            aria-hidden
                                        />
                                        {document.type}
                                    </span>
                                </td>
                                <td className={cn(td, "tabular-nums")}>
                                    {formatDate(document.issued_at)}
                                </td>
                                <td className={cn(td, "tabular-nums")}>
                                    {formatDate(document.expires_at)}
                                </td>
                                <td className={td}>
                                    {document.replaced ? (
                                        <span className="text-xs">
                                            Remplacé
                                        </span>
                                    ) : (
                                        <ValidityBadge
                                            validity={document.validity}
                                        />
                                    )}
                                </td>
                                <td className={cn(td, "whitespace-nowrap")}>
                                    {document.uploader ?? "—"}
                                </td>
                                <td className={cn(td, "text-right")}>
                                    <Button variant="outline" size="sm" asChild>
                                        <a
                                            href={download.url(document.id)}
                                            aria-label={`Télécharger ${document.original_name}`}
                                        >
                                            <Download />
                                            Télécharger
                                        </a>
                                    </Button>
                                </td>
                            </tr>
                        ))}
                        {documents.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-10 text-center text-muted-foreground"
                                >
                                    Aucun document enregistré.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {replaced.length > 0 && (
                <div className="border-t px-5 py-2.5">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowReplaced((value) => !value)}
                        aria-expanded={showReplaced}
                        className="text-muted-foreground"
                    >
                        <ChevronDown
                            className={cn(
                                "transition-transform",
                                showReplaced && "rotate-180",
                            )}
                        />
                        {showReplaced ? "Masquer" : "Afficher"} les anciennes
                        versions ({replaced.length})
                    </Button>
                </div>
            )}
        </SectionCard>
    );
}

/**
 * Historique des engagements du fournisseur : bons de commande, consultations et marchés,
 * avec une synthèse en tête (nombre et montant par type, respect des délais, qualité).
 */
function EngagementsSection(props: Props) {
    const {
        procurements,
        totalAmount,
        qualityLabels,
        engagementSummary: summary,
    } = props;
    const { auth } = usePage().props;
    const [type, setType] = useState("all");
    const rows =
        type === "all"
            ? procurements
            : procurements.filter((procurement) => procurement.type === type);

    return (
        <SectionCard
            id="engagements"
            icon={Briefcase}
            title="Commandes & marchés"
            description={`${summary.count} engagement${summary.count > 1 ? "s" : ""} pour ${formatAmount(totalAmount)}${summary.last_awarded_at ? ` · dernier le ${formatDate(summary.last_awarded_at)}` : ""}.`}
            actions={
                auth.can.manageSuppliers && <EngagementDialog {...props} />
            }
            delay={140}
            bodyClassName="p-0"
        >
            <div className="grid gap-3 border-b p-5 sm:grid-cols-2 lg:grid-cols-5">
                {summary.by_type.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        onClick={() =>
                            setType(type === item.value ? "all" : item.value)
                        }
                        aria-pressed={type === item.value}
                        className={cn(
                            "rounded-md border bg-background p-3.5 text-left transition-colors hover:border-ink/40",
                            type === item.value &&
                                "border-ink ring-2 ring-brand",
                        )}
                    >
                        <TypeBadge type={item.value} label={item.label} />
                        <div className="mt-2 font-display text-2xl font-bold text-ink tabular-nums dark:text-white">
                            {item.count}
                        </div>
                        <div className="text-xs text-muted-foreground tabular-nums">
                            {formatAmount(item.amount)}
                        </div>
                    </button>
                ))}
                <div className="rounded-md border bg-background p-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        Respect des délais
                    </div>
                    <div className="mt-2 font-display text-2xl font-bold text-ink tabular-nums dark:text-white">
                        {summary.measured > 0
                            ? `${Math.round((summary.on_time / summary.measured) * 100)} %`
                            : "—"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {summary.measured > 0
                            ? `${summary.on_time}/${summary.measured} à temps`
                            : "Aucune réception"}
                    </div>
                </div>
                <div className="rounded-md border bg-background p-3.5">
                    <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        Qualité moyenne
                    </div>
                    <div className="mt-2">
                        <QualityStars
                            value={summary.average_quality}
                            labels={qualityLabels}
                            size="md"
                        />
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {summary.rated > 0
                            ? `${summary.rated} réception(s) notée(s)`
                            : "Aucune appréciation"}
                    </div>
                </div>
            </div>

            <div
                className="flex flex-wrap gap-1.5 border-b px-5 py-3"
                role="tablist"
            >
                {[{ value: "all", label: "Tous" }, ...summary.by_type].map(
                    (item) => (
                        <button
                            key={item.value}
                            type="button"
                            role="tab"
                            aria-selected={type === item.value}
                            onClick={() => setType(item.value)}
                            className={cn(
                                "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                                type === item.value
                                    ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                                    : "bg-background text-muted-foreground hover:text-foreground",
                            )}
                        >
                            {item.label}
                        </button>
                    ),
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className={tableHead}>
                        <tr className="border-b">
                            <th className={th}>Type</th>
                            <th className={th}>Référence et objet</th>
                            <th className={th}>Date</th>
                            <th className={th}>Exécution</th>
                            <th className={th}>Qualité</th>
                            <th className={cn(th, "text-right")}>Montant</th>
                            <th className={th}>Pièce</th>
                            {auth.can.manageSuppliers && (
                                <th className={th}>
                                    <span className="sr-only">Actions</span>
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((procurement) => (
                            <tr
                                key={procurement.id}
                                className={cn(
                                    "border-b align-top transition-colors last:border-0 hover:bg-muted/40",
                                    procurement.timeliness === "overdue" &&
                                        "bg-amber-50/60 dark:bg-amber-950/20",
                                )}
                            >
                                <td className={td}>
                                    <TypeBadge
                                        type={procurement.type}
                                        label={procurement.type_label}
                                    />
                                </td>
                                <td className={cn(td, "min-w-60")}>
                                    <div className="font-semibold text-ink dark:text-white">
                                        {procurement.reference}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {procurement.title}
                                    </div>
                                </td>
                                <td
                                    className={cn(
                                        td,
                                        "tabular-nums whitespace-nowrap",
                                    )}
                                >
                                    {formatDate(procurement.awarded_at)}
                                </td>
                                <td className={td}>
                                    <ExecutionCell procurement={procurement} />
                                </td>
                                <td className={td}>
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
                                <td
                                    className={cn(
                                        td,
                                        "text-right font-semibold whitespace-nowrap tabular-nums",
                                    )}
                                >
                                    {formatAmount(
                                        procurement.amount,
                                        procurement.currency,
                                    )}
                                </td>
                                <td className={td}>
                                    {procurement.has_document ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <a
                                                href={procurementDocument.url(
                                                    procurement.id,
                                                )}
                                                aria-label={`Télécharger ${procurement.document_name}`}
                                            >
                                                <Download />
                                                PDF
                                            </a>
                                        </Button>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            —
                                        </span>
                                    )}
                                </td>
                                {auth.can.manageSuppliers && (
                                    <td
                                        className={cn(
                                            td,
                                            "text-right whitespace-nowrap",
                                        )}
                                    >
                                        {procurement.state !== "cancelled" && (
                                            <CompletionDialog
                                                procurement={procurement}
                                                qualityLabels={qualityLabels}
                                            />
                                        )}
                                        <EngagementDialog
                                            {...props}
                                            procurement={procurement}
                                        />
                                    </td>
                                )}
                            </tr>
                        ))}
                        {rows.length === 0 && (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-4 py-10 text-center text-muted-foreground"
                                >
                                    Aucun engagement enregistré
                                    {type === "all" ? "." : " de ce type."}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </SectionCard>
    );
}

export default function SuppliersShow(props: Props) {
    const {
        supplier,
        documents,
        missingDocuments,
        procurements,
        totalAmount,
        history,
    } = props;
    const { auth } = usePage().props;
    const toRenew = documents.filter(
        (document) =>
            !document.replaced &&
            ["expired", "expiring"].includes(document.validity),
    ).length;

    const sections = useMemo<SectionLink[]>(
        () => [
            { id: "identite", label: "Identité", icon: Building2 },
            { id: "coordonnees", label: "Coordonnées", icon: Phone },
            { id: "selection", label: "Sélection", icon: BadgeCheck },
            {
                id: "documents",
                label: "Documents",
                icon: FileText,
                count: missingDocuments.length + toRenew || undefined,
                alert: missingDocuments.length + toRenew > 0,
            },
            {
                id: "engagements",
                label: "Commandes & marchés",
                icon: Briefcase,
                count: procurements.length,
            },
            ...(history.length > 0
                ? [{ id: "historique", label: "Historique", icon: History }]
                : []),
        ],
        [missingDocuments.length, toRenew, procurements.length, history.length],
    );

    return (
        <>
            <Head title={supplier.name} />
            <PageHero
                back={{ href: index.url(), label: "Fichier fournisseurs" }}
                eyebrow={
                    [supplier.code, ...supplier.domains, supplier.activity]
                        .filter(Boolean)
                        .join(" · ") || "Fournisseur"
                }
                title={supplier.name}
                description={
                    <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge
                            status={supplier.status}
                            label={supplier.status_label}
                        />
                        {supplier.status_reason && (
                            <span className="text-sm text-white/80">
                                {supplier.status_reason}
                            </span>
                        )}
                    </div>
                }
                actions={
                    <>
                        {auth.can.manageSuppliers && (
                            <Button size="lg" asChild>
                                <Link href={edit(supplier.id)}>
                                    <Pencil />
                                    Modifier la fiche
                                </Link>
                            </Button>
                        )}
                        {auth.can.changeSupplierStatus && (
                            <StatusDialog {...props} />
                        )}
                        {auth.can.recordPreselection && (
                            <PreselectionDialog
                                supplier={supplier}
                                grids={props.grids}
                                minScore={props.minScore}
                            />
                        )}
                        {auth.can.deleteSuppliers && supplier.deletable && (
                            <DeleteDialog supplier={supplier} />
                        )}
                    </>
                }
                stats={[
                    {
                        label: "Montant des engagements",
                        value: totalAmount,
                        format: (value) => formatCompactAmount(value),
                        title: formatAmount(totalAmount),
                    },
                    {
                        label: "Commandes & marchés",
                        value: procurements.length,
                    },
                    {
                        label: "Documents à renouveler",
                        value: toRenew,
                    },
                    {
                        label: "Documents manquants",
                        value: missingDocuments.length,
                    },
                ]}
            />

            <SectionNav sections={sections} />

            <div className={`${pageContainer} flex flex-col gap-6 py-8`}>
                <SectionCard
                    id="identite"
                    icon={Building2}
                    title="Identité de l'entreprise"
                    description={`Fiche créée par ${supplier.creator ?? "—"} le ${formatDate(supplier.created_at)}`}
                >
                    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <InfoTile
                            icon={Hash}
                            label="Numéro fournisseur"
                            value={supplier.code}
                            mono
                        />
                        <InfoTile
                            label="Forme juridique"
                            value={supplier.legal_form}
                        />
                        <InfoTile
                            label="Domaine d'activité"
                            value={supplier.activity}
                        />
                        <InfoTile
                            icon={CalendarDays}
                            label="Date de création"
                            value={
                                supplier.founded_at &&
                                formatDate(supplier.founded_at)
                            }
                        />
                        <InfoTile
                            label="Registre de commerce"
                            value={supplier.trade_register}
                            mono
                        />
                        <InfoTile label="NIF" value={supplier.tax_id} mono />
                        <InfoTile
                            label="NIS"
                            value={supplier.statistical_id}
                            mono
                        />
                        <InfoTile
                            label="Article d'imposition"
                            value={supplier.tax_article}
                            mono
                        />
                        <InfoTile
                            label="Nature"
                            value={supplier.business_type_label}
                        />
                        <InfoTile
                            label="Classe de qualification"
                            value={supplier.qualification_class}
                        />
                        <InfoTile
                            label="Moyens humains"
                            value={
                                supplier.staff_count != null &&
                                `${supplier.staff_count} personne(s)`
                            }
                        />
                        <InfoTile
                            label="Moyens matériels"
                            value={
                                supplier.equipment_count != null &&
                                `${supplier.equipment_count} article(s)`
                            }
                        />
                        <InfoTile
                            label="Capital social"
                            value={
                                supplier.share_capital != null &&
                                formatAmount(Number(supplier.share_capital))
                            }
                            className="sm:col-span-2"
                        />
                        <InfoTile
                            label="Chiffre d'affaires annuel moyen"
                            value={
                                supplier.average_revenue != null &&
                                formatAmount(Number(supplier.average_revenue))
                            }
                            className="sm:col-span-2"
                        />
                    </dl>
                    {supplier.observation && (
                        <div className="mt-4 rounded-md border-l-4 border-brand bg-brand-soft/60 px-4 py-3 dark:bg-white/5">
                            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                Observation
                            </p>
                            <p className="mt-1 text-sm whitespace-pre-line">
                                {supplier.observation}
                            </p>
                        </div>
                    )}
                </SectionCard>

                <SectionCard
                    id="coordonnees"
                    icon={Phone}
                    title="Coordonnées"
                    description="Cliquez sur un téléphone ou un e-mail pour appeler ou écrire."
                    delay={30}
                >
                    <div className="grid gap-5 lg:grid-cols-2">
                        <div className="grid content-start gap-3">
                            <p className="flex items-center gap-2 text-sm font-bold text-ink dark:text-white">
                                <Building2 className="size-4" aria-hidden />
                                Entreprise
                            </p>
                            <dl className="grid gap-3 sm:grid-cols-2">
                                <InfoTile
                                    icon={MapPin}
                                    label="Adresse"
                                    value={supplier.address}
                                    className="sm:col-span-2"
                                />
                                <InfoTile
                                    icon={MapPin}
                                    label="Wilaya"
                                    value={supplier.wilaya}
                                />
                                <InfoTile
                                    icon={Globe}
                                    label="Pays"
                                    value={supplier.country}
                                />
                                <InfoTile
                                    icon={Printer}
                                    label="Fax"
                                    value={supplier.fax}
                                />
                                <InfoTile
                                    icon={Phone}
                                    label="Téléphone"
                                    value={supplier.phone}
                                    href={
                                        supplier.phone
                                            ? `tel:${supplier.phone.replace(/\s+/g, "")}`
                                            : undefined
                                    }
                                />
                                <InfoTile
                                    icon={Mail}
                                    label="E-mail"
                                    value={supplier.email}
                                    href={
                                        supplier.email
                                            ? `mailto:${supplier.email}`
                                            : undefined
                                    }
                                    className="sm:col-span-2"
                                />
                            </dl>
                        </div>
                        <div className="grid content-start gap-3 rounded-lg border-2 border-dashed border-ink/10 p-4 dark:border-white/10">
                            <p className="flex items-center gap-2 text-sm font-bold text-ink dark:text-white">
                                <UserRound className="size-4" aria-hidden />
                                Personne à contacter
                            </p>
                            <dl className="grid gap-3">
                                <InfoTile
                                    icon={UserRound}
                                    label="Nom"
                                    value={supplier.contact_name}
                                />
                                <InfoTile
                                    icon={Briefcase}
                                    label="En qualité de"
                                    value={supplier.contact_title}
                                />
                                <InfoTile
                                    icon={Phone}
                                    label="Téléphone"
                                    value={supplier.contact_phone}
                                    href={
                                        supplier.contact_phone
                                            ? `tel:${supplier.contact_phone.replace(/\s+/g, "")}`
                                            : undefined
                                    }
                                />
                                <InfoTile
                                    icon={Mail}
                                    label="E-mail"
                                    value={supplier.contact_email}
                                    href={
                                        supplier.contact_email
                                            ? `mailto:${supplier.contact_email}`
                                            : undefined
                                    }
                                />
                            </dl>
                        </div>
                    </div>
                </SectionCard>

                <SelectionSection
                    supplier={supplier}
                    missingDocuments={props.missingPrequalificationDocuments}
                    grids={props.grids}
                    minScore={props.minScore}
                />

                <EngagementsSection {...props} />

                <DocumentsSection {...props} />

                {history.length > 0 && (
                    <SectionCard
                        id="historique"
                        icon={History}
                        title="Historique de la fiche"
                        description="Les cinq dernières actions. Le journal complet est dans « Journal des actions »."
                        delay={220}
                    >
                        <ol className="relative ml-2 border-l-2 border-muted pl-6">
                            {history.map((entry) => (
                                <li
                                    key={entry.id}
                                    className="relative pb-4 last:pb-0"
                                >
                                    <span
                                        aria-hidden
                                        className="absolute top-1.5 -left-[31px] size-3 rounded-full border-2 border-card bg-brand ring-2 ring-ink/20"
                                    />
                                    <p className="text-sm font-semibold">
                                        {actionLabels[entry.action] ??
                                            entry.action}
                                    </p>
                                    <p className="text-xs text-muted-foreground tabular-nums">
                                        {formatDateTime(entry.created_at)} ·{" "}
                                        {entry.user ?? "le système"}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </SectionCard>
                )}
            </div>
        </>
    );
}

SuppliersShow.layout = {
    breadcrumbs: [{ title: "Fichier fournisseurs", href: index() }],
};
