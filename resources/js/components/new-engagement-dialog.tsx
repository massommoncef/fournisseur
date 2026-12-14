import { Form } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { FormSelect } from '@/components/form-select';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store as storeProcurement } from '@/routes/suppliers/procurements';
import type { Option } from '@/types/suppliers';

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

/**
 * Saisie d'un engagement (bon de commande, consultation, marché) depuis la page « Commandes & marchés » :
 * le fournisseur est choisi dans la liste, puis l'engagement lui est rattaché comme depuis sa fiche.
 */
export function NewEngagementDialog({
    suppliers,
    procurementTypes,
    procurementStates,
}: {
    suppliers: Option[];
    procurementTypes: Option[];
    procurementStates: Option[];
}) {
    const [open, setOpen] = useState(false);
    const [supplierId, setSupplierId] = useState('');

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);

                if (!value) {
                    setSupplierId('');
                }
            }}
        >
            <DialogTrigger asChild>
                <Button size="lg">
                    <Plus />
                    Nouvel engagement
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Nouvel engagement</DialogTitle>
                    <DialogDescription>
                        Bon de commande, consultation ou marché : choisissez le
                        fournisseur qui l'a obtenu.
                    </DialogDescription>
                </DialogHeader>

                {suppliers.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Aucun fournisseur n'est encore enregistré. Créez d'abord
                        la fiche du fournisseur dans le menu « Fournisseurs ».
                    </p>
                ) : (
                    <Form
                        action={storeProcurement(Number(supplierId) || 0)}
                        className="grid gap-4"
                        onSuccess={() => {
                            setOpen(false);
                            setSupplierId('');
                        }}
                    >
                        {({ processing, errors }) => (
                            <>
                                <Field id="new_supplier" label="Fournisseur">
                                    <FormSelect
                                        id="new_supplier"
                                        value={supplierId}
                                        onValueChange={setSupplierId}
                                        placeholder="Choisir le fournisseur"
                                        options={suppliers}
                                    />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        id="new_type"
                                        label="Type d’engagement"
                                        error={errors.type}
                                    >
                                        <FormSelect
                                            id="new_type"
                                            name="type"
                                            defaultValue={
                                                procurementTypes[0]?.value
                                            }
                                            options={procurementTypes}
                                        />
                                    </Field>
                                    <Field
                                        id="new_state"
                                        label="État"
                                        error={errors.state}
                                    >
                                        <FormSelect
                                            id="new_state"
                                            name="state"
                                            defaultValue={
                                                procurementStates[1]?.value ??
                                                procurementStates[0]?.value
                                            }
                                            options={procurementStates}
                                        />
                                    </Field>
                                </div>
                                <Field
                                    id="new_reference"
                                    label="Référence (n° de bon de commande, de consultation ou de marché)"
                                    error={errors.reference}
                                >
                                    <Input
                                        id="new_reference"
                                        name="reference"
                                        required
                                    />
                                </Field>
                                <Field
                                    id="new_title"
                                    label="Objet"
                                    error={errors.title}
                                >
                                    <Input id="new_title" name="title" required />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <Field
                                        id="new_amount"
                                        label="Montant (DZD)"
                                        error={errors.amount}
                                    >
                                        <Input
                                            id="new_amount"
                                            name="amount"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                        />
                                    </Field>
                                    <Field
                                        id="new_awarded_at"
                                        label="Date de l’engagement"
                                        error={errors.awarded_at}
                                    >
                                        <Input
                                            id="new_awarded_at"
                                            name="awarded_at"
                                            type="date"
                                        />
                                    </Field>
                                    <Field
                                        id="new_due_at"
                                        label="Date prévue d’achèvement"
                                        error={errors.due_at}
                                    >
                                        <Input
                                            id="new_due_at"
                                            name="due_at"
                                            type="date"
                                        />
                                    </Field>
                                </div>
                                <Field
                                    id="new_document"
                                    label="Pièce jointe : bon de commande, contrat, PV… (PDF, JPG ou PNG, 10 Mo maximum)"
                                    error={errors.document}
                                >
                                    <Input
                                        id="new_document"
                                        name="document"
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                    />
                                </Field>
                                <Button
                                    type="submit"
                                    disabled={processing || supplierId === ''}
                                >
                                    {processing && <Spinner />}
                                    Enregistrer
                                </Button>
                            </>
                        )}
                    </Form>
                )}
            </DialogContent>
        </Dialog>
    );
}
