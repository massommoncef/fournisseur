import { Form, Head, usePage } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Field, NativeSelect } from '@/components/form-controls';
import { pageContainer, PageHero } from '@/components/page-hero';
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
import { Spinner } from '@/components/ui/spinner';
import { formatDate, formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { destroy, index, store, update } from '@/routes/users';

/**
 * Page « Comptes » : réservée à l'administrateur.
 * Il crée les comptes, attribue les profils et peut remplacer un mot de passe oublié.
 */

type Account = {
    id: number;
    name: string;
    email: string;
    role: string;
    role_label: string;
    created_at: string | null;
    last_login: string | null;
};

type RoleOption = { value: string; label: string; description: string };

type Props = { users: Account[]; roles: RoleOption[] };

const roleTones: Record<string, string> = {
    manager_dca: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
    manager_dus: 'border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200',
    agent_dca: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
    agent_dus: 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-300',
    director: 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
    admin: 'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200',
};

function RoleBadge({ role, label }: { role: string; label: string }) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-sm border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap',
                roleTones[role] ?? roleTones.agent_dca,
            )}
        >
            {label}
        </span>
    );
}

/** Suppression d'un compte, après confirmation. Jamais proposée sur son propre compte. */
function DeleteAccountDialog({ account }: { account: Account }) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-700 hover:bg-red-50 hover:text-red-800 dark:text-red-400 dark:hover:bg-red-950"
                    aria-label={`Supprimer le compte de ${account.name}`}
                >
                    <Trash2 />
                    Supprimer
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Supprimer le compte de {account.name} ?</DialogTitle>
                    <DialogDescription>
                        La personne ne pourra plus se connecter. Les fiches, documents et engagements qu'elle a saisis sont
                        conservés, et la suppression est inscrite au journal des actions.
                    </DialogDescription>
                </DialogHeader>
                <Form action={destroy(account.id)} onSuccess={() => setOpen(false)} className="flex justify-end gap-2">
                    {({ processing }) => (
                        <>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit" variant="destructive" disabled={processing}>
                                {processing && <Spinner />}
                                Supprimer le compte
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

/** Création d'un compte, ou modification d'un compte existant. */
function AccountDialog({
    roles,
    account,
    self,
}: {
    roles: RoleOption[];
    account?: Account;
    self?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const editing = account !== undefined;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {editing ? (
                    <Button variant="ghost" size="sm" aria-label={`Modifier le compte de ${account.name}`}>
                        <Pencil />
                        Modifier
                    </Button>
                ) : (
                    <Button size="lg">
                        <Plus />
                        Nouveau compte
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {editing ? `Modifier le compte de ${account.name}` : 'Nouveau compte'}
                    </DialogTitle>
                    <DialogDescription>
                        {editing
                            ? 'Laissez le mot de passe vide pour le garder inchangé.'
                            : 'Communiquez le mot de passe à la personne : elle pourra le changer dans « Mon compte ».'}
                    </DialogDescription>
                </DialogHeader>
                <Form
                    action={editing ? update(account.id) : store()}
                    className="grid gap-4"
                    onSuccess={() => setOpen(false)}
                    resetOnSuccess
                >
                    {({ processing, errors }) => (
                        <>
                            <Field id={`name-${account?.id ?? 'new'}`} label="Nom et prénom" required error={errors.name}>
                                <Input id={`name-${account?.id ?? 'new'}`} name="name" required defaultValue={account?.name} />
                            </Field>
                            <Field id={`email-${account?.id ?? 'new'}`} label="Adresse e-mail" required error={errors.email}>
                                <Input
                                    id={`email-${account?.id ?? 'new'}`}
                                    name="email"
                                    type="email"
                                    required
                                    defaultValue={account?.email}
                                />
                            </Field>
                            <Field
                                id={`role-${account?.id ?? 'new'}`}
                                label="Profil"
                                required
                                error={errors.role}
                                hint={self ? 'Vous ne pouvez pas modifier votre propre profil.' : undefined}
                            >
                                <NativeSelect
                                    id={`role-${account?.id ?? 'new'}`}
                                    name="role"
                                    required
                                    defaultValue={account?.role ?? roles[2]?.value}
                                    options={roles}
                                    disabled={self}
                                />
                                {self && <input type="hidden" name="role" value={account?.role} />}
                            </Field>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field
                                    id={`password-${account?.id ?? 'new'}`}
                                    label={editing ? 'Nouveau mot de passe' : 'Mot de passe'}
                                    required={!editing}
                                    error={errors.password}
                                >
                                    <Input
                                        id={`password-${account?.id ?? 'new'}`}
                                        name="password"
                                        type="password"
                                        autoComplete="new-password"
                                        required={!editing}
                                    />
                                </Field>
                                <Field
                                    id={`password-confirmation-${account?.id ?? 'new'}`}
                                    label="Confirmation"
                                    required={!editing}
                                >
                                    <Input
                                        id={`password-confirmation-${account?.id ?? 'new'}`}
                                        name="password_confirmation"
                                        type="password"
                                        autoComplete="new-password"
                                        required={!editing}
                                    />
                                </Field>
                            </div>
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                {editing ? 'Enregistrer' : 'Créer le compte'}
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

export default function UsersIndex({ users, roles }: Props) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Comptes" />
            <PageHero
                eyebrow="Administration"
                title="Comptes utilisateurs"
                description="Créez les comptes des utilisateurs et attribuez à chacun son profil. Chaque création, modification ou suppression est inscrite au journal des actions."
                actions={<AccountDialog roles={roles} />}
                stats={[
                    { label: 'Comptes', value: users.length },
                    { label: 'Jamais connectés', value: users.filter((user) => !user.last_login).length },
                ]}
            />

            <div className={`${pageContainer} grid gap-6 py-8`}>
                <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Les profils">
                    {roles.map((role) => (
                        <div key={role.value} className="rounded-md border bg-card p-4">
                            <div className="flex items-center justify-between gap-2">
                                <RoleBadge role={role.value} label={role.label} />
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {(() => {
                                        const count = users.filter((user) => user.role === role.value).length;

                                        return `${count} compte${count > 1 ? 's' : ''}`;
                                    })()}
                                </span>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">{role.description}</p>
                        </div>
                    ))}
                </section>

                <div className="overflow-x-auto rounded-md border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/60 text-left text-muted-foreground">
                            <tr className="border-b">
                                <th className="px-5 py-3 font-semibold">Utilisateur</th>
                                <th className="px-5 py-3 font-semibold">Profil</th>
                                <th className="px-5 py-3 font-semibold">Créé le</th>
                                <th className="px-5 py-3 font-semibold">Dernière connexion</th>
                                <th className="px-5 py-3">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => {
                                const self = user.id === auth.user?.id;

                                return (
                                    <tr key={user.id} className="border-b last:border-0 hover:bg-muted/40">
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
                                                    {user.role === 'admin' ? (
                                                        <ShieldCheck className="size-4" aria-hidden />
                                                    ) : (
                                                        <UserRound className="size-4" aria-hidden />
                                                    )}
                                                </span>
                                                <span>
                                                    <span className="block font-semibold text-ink dark:text-white">
                                                        {user.name}
                                                        {self && (
                                                            <span className="ml-2 text-xs font-normal text-muted-foreground">
                                                                (vous)
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className="block text-xs text-muted-foreground">{user.email}</span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <RoleBadge role={user.role} label={user.role_label} />
                                        </td>
                                        <td className="px-5 py-3.5 tabular-nums">{formatDate(user.created_at)}</td>
                                        <td className="px-5 py-3.5 tabular-nums">
                                            {user.last_login ? (
                                                formatDateTime(user.last_login)
                                            ) : (
                                                <span className="text-muted-foreground">Jamais connecté</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex justify-end gap-1">
                                                <AccountDialog roles={roles} account={user} self={self} />
                                                {!self && <DeleteAccountDialog account={user} />}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <KeyRound className="size-4" aria-hidden />
                    Un utilisateur qui a oublié son mot de passe peut aussi le réinitialiser par e-mail depuis la page de connexion.
                </p>
            </div>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [{ title: 'Comptes', href: index() }],
};
