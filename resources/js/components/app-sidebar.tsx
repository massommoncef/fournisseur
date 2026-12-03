import { Link, usePage } from "@inertiajs/react";
import { Building2, FileText, History, Layers, LayoutGrid } from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { dashboard } from "@/routes";
import { index as activity } from "@/routes/activity";
import { index as lots } from "@/routes/lots";
import { index as procurements } from "@/routes/procurements";
import { index as suppliers } from "@/routes/suppliers";
import type { NavItem } from "@/types";

export function AppSidebar() {
    const { auth } = usePage().props;

    const mainNavItems: NavItem[] = [
        ...(auth.can.viewDashboard
            ? [
                  {
                      title: "Tableau de bord",
                      href: dashboard(),
                      icon: LayoutGrid,
                  },
              ]
            : []),
        { title: "Fichier fournisseurs", href: suppliers(), icon: Building2 },
        { title: "Commandes & marchés", href: procurements(), icon: FileText },
        { title: "Lots", href: lots(), icon: Layers },
        ...(auth.can.viewActivity
            ? [
                  {
                      title: "Journal des actions",
                      href: activity(),
                      icon: History,
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
