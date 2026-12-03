import { Head } from '@inertiajs/react';
import { pageContainer, PageHero } from '@/components/page-hero';
import { SupplierForm } from '@/components/supplier-form';
import { index, show, update } from '@/routes/suppliers';
import type { Option, SupplierFormData } from '@/types/suppliers';

export default function SuppliersEdit({
    supplier,
    businessTypes,
    lotOptions,
}: {
    supplier: SupplierFormData & { id: number; name: string };
    businessTypes: Option[];
    lotOptions: Option[];
}) {
    return (
        <>
            <Head title={`Modifier ${supplier.name}`} />
            <PageHero
                back={{ href: show.url(supplier.id), label: supplier.name }}
                eyebrow="Modification"
                title={supplier.name}
            />
            <div className={`${pageContainer} py-8`}>
                <SupplierForm
                    action={update(supplier.id)}
                    supplier={supplier}
                    businessTypes={businessTypes}
                    lotOptions={lotOptions}
                    cancelHref={show.url(supplier.id)}
                    submitLabel="Enregistrer"
                />
            </div>
        </>
    );
}

SuppliersEdit.layout = {
    breadcrumbs: [{ title: 'Fournisseurs', href: index() }],
};
