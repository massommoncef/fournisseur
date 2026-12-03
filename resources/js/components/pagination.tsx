import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types/suppliers';

export function Pagination({ page }: { page: Paginated<unknown> }) {
    if (page.total === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>
                {page.from} à {page.to} sur {page.total}
            </span>
            {page.last_page > 1 && (
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!page.prev_page_url}
                        asChild={!!page.prev_page_url}
                    >
                        {page.prev_page_url ? (
                            <Link href={page.prev_page_url} preserveScroll>
                                Précédent
                            </Link>
                        ) : (
                            'Précédent'
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!page.next_page_url}
                        asChild={!!page.next_page_url}
                    >
                        {page.next_page_url ? (
                            <Link href={page.next_page_url} preserveScroll>
                                Suivant
                            </Link>
                        ) : (
                            'Suivant'
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
}
