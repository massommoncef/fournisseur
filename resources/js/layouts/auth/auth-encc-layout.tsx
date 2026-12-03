import AppLogoIcon from '@/components/app-logo-icon';
import type { AuthLayoutProps } from '@/types';

export default function AuthEnccLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh lg:grid-cols-[1.25fr_1fr]">
            <aside className="relative isolate hidden flex-col justify-end overflow-hidden p-14 text-white lg:flex">
                <img
                    src="/images/hero-encc.jpg"
                    alt=""
                    className="absolute inset-0 -z-20 size-full object-cover object-[70%_30%]"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1c1c36]/95 via-[#1c1c36]/55 to-[#1c1c36]/10" />

                <p className="rise text-sm font-semibold tracking-wide uppercase">
                    Application interne ENCC
                </p>
                <p
                    className="rise mt-3 font-display text-5xl leading-tight font-extrabold uppercase"
                    style={{ animationDelay: '100ms' }}
                >
                    Gestion des
                    <br />
                    <span className="text-brand">fournisseurs</span>
                </p>
                <div className="rule mt-5" />
                <p
                    className="rise mt-5 max-w-lg text-lg text-white/90"
                    style={{ animationDelay: '200ms' }}
                >
                    Fiches, documents administratifs, commandes et marchés,
                    réunis au même endroit.
                </p>
            </aside>

            <div className="relative flex items-center justify-center overflow-hidden p-6 md:p-10">
                <div
                    aria-hidden
                    className="corner absolute right-0 bottom-0 size-28 bg-brand md:size-44"
                />
                <div className="relative w-full max-w-sm">
                    <div className="rise flex flex-col items-center gap-3 text-center">
                        <AppLogoIcon className="size-24" />
                        <h1 className="mt-2 text-2xl font-extrabold text-ink uppercase">
                            {title}
                        </h1>
                        <div className="rule" />
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    <div
                        className="rise mt-8"
                        style={{ animationDelay: '150ms' }}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
