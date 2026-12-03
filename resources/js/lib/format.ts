const amountFormatter = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function formatAmount(
    amount: number | null | undefined,
    currency = 'DZD',
): string {
    if (amount === null || amount === undefined) {
        return '—';
    }

    return `${amountFormatter.format(amount)} ${currency}`;
}

const compactFormatter = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function formatCompactAmount(amount: number, currency = 'DZD'): string {
    if (amount >= 1_000_000_000) {
        return `${compactFormatter.format(amount / 1_000_000_000)} Mds ${currency}`;
    }

    if (amount >= 1_000_000) {
        return `${compactFormatter.format(amount / 1_000_000)} M ${currency}`;
    }

    return formatAmount(amount, currency);
}

export function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    // Les dates sans heure sont lues en local pour éviter un décalage d'un jour.
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);

    return date.toLocaleDateString('fr-FR');
}

export function formatDateTime(value: string): string {
    return new Date(value).toLocaleString('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short',
    });
}
