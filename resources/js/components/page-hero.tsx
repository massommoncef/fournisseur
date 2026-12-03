import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { CountUp } from '@/components/count-up';

export const pageContainer = 'mx-auto w-full max-w-7xl px-4 md:px-8';

export type HeroStat = {
    label: string;
    value: number;
    format?: (value: number) => string;
    title?: string;
};

type Props = {
    eyebrow: string;
    title: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    back?: { href: string; label: string };
    photo?: boolean;
    stats?: HeroStat[];
};

export function PageHero({
    eyebrow,
    title,
    description,
    actions,
    back,
    photo = false,
    stats,
}: Props) {
    return (
        <section className="relative isolate overflow-hidden bg-graphite text-white">
            {photo && (
                <>
                    <img
                        src="/images/hero-encc.jpg"
                        alt=""
                        className="absolute inset-0 -z-20 size-full object-cover object-[70%_30%]"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1c1c36]/90 via-[#1c1c36]/70 to-[#1c1c36]/20" />
                </>
            )}
            <div
                aria-hidden
                className="corner absolute right-0 bottom-0 -z-10 size-24 bg-brand md:size-40"
            />

            <div
                className={`${pageContainer} ${photo ? 'py-12 md:py-20' : 'py-8 md:py-12'}`}
            >
                {back && (
                    <Link
                        href={back.href}
                        className="rise mb-4 inline-flex items-center gap-1.5 text-sm text-white/85 transition-colors hover:text-brand"
                    >
                        <ArrowLeft className="size-4" aria-hidden />
                        {back.label}
                    </Link>
                )}

                <p className="rise text-sm font-semibold tracking-wide text-white/85 uppercase">
                    {eyebrow}
                </p>
                <h1
                    className="rise mt-2 max-w-4xl text-3xl leading-tight font-extrabold uppercase md:text-[2.6rem]"
                    style={{ animationDelay: '80ms' }}
                >
                    {title}
                </h1>
                <div className="rule mt-4" />

                {description && (
                    <div
                        className="rise mt-4 max-w-2xl text-white/90"
                        style={{ animationDelay: '160ms' }}
                    >
                        {description}
                    </div>
                )}

                {actions && (
                    <div
                        className="rise mt-6 flex flex-wrap items-center gap-3"
                        style={{ animationDelay: '240ms' }}
                    >
                        {actions}
                    </div>
                )}

                {stats && (
                    <dl className="mt-8 grid max-w-5xl grid-cols-2 gap-y-6 md:mt-12 lg:grid-cols-4">
                        {stats.map((stat, index) => (
                            <div
                                key={stat.label}
                                title={stat.title}
                                className="rise border-l-2 border-brand/80 pl-4"
                                style={{
                                    animationDelay: `${300 + index * 90}ms`,
                                }}
                            >
                                <dd className="font-display text-2xl font-bold md:text-3xl">
                                    <CountUp
                                        value={stat.value}
                                        format={stat.format}
                                    />
                                </dd>
                                <dt className="mt-1 text-sm text-white/85">
                                    {stat.label}
                                </dt>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </section>
    );
}

/** Action secondaire sur le bandeau sombre : verre dépoli, lisible, sans concurrencer le bouton jaune principal. */
export const heroGhostButton =
    'border-white/25 bg-white/10 text-white shadow-none backdrop-blur-sm hover:border-white/50 hover:bg-white/20 hover:text-white dark:border-white/25 dark:bg-white/10 dark:hover:bg-white/20';

/** Action irréversible sur le bandeau sombre. */
export const heroDangerButton =
    'border-red-300/40 bg-red-500/15 text-red-50 shadow-none hover:border-red-300/70 hover:bg-red-500/30 hover:text-white dark:border-red-300/40 dark:bg-red-500/15 dark:hover:bg-red-500/30';

export function SectionHeading({
    eyebrow,
    title,
    description,
    light = false,
}: {
    eyebrow: string;
    title: string;
    description?: React.ReactNode;
    light?: boolean;
}) {
    return (
        <div>
            <p
                className={`text-sm font-semibold tracking-wide uppercase ${light ? 'text-white/85' : 'text-muted-foreground'}`}
            >
                {eyebrow}
            </p>
            <h2
                className={`mt-1 text-2xl font-extrabold uppercase md:text-3xl ${light ? 'text-white' : 'text-ink'}`}
            >
                {title}
            </h2>
            <div className="rule mt-3" />
            {description && (
                <p
                    className={`mt-3 max-w-2xl ${light ? 'text-white/90' : 'text-muted-foreground'}`}
                >
                    {description}
                </p>
            )}
        </div>
    );
}
