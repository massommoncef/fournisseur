import { Form, Link } from "@inertiajs/react";
import {
    CheckboxGroup,
    Field,
    NativeSelect,
    Textarea,
} from "@/components/form-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { Option, SupplierFormData } from "@/types/suppliers";

type TextField = {
    name: Exclude<keyof SupplierFormData, "id" | "lots">;
    label: string;
    type?: string;
    required?: boolean;
    wide?: boolean;
    hint?: string;
    min?: number;
    max?: number;
    step?: string;
    placeholder?: string;
};

const sections: { title: string; fields: TextField[] }[] = [
    {
        title: "Identifiants légaux",
        fields: [
            { name: "tax_id", label: "NIF" },
            { name: "statistical_id", label: "NIS" },
            { name: "trade_register", label: "Registre de commerce" },
            { name: "tax_article", label: "Article d'imposition" },
        ],
    },
    {
        title: "Coordonnées de l'entreprise",
        fields: [
            { name: "address", label: "Adresse", wide: true },
            {
                name: "wilaya",
                label: "Wilaya",
                hint: "À laisser vide pour une entreprise étrangère.",
            },
            {
                name: "country",
                label: "Pays",
                placeholder: "Algérie",
                hint: "Le cahier des charges de préqualification n’admet que les entreprises nationales ou de droit algérien.",
            },
            { name: "phone", label: "Téléphone" },
            { name: "fax", label: "Fax" },
            { name: "email", label: "E-mail", type: "email", wide: true },
        ],
    },
    {
        title: "Personne à contacter",
        fields: [
            { name: "contact_name", label: "Nom et prénom" },
            {
                name: "contact_title",
                label: "En qualité de",
                placeholder: "Directeur commercial",
            },
            { name: "contact_phone", label: "Téléphone" },
            { name: "contact_email", label: "E-mail", type: "email" },
        ],
    },
];

// Annexe 4 et barème de l'analyse technique du cahier des charges de préqualification.
const capacityFields: TextField[] = [
    {
        name: "qualification_class",
        label: "Classe de qualification",
        type: "number",
        min: 1,
        max: 9,
        hint: "Entreprises de réalisation : de 1 à 9.",
    },
    {
        name: "staff_count",
        label: "Moyens humains (personnes)",
        type: "number",
        min: 0,
    },
    {
        name: "equipment_count",
        label: "Moyens matériels (articles)",
        type: "number",
        min: 0,
    },
    {
        name: "share_capital",
        label: "Capital social (DA)",
        type: "text",
        placeholder: "10 000 000",
    },
    {
        name: "average_revenue",
        label: "Chiffre d'affaires annuel moyen (DA)",
        type: "text",
        placeholder: "150 000 000",
        wide: true,
    },
];

function TextInputField({
    field,
    supplier,
    error,
}: {
    field: TextField;
    supplier?: SupplierFormData;
    error?: string;
}) {
    return (
        <Field
            id={field.name}
            label={field.label}
            required={field.required}
            error={error}
            hint={field.hint}
            className={field.wide ? "sm:col-span-2" : ""}
        >
            <Input
                id={field.name}
                name={field.name}
                type={field.type ?? "text"}
                required={field.required}
                min={field.min}
                max={field.max}
                step={field.step}
                placeholder={field.placeholder}
                defaultValue={supplier?.[field.name] ?? ""}
            />
        </Field>
    );
}

type Props = {
    action: { url: string; method: "post" | "put" };
    supplier?: SupplierFormData;
    businessTypes: Option[];
    lotOptions: Option[];
    cancelHref: string;
    submitLabel: string;
};

const fieldsetClass = "rise rounded-md border bg-card p-5";
const legendClass = "px-1.5 font-display font-bold text-ink";

