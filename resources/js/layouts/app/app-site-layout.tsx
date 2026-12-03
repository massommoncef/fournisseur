import { SiteFooter, SiteHeader } from '@/components/site-header';
import type { AppLayoutProps } from '@/types';

export default function AppSiteLayout({ children }: AppLayoutProps) {
    return (
        <div className="flex min-h-screen w-full flex-col">
            <SiteHeader />
            <main className="flex flex-1 flex-col">{children}</main>
            <SiteFooter />
        </div>
    );
}
