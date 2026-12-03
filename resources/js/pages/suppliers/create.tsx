import { Head } from '@inertiajs/react';
import { pageContainer, PageHero } from '@/components/page-hero';
import { SupplierForm } from '@/components/supplier-form';
import { create, index, store } from '@/routes/suppliers';
import type { Option } from '@/types/suppliers';

export default function SuppliersCreate({
    businessTypes,
    lotOptions,
}: {
    businessTypes: Option[];
    lotOptions: Option[];
}) {
    return (
        <>
            <Head title="Nouveau fournisseur" />
            <PageHero
                back={{ href: index.url(), label: 'Fournisseurs' }}
                eyebrow="Fichier fournisseurs"
                title="Nouveau fournisseur"
                description="La fiche restera en attente jusqu'à sa validation par un responsable."
            />
            <div className={`${pageContainer} py-8`}>
                <SupplierForm
                    action={store()}
                    businessTypes={businessTypes}
                    lotOptions={lotOptions}
                    cancelHref={index.url()}
                    submitLabel="Créer le fournisseur"
                />
            </div>
        </>
    );
}

SuppliersCreate.layout = {
    breadcrumbs: [
        { title: 'Fournisseurs', href: index() },
        { title: 'Nouveau', href: create() },
    ],
};
