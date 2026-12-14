import { Link, usePage } from "@inertiajs/react";
import {
    Building2,
    FileText,
    History,
    KeyRound,
    Layers,
    LayoutGrid,
    Menu,
} from "lucide-react";
import AppLogoIcon from "@/components/app-logo-icon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { UserMenuContent } from "@/components/user-menu-content";
import { useInitials } from "@/hooks/use-initials";
import { cn } from "@/lib/utils";
import { dashboard } from "@/routes";
import { index as activity } from "@/routes/activity";
import { index as users } from "@/routes/users";
import { index as lots } from "@/routes/lots";
import { index as procurements } from "@/routes/procurements";
import { index as suppliers } from "@/routes/suppliers";

function CornerMark() {
    return (
        <svg
            aria-hidden
            viewBox="0 0 120 80"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 h-full w-24 md:w-32"
        >
            <polygon points="0,0 96,0 0,62" fill="var(--brand)" />
            <polygon points="96,0 120,0 0,78 0,62" fill="var(--graphite)" />
        </svg>
    );
}

export function SiteHeader() {
    const { auth } = usePage().props;
    const { url } = usePage();
    const getInitials = useInitials();

    const items = [
        ...(auth.can.viewDashboard
            ? [
                  {
                      title: "Tableau de bord",
                      hint: "Vue d’ensemble et alertes",
                      href: dashboard.url(),
                      icon: LayoutGrid,
                  },
              ]
            : []),
        {
            title: "Fournisseurs",
            hint: "Fiches, domaines et documents",
            href: suppliers.url(),
            icon: Building2,
        },
        {
            title: "Commandes & marchés",
            hint: "Bons de commande, consultations, marchés",
            href: procurements.url(),
            icon: FileText,
        },
        {
            title: "Lots",
            hint: "Lots par domaine de travail",
            href: lots.url(),
            icon: Layers,
        },
        ...(auth.can.viewActivity
            ? [
                  {
                      title: "Journal",
                      hint: "Historique des actions",
                      href: activity.url(),
                      icon: History,
                  },
              ]
            : []),
        ...(auth.can.manageUsers
            ? [
                  {
                      title: "Comptes",
                      hint: "Créer et modifier les comptes",
                      href: users.url(),
                      icon: KeyRound,
                  },
              ]
            : []),
    ];

    const isActive = (href: string) => url.split("?")[0].startsWith(href);

    return (
        <header className="sticky top-0 z-40 border-b bg-background/95 shadow-xs backdrop-blur">
            <div className="relative flex h-20 items-center gap-4 pr-4 pl-4 md:pr-8 md:pl-10">
                <CornerMark />

                <Link
                    href={dashboard()}
                    className="relative flex shrink-0 items-center gap-3"
                >
                    <AppLogoIcon className="size-14 shadow-sm" />
                    {/* Le nom complet laisse la place au menu sur les écrans intermédiaires. */}
                    <span className="hidden text-xs leading-tight font-semibold tracking-wide text-graphite uppercase sm:block lg:hidden 2xl:block">
                        Entreprise nationale
                        <br />
                        de charpente et de
                        <br />
                        chaudronnerie
                    </span>
                </Link>

                {/* Grand écran : toutes les rubriques sont visibles. */}
                <nav
                    aria-label="Navigation principale"
                    className="relative ml-4 hidden items-center gap-4 lg:flex xl:ml-8 xl:gap-6 2xl:ml-12 2xl:gap-7"
                >
                    {items.map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            aria-current={
                                isActive(item.href) ? "page" : undefined
                            }
                            className="nav-link relative font-display text-[13px] font-bold whitespace-nowrap text-foreground xl:text-sm"
                        >
                            {item.title}
                        </Link>
                    ))}
                </nav>

                <div className="relative ml-auto flex items-center gap-3">
                    {auth.role_label && (
                        <span className="hidden rounded-sm bg-brand-soft px-2.5 py-1 text-xs font-semibold text-ink sm:inline">
                            {auth.role_label}
                        </span>
                    )}

                    {/* Petit écran : un bouton bien visible, à droite, ouvre toutes les rubriques. */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                className="h-10 gap-2 rounded-md bg-strong px-3.5 text-strong-accent shadow-md hover:-translate-y-0 hover:bg-strong/90 lg:hidden"
                                aria-label="Ouvrir le menu"
                            >
                                <Menu className="size-5" />
                                <span className="font-display font-bold">
                                    Menu
                                </span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="flex w-80 flex-col gap-0 p-0"
                        >
                            <div className="flex items-center gap-3 border-b bg-graphite px-5 py-4 text-white">
                                <AppLogoIcon className="size-10" />
                                <div>
                                    <SheetTitle className="text-white">
                                        Menu
                                    </SheetTitle>
                                    {auth.role_label && (
                                        <p className="text-xs text-white/75">
                                            Connecté en tant que{" "}
                                            {auth.role_label.toLowerCase()}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <nav
                                aria-label="Navigation principale"
                                className="flex flex-col gap-1 overflow-y-auto p-3"
                            >
                                {items.map((item) => {
                                    const active = isActive(item.href);

                                    return (
                                        <SheetClose asChild key={item.title}>
                                            <Link
                                                href={item.href}
                                                aria-current={
                                                    active ? "page" : undefined
                                                }
                                                className={cn(
                                                    "flex items-center gap-3 rounded-md border-l-4 px-3 py-3 transition-colors",
                                                    active
                                                        ? "border-brand bg-brand-soft text-ink"
                                                        : "border-transparent hover:bg-muted",
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        "grid size-9 shrink-0 place-items-center rounded-md",
                                                        active
                                                            ? "bg-strong text-strong-accent"
                                                            : "bg-muted text-muted-foreground",
                                                    )}
                                                >
                                                    <item.icon
                                                        className="size-4.5"
                                                        aria-hidden
                                                    />
                                                </span>
                                                <span>
                                                    <span className="block font-display text-sm font-bold">
                                                        {item.title}
                                                    </span>
                                                    <span className="block text-xs text-muted-foreground">
                                                        {item.hint}
                                                    </span>
                                                </span>
                                            </Link>
                                        </SheetClose>
                                    );
                                })}
                            </nav>
                        </SheetContent>
                    </Sheet>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="size-10 rounded-full p-1"
                                aria-label="Menu du compte"
                            >
                                <Avatar className="size-9 rounded-full">
                                    <AvatarFallback className="rounded-full bg-graphite text-white">
                                        {getInitials(auth.user?.name ?? "")}
                                    </AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            {auth.user && <UserMenuContent user={auth.user} />}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}

export function SiteFooter() {
    return (
        <footer className="mt-auto bg-graphite text-white">
            <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 md:px-8">
                <div className="flex items-center gap-3">
                    <AppLogoIcon className="size-10" />
                    <span className="text-xs leading-tight font-semibold tracking-wide uppercase">
                        Entreprise nationale de charpente
                        <br />
                        et de chaudronnerie
                    </span>
                </div>
                <p className="text-sm text-white/85">
                    Application interne · Accès réservé au personnel autorisé
                </p>
            </div>
        </footer>
    );
}
