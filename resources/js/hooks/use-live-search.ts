import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type Filters = Record<string, string | undefined>;

const DEBOUNCE_MS = 300;

/**
 * Recherche en direct : la liste se met à jour pendant la frappe,
 * sans attendre un clic ni la touche Entrée.
 */
export function useLiveSearch(url: string, filters: Filters) {
    const current = filters.search ?? '';
    const [search, setSearch] = useState(current);
    const [loading, setLoading] = useState(false);
    // Pendant une remise à zéro, la recherche différée ne doit pas réappliquer les anciens filtres.
    const resetting = useRef(false);

    const go = (query: Filters, onFinish?: () => void) =>
        router.get(
            url,
            Object.fromEntries(
                Object.entries(query).filter(([, value]) => value),
            ),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => {
                    setLoading(false);
                    onFinish?.();
                },
            },
        );

    const visit = (next: Filters) => go({ ...filters, search, ...next });

    const reset = () => {
        resetting.current = true;
        setSearch('');
        go({}, () => {
            resetting.current = false;
        });
    };

    useEffect(() => {
        if (search === current || resetting.current) {
            return;
        }

        const timer = setTimeout(() => visit({}), DEBOUNCE_MS);

        return () => clearTimeout(timer);
    });

    return { search, setSearch, visit, reset, loading };
}
