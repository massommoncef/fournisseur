import { Head } from '@inertiajs/react';
import { pageContainer, PageHero } from '@/components/page-hero';
import { Pagination } from '@/components/pagination';
import { formatDateTime } from '@/lib/format';
import { index } from '@/routes/activity';
import type { Paginated } from '@/types/suppliers';

type Log = {
    id: number;
    action: string;
    subject_type: string | null;
    subject_label: string | null;
    user: string | null;
    ip_address: string | null;
    created_at: string;
    changes: { field: string; old: unknown; new: unknown }[];
};

const actions: Record<string, string> = {
    created: 'Création',
    updated: 'Modification',
    deleted: 'Suppression',
    downloaded: 'Téléchargement',
    login: 'Connexion',
};

const subjects: Record<string, string> = {
    Supplier: 'Fournisseur',
    SupplierDocument: 'Document',
    Procurement: 'Engagement',
    Lot: 'Lot',
    User: 'Compte',
};

const display = (value: unknown): string => {
    if (value === null || value === undefined || value === '') {
        return 'vide';
    }

    if (typeof value === 'boolean') {
        return value ? 'oui' : 'non';
    }

    return typeof value === 'object'
        ? JSON.stringify(value)
        : String(value as string | number);
};

export default function ActivityIndex({ logs }: { logs: Paginated<Log> }) {
    return (
        <>
            <Head title="Journal des actions" />
            <PageHero
                eyebrow="Traçabilité"
                title="Journal des actions"
                description="Consultation seule : ces lignes ne peuvent pas être modifiées depuis l'application."
            />

            <div className={`${pageContainer} flex flex-col gap-5 py-8`}>
                <div className="rise overflow-x-auto rounded-md border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground">
                            <tr className="border-b">
                                <th className="px-4 py-3 font-medium">Date</th>
                                <th className="px-4 py-3 font-medium">
                                    Utilisateur
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Action
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Élément
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Détail
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.data.map((log) => (
                                <tr
                                    key={log.id}
                                    className="border-b align-top last:border-0"
                                >
                                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                                        {formatDateTime(log.created_at)}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {log.user ?? 'Système'}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {actions[log.action] ?? log.action}
                                    </td>
                                    <td className="px-4 py-3">
                                        {log.subject_type && (
                                            <span className="text-muted-foreground">
                                                {subjects[log.subject_type] ??
                                                    log.subject_type}{' '}
                                                :{' '}
                                            </span>
                                        )}
                                        {log.subject_label ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {log.changes.map((change) => (
                                            <div key={change.field}>
                                                {change.field} :{' '}
                                                {display(change.old)} →{' '}
                                                {display(change.new)}
                                            </div>
                                        ))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination page={logs} />
            </div>
        </>
    );
}

ActivityIndex.layout = {
    breadcrumbs: [{ title: 'Journal des actions', href: index() }],
};
