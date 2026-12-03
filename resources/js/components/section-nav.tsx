import type { LucideIcon } from 'lucide-react';
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import { pageContainer } from '@/components/page-hero';
import { cn } from '@/lib/utils';

export type SectionLink = {
    id: string;
    label: string;
    icon: LucideIcon;
    count?: number;
    alert?: boolean;
};

// Menu principal collé en haut (80 px) + barre des rubriques (environ 50 px) + marge.
const OFFSET = 140;

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Rubriques collées en haut de la page : un clic fait défiler en douceur jusqu'à la section,
 * et la rubrique de la section visible est mise en évidence pendant le défilement.
 */
export function SectionNav({ sections }: { sections: SectionLink[] }) {
    const [active, setActive] = useState<string | undefined>(sections[0]?.id);
    const [indicator, setIndicator] = useState({ left: 0, width: 0 });
    const listRef = useRef<HTMLDivElement>(null);
    const lockedUntil = useRef(0);

    // Section visible : la dernière dont le haut a dépassé la barre des rubriques.
    useEffect(() => {
        let frame = 0;

        const update = () => {
            frame = 0;

            if (Date.now() < lockedUntil.current) {
                return;
            }

            const atBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 4;
            let current = sections[0]?.id;

            for (const section of sections) {
                const element = document.getElementById(section.id);

                if (
                    element &&
                    element.getBoundingClientRect().top <= OFFSET + 24
                ) {
                    current = section.id;
                }
            }

            setActive(atBottom ? sections.at(-1)?.id : current);
        };

        const onScroll = () => {
            if (!frame) {
                frame = requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(frame);
        };
    }, [sections]);

    // Le trait jaune glisse sous la rubrique active, qui reste visible sur petit écran.
    useLayoutEffect(() => {
        const list = listRef.current;
        const button = list?.querySelector<HTMLElement>(
            `[data-section="${active}"]`,
        );

        if (!list || !button) {
            return;
        }

        setIndicator({ left: button.offsetLeft, width: button.offsetWidth });

        const overflowLeft = button.offsetLeft < list.scrollLeft;
        const overflowRight =
            button.offsetLeft + button.offsetWidth >
            list.scrollLeft + list.clientWidth;

        if (overflowLeft || overflowRight) {
            list.scrollTo({
                left: button.offsetLeft - 16,
                behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            });
        }
    }, [active, sections]);

    const go = useCallback((id: string) => {
        const element = document.getElementById(id);

        if (!element) {
            return;
        }

        setActive(id);
        // Pendant l'animation, la rubrique cliquée reste active.
        lockedUntil.current = Date.now() + 900;
        window.scrollTo({
            top:
                element.getBoundingClientRect().top +
                window.scrollY -
                OFFSET +
                8,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
        window.history.replaceState(window.history.state, '', `#${id}`);
    }, []);

    return (
        <nav
            aria-label="Rubriques de la page"
            className="sticky top-20 z-30 border-b bg-background/90 shadow-[0_1px_0_0_var(--border)] backdrop-blur supports-[backdrop-filter]:bg-background/75"
        >
            <div className={pageContainer}>
                <div
                    ref={listRef}
                    className="relative -mx-2 flex [scrollbar-width:none] gap-1 overflow-x-auto px-2 [&::-webkit-scrollbar]:hidden"
                >
                    {sections.map(({ id, label, icon: Icon, count, alert }) => {
                        const isActive = active === id;

                        return (
                            <button
                                key={id}
                                type="button"
                                data-section={id}
                                aria-current={isActive ? 'true' : undefined}
                                onClick={() => go(id)}
                                className={cn(
                                    'group relative flex shrink-0 items-center gap-2 px-3 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors',
                                    isActive
                                        ? 'text-ink dark:text-white'
                                        : 'text-muted-foreground hover:text-ink dark:hover:text-white',
                                )}
                            >
                                <Icon
                                    className={cn(
                                        'size-4 transition-transform duration-300',
                                        isActive
                                            ? 'scale-110'
                                            : 'group-hover:-translate-y-0.5',
                                    )}
                                    aria-hidden
                                />
                                {label}
                                {count !== undefined && (
                                    <span
                                        className={cn(
                                            'rounded-full px-1.5 py-px text-[11px] tabular-nums transition-colors',
                                            alert
                                                ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-100'
                                                : isActive
                                                  ? 'bg-strong text-on-strong'
                                                  : 'bg-muted text-muted-foreground',
                                        )}
                                    >
                                        {count}
                                    </span>
                                )}
                                {alert && count === undefined && (
                                    <span
                                        className="size-1.5 rounded-full bg-amber-500"
                                        aria-label="À vérifier"
                                    />
                                )}
                            </button>
                        );
                    })}
                    <span
                        aria-hidden
                        className="pointer-events-none absolute bottom-0 h-[3px] rounded-t bg-brand transition-[left,width] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                        style={{ left: indicator.left, width: indicator.width }}
                    />
                </div>
            </div>
        </nav>
    );
}