export function SupplierForm({
    action,
    supplier,
    businessTypes,
    lotOptions,
    cancelHref,
    submitLabel,
}: Props) {
    return (
        <Form action={action} className="flex max-w-3xl flex-col gap-4">
            {({ processing, errors }) => (
                <>
                    <fieldset className={fieldsetClass}>
                        <legend className={legendClass}>Entreprise</legend>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                id="name"
                                label="Raison sociale"
                                required
                                error={errors.name}
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    defaultValue={supplier?.name ?? ""}
                                />
                            </Field>
                            <Field
                                id="code"
                                label="Numéro fournisseur"
                                error={errors.code}
                                hint="Laissé vide, il est attribué automatiquement."
                            >
                                <Input
                                    id="code"
                                    name="code"
                                    defaultValue={supplier?.code ?? ""}
                                    placeholder="F-00001"
                                />
                            </Field>
                            <Field
                                id="legal_form"
                                label="Forme juridique"
                                error={errors.legal_form}
                            >
                                <Input
                                    id="legal_form"
                                    name="legal_form"
                                    defaultValue={supplier?.legal_form ?? ""}
                                />
                            </Field>
                            <Field
                                id="founded_at"
                                label="Date de création de l'entreprise"
                                error={errors.founded_at}
                                hint="La présélection COPEO exige au moins trois ans d'existence."
                            >
                                <Input
                                    id="founded_at"
                                    name="founded_at"
                                    type="date"
                                    defaultValue={supplier?.founded_at ?? ""}
                                />
                            </Field>
                            <Field
                                id="activity"
                                label="Domaine d'activité"
                                error={errors.activity}
                                className="sm:col-span-2"
                            >
                                <Input
                                    id="activity"
                                    name="activity"
                                    defaultValue={supplier?.activity ?? ""}
                                />
                            </Field>
                        </div>
                    </fieldset>

                    <fieldset className={fieldsetClass}>
                        <legend className={legendClass}>
                            Domaines de travail et lots
                        </legend>
                        <p className="mb-3 text-sm text-muted-foreground">
                            Le domaine de travail du fournisseur découle des
                            lots cochés : lots 1 à 14 travaux, 15 à 34 services
                            et études, 35 à 60 fournitures. Il sera consulté
                            dans chacun des lots cochés.
                        </p>
                        <CheckboxGroup
                            name="lots"
                            legend="Lots du fournisseur"
                            options={lotOptions}
                            defaultValues={(supplier?.lots ?? []).map(String)}
                        />
                        <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                            {errors.lots ??
                                Object.entries(errors).find(([key]) =>
                                    key.startsWith("lots."),
                                )?.[1]}
                        </div>
                    </fieldset>

                    {sections.map((section) => (
                        <fieldset key={section.title} className={fieldsetClass}>
                            <legend className={legendClass}>
                                {section.title}
                            </legend>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {section.fields.map((field) => (
                                    <TextInputField
                                        key={field.name}
                                        field={field}
                                        supplier={supplier}
                                        error={errors[field.name]}
                                    />
                                ))}
                            </div>
                        </fieldset>
                    ))}

                    <fieldset className={fieldsetClass}>
                        <legend className={legendClass}>
                            Capacités (préqualification)
                        </legend>
                        <p className="mb-3 text-sm text-muted-foreground">
                            Ces informations alimentent le barème de l'analyse
                            technique de la COPEO : expérience, moyens humains
                            et matériels, qualification.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                id="business_type"
                                label="Nature de l'entreprise"
                                error={errors.business_type}
                                hint="Fournitures : fabricant 20 points, fournisseur 15 points."
                            >
                                <NativeSelect
                                    id="business_type"
                                    name="business_type"
                                    placeholder="Non renseignée"
                                    defaultValue={supplier?.business_type ?? ""}
                                    options={businessTypes}
                                />
                            </Field>
                            {capacityFields.map((field) => (
                                <TextInputField
                                    key={field.name}
                                    field={field}
                                    supplier={supplier}
                                    error={errors[field.name]}
                                />
                            ))}
                        </div>
                    </fieldset>

                    <fieldset className={fieldsetClass}>
                        <legend className={legendClass}>Observation</legend>
                        <Field
                            id="observation"
                            label="Observation"
                            error={errors.observation}
                        >
                            <Textarea
                                id="observation"
                                name="observation"
                                maxLength={2000}
                                defaultValue={supplier?.observation ?? ""}
                            />
                        </Field>
                    </fieldset>

                    <div className="flex gap-2">
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            {submitLabel}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={cancelHref}>Annuler</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
