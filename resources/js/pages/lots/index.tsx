import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Field, NativeSelect } from '@/components/form-controls';
import { pageContainer, PageHero } from '@/components/page-hero';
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
import { index, store, update } from '@/routes/lots';
import { index as suppliers } from '@/routes/suppliers';
import type { LotRow, Option } from '@/types/suppliers';

type Props = {
    lots: LotRow[];
    parts: Option[];
};

function lotTitle(lot: LotRow): string {
    return lot.number === null
        ? lot.name
        : `Lot ${String(lot.number).padStart(2, '0')} · ${lot.name}`;
}

function LotDialog({ lot, parts }: { lot?: LotRow; parts: Option[] }) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {lot ? (
                    <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Modifier ${lot.name}`}
                    >
                        <Pencil />
                        Modifier
                    </Button>
                ) : (
                    <Button size="lg">
                        <Plus />
                        Nouveau lot
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {lot ? `Modifier « ${lotTitle(lot)} »` : 'Nouveau lot'}
                    </DialogTitle>
                </DialogHeader>
                <Form
                    action={lot ? update(lot.id) : store()}
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
                                <Field
                                    id="lot_number"
                                    label="Référence"
                                    error={errors.number}
                                >
                                    <Input
                                        id="lot_number"
                                        name="number"
                                        type="number"
                                        min={1}
                                        max={999}
                                        defaultValue={lot?.number ?? ''}
                                    />
                                </Field>
                                <Field
                                    id="lot_part"
                                    label="Prestation"
                                    error={errors.part}
                                >
                                    <NativeSelect
                                        id="lot_part"
                                        name="part"
                                        placeholder="Non classé"
                                        defaultValue={lot?.part ?? ''}
                                        options={parts}
                                    />
                                </Field>
                            </div>
                            <Field
                                id="lot_name"
                                label="Nom du lot"
                                required
                                error={errors.name}
                            >
                                <Input
                                    id="lot_name"
                                    name="name"
                                    required
                                    maxLength={120}
                                    defaultValue={lot?.name ?? ''}
                                />
                            </Field>
                            <Field
                                id="lot_description"
                                label="Description"
                                error={errors.description}
                            >
                                <Input
                                    id="lot_description"
                                    name="description"
                                    maxLength={255}
                                    defaultValue={lot?.description ?? ''}
                                />
                            </Field>
                            <label className="flex items-start gap-2.5 text-sm">
                                <input
                                    type="checkbox"
                                    name="requires_equipment_list"
                                    value="1"
                                    defaultChecked={
                                        lot?.requires_equipment_list
                                    }
                                    className="mt-0.5 size-4 accent-(--strong)"
                                />
                                <span>
                                    La liste des moyens matériels est exigée
                                    pour la présélection COPEO (dossier
                                    technique du cahier des charges)
                                </span>
                            </label>
                            {lot && (
                                <label className="flex items-start gap-2.5 text-sm">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        value="1"
                                        defaultChecked={lot.is_active}
                                        className="mt-0.5 size-4 accent-(--strong)"
                                    />
                                    <span>
                                        Actif : proposé pour les nouvelles
                                        fiches fournisseurs
                                    </span>
                                </label>
                            )}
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

export default function LotsIndex({ lots, parts }: Props) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Lots" />
            <PageHero
                eyebrow="Référentiel"
                title="Lots"
                description="Les lots sont regroupés par domaine de travail : travaux, services et études, fournitures. Un fournisseur peut avoir plusieurs lots."
                actions={auth.can.manageLots && <LotDialog parts={parts} />}
            />

            <div className={`${pageContainer} py-8`}>
                <div className="rise overflow-x-auto rounded-md border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/60 text-left text-muted-foreground">
                            <tr className="border-b">
                                <th className="px-5 py-3 font-semibold">Lot</th>
                                <th className="px-5 py-3 font-semibold whitespace-nowrap">
                                    Domaine de travail
                                </th>
                                <th className="px-5 py-3 text-right font-semibold whitespace-nowrap">
                                    Fournisseurs actifs
                                </th>
                                <th className="px-5 py-3 font-semibold">
                                    État
                                </th>
                                {auth.can.manageLots && (
                                    <th className="px-5 py-3">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {lots.map((lot) => (
                                <tr
                                    key={lot.id}
                                    className={`border-b last:border-0 ${lot.is_active ? '' : 'text-muted-foreground'}`}
                                >
                                    <td className="px-5 py-3.5">
                                        <Link
                                            href={suppliers({
                                                query: { lot: String(lot.id) },
                                            })}
                                            className="font-display font-bold text-ink hover:underline dark:text-white"
                                        >
                                            {lotTitle(lot)}
                                        </Link>
                                        <div className="text-xs text-muted-foreground">
                                            {[
                                                lot.description,
                                                lot.requires_equipment_list
                                                    ? 'Liste des moyens matériels exigée (COPEO)'
                                                    : null,
                                            ]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        {lot.part_label ?? '—'}
                                    </td>
                                    <td
                                        className="px-5 py-3.5 text-right font-semibold tabular-nums"
                                        title={`${lot.suppliers_count} fournisseur(s) en tout, dont ${lot.active_suppliers_count} actif(s)`}
                                    >
                                        {lot.active_suppliers_count}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        {lot.is_active ? 'Actif' : 'Désactivé'}
                                    </td>
                                    {auth.can.manageLots && (
                                        <td className="px-5 py-2 text-right">
                                            <LotDialog
                                                lot={lot}
                                                parts={parts}
                                            />
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                    Les chiffres comptent les fournisseurs actifs de chaque lot.
                    Un lot n'est jamais supprimé : il est désactivé pour garder
                    l'historique.
                </p>
            </div>
        </>
    );
}

LotsIndex.layout = {
    breadcrumbs: [{ title: 'Lots', href: index() }],
};
