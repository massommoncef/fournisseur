import { Form } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    MinusCircle,
    PackageCheck,
    Star,
    XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Field, Textarea } from '@/components/form-controls';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { complete } from '@/routes/procurements';
import type { ProcurementRow, Timeliness } from '@/types/suppliers';

/**
 * Appréciation de la prestation, de 1 à 5 étoiles.
 */
export function QualityStars({
    value,
    labels,
    size = 'sm',
}: {
    value: number | null;
    labels?: Record<number, string>;
    size?: 'sm' | 'md';
}) {
    if (value === null) {
        return <span className="text-xs text-muted-foreground">—</span>;
    }

    const rounded = Math.round(value);

    return (
        <span
            className="inline-flex items-center gap-1"
            title={labels?.[rounded]}
            aria-label={`${value} sur 5${labels?.[rounded] ? `, ${labels[rounded]}` : ''}`}
        >
            <span className="inline-flex" aria-hidden>
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={cn(
                            size === 'md' ? 'size-4' : 'size-3.5',
                            star <= rounded
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-muted-foreground/40',
                        )}
                    />
                ))}
            </span>
            {!Number.isInteger(value) && (
                <span className="text-xs font-semibold tabular-nums">
                    {value.toLocaleString('fr-FR')}
                </span>
            )}
        </span>
    );
}

const timelinessStyles: Record<
    Timeliness,
    { icon: LucideIcon; className: string; label: (days: number) => string }
> = {
    on_time: {
        icon: CheckCircle2,
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
        label: () => 'Achevée dans les délais',
    },
    late: {
        icon: XCircle,
        className:
            'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
        label: (days) => `Achevée avec ${days} j de retard`,
    },
    overdue: {
        icon: AlertTriangle,
        className:
            'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
        label: (days) => `En retard de ${days} j`,
    },
    running: {
        icon: Clock,
        className:
            'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
        label: () => 'En cours, dans les délais',
    },
    unknown: {
        icon: MinusCircle,
        className: 'border-border bg-muted text-muted-foreground',
        label: () => 'Délai non renseigné',
    },
};

export function TimelinessBadge({
    timeliness,
    delayDays,
}: {
    timeliness: Timeliness;
    delayDays: number;
}) {
    const { icon: Icon, className, label } = timelinessStyles[timeliness];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
                className,
            )}
        >
            <Icon className="size-3" aria-hidden />
            {label(delayDays)}
        </span>
    );
}

/**
 * Exécution d'un engagement en une cellule : date prévue, date réelle et respect du délai.
 */
export function ExecutionCell({
    procurement,
}: {
    procurement: ProcurementRow;
}) {
    return (
        <div className="grid gap-1">
            <TimelinessBadge
                timeliness={procurement.timeliness}
                delayDays={procurement.delay_days}
            />
            <span className="text-xs text-muted-foreground tabular-nums">
                Prévue : {formatDate(procurement.due_at)}
                {procurement.completed_at &&
                    ` · réelle : ${formatDate(procurement.completed_at)}`}
            </span>
        </div>
    );
}

const today = () => new Date().toLocaleDateString('en-CA');

/**
 * Réception de l'engagement : date réelle d'achèvement et appréciation. Alimente la synthèse de la fiche fournisseur.
 */
export function CompletionDialog({
    procurement,
    qualityLabels,
}: {
    procurement: ProcurementRow;
    qualityLabels: Record<number, string>;
}) {
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState(procurement.quality_rating ?? 0);
    const done = procurement.completed_at !== null;

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);
                setRating(procurement.quality_rating ?? 0);
            }}
        >
            <DialogTrigger asChild>
                <Button variant={done ? 'ghost' : 'outline'} size="sm">
                    <PackageCheck />
                    {done ? 'Corriger' : 'Réceptionner'}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Réception : {procurement.reference}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                    La date réelle d'achèvement et l'appréciation de la
                    prestation sont reprises sur la fiche du fournisseur
                    (respect des délais et qualité moyenne).
                </p>
                <Form
                    action={complete(procurement.id)}
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                    options={{ preserveScroll: true }}
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field
                                    id={`due-${procurement.id}`}
                                    label="Date prévue d'achèvement"
                                    error={errors.due_at}
                                    hint={
                                        !procurement.due_at &&
                                        'Non renseignée : sans elle, le respect du délai ne peut pas être mesuré.'
                                    }
                                >
                                    <Input
                                        id={`due-${procurement.id}`}
                                        name="due_at"
                                        type="date"
                                        min={
                                            procurement.awarded_at ?? undefined
                                        }
                                        defaultValue={procurement.due_at ?? ''}
                                    />
                                </Field>
                                <Field
                                    id={`completed-${procurement.id}`}
                                    label="Achevée le"
                                    required
                                    error={errors.completed_at}
                                >
                                    <Input
                                        id={`completed-${procurement.id}`}
                                        name="completed_at"
                                        type="date"
                                        required
                                        min={
                                            procurement.awarded_at ?? undefined
                                        }
                                        max={today()}
                                        defaultValue={
                                            procurement.completed_at ?? today()
                                        }
                                    />
                                </Field>
                            </div>

                            <fieldset className="grid gap-2">
                                <legend className="mb-2 text-sm font-medium">
                                    Appréciation de la prestation *
                                </legend>
                                <div
                                    role="radiogroup"
                                    aria-label="Appréciation"
                                    className="flex flex-wrap gap-1.5"
                                >
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <label
                                            key={value}
                                            className={cn(
                                                'flex cursor-pointer flex-col items-center gap-1 rounded-md border px-3 py-2 text-xs transition-colors',
                                                rating === value
                                                    ? 'border-strong bg-brand-soft'
                                                    : 'hover:bg-muted',
                                            )}
                                        >
                                            <input
                                                type="radio"
                                                name="quality_rating"
                                                value={value}
                                                checked={rating === value}
                                                onChange={() =>
                                                    setRating(value)
                                                }
                                                className="sr-only"
                                                required
                                            />
                                            <span className="inline-flex">
                                                {Array.from(
                                                    { length: value },
                                                    (_, index) => (
                                                        <Star
                                                            key={index}
                                                            className="size-3.5 fill-amber-400 text-amber-500"
                                                            aria-hidden
                                                        />
                                                    ),
                                                )}
                                            </span>
                                            {qualityLabels[value]}
                                        </label>
                                    ))}
                                </div>
                                {errors.quality_rating && (
                                    <p className="text-sm text-red-600 dark:text-red-400">
                                        {errors.quality_rating}
                                    </p>
                                )}
                            </fieldset>

                            <Field
                                id={`note-${procurement.id}`}
                                label="Observation (réserves, retard justifié...)"
                                error={errors.completion_note}
                            >
                                <Textarea
                                    id={`note-${procurement.id}`}
                                    name="completion_note"
                                    maxLength={255}
                                    defaultValue={
                                        procurement.completion_note ?? ''
                                    }
                                />
                            </Field>

                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Enregistrer la réception
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
