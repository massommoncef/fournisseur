/**
 * Recherche de lots tolérante : par numéro (« 1 », « 01 », « lot 35 ») ou par nom, sans tenir compte
 * des majuscules, des accents ni des petites fautes de frappe (« equipments », « sidérurgique », « hydrolique »).
 * Le préfixe « Lot 01 · » du libellé est ignoré pour la recherche par nom.
 */

export const normalize = (text: string) =>
    text
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

const LABEL = /^\s*lot\s*(?:n\s*[°o]?\s*)?(\d+)\s*[·:\-–—]?\s*(.*)$/i;

export type SearchableLot = { number: number | null; words: string[] };

export function parseLot(label: string): SearchableLot {
    const match = label.match(LABEL);
    const name = match ? match[2] : label;

    return {
        number: match ? Number(match[1]) : null,
        words: normalize(name).split(' ').filter(Boolean),
    };
}

/** Distance d'édition avec inversion de deux lettres voisines (« euqip » → « equip » : une seule faute). */
function distance(a: string, b: string): number {
    const rows = a.length + 1;
    const cols = b.length + 1;
    const d: number[][] = Array.from({ length: rows }, (_, i) =>
        Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
    );

    for (let i = 1; i < rows; i++) {
        for (let j = 1; j < cols; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            d[i][j] = Math.min(
                d[i - 1][j] + 1,
                d[i][j - 1] + 1,
                d[i - 1][j - 1] + cost,
            );

            if (
                i > 1 &&
                j > 1 &&
                a[i - 1] === b[j - 2] &&
                a[i - 2] === b[j - 1]
            ) {
                d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        }
    }

    return d[a.length][b.length];
}

/** Fautes tolérées selon la longueur du mot tapé : aucune sous 4 lettres, une jusqu'à 6, deux au-delà. */
const tolerance = (length: number) => (length < 4 ? 0 : length < 7 ? 1 : 2);

/**
 * Score d'un mot tapé contre les mots du nom : 3 début de mot exact, 2 contenu dans un mot,
 * 1 avec faute de frappe, 0 sinon.
 */
function wordScore(token: string, words: string[]): number {
    let best = 0;
    const allowed = tolerance(token.length);

    for (const word of words) {
        if (word.startsWith(token)) {
            return 3;
        }

        if (token.length >= 3 && word.includes(token)) {
            best = Math.max(best, 2);
            continue;
        }

        if (allowed > 0) {
            // Début du mot, de longueur proche du mot tapé : le mot tapé peut être incomplet,
            // avoir une lettre de trop ou de moins (« hydrolique » → « hydrauliques »).
            for (
                let length = token.length - allowed;
                length <= token.length + allowed;
                length++
            ) {
                if (
                    length > 0 &&
                    length <= word.length &&
                    distance(token, word.slice(0, length)) <= allowed
                ) {
                    best = Math.max(best, 1);
                    break;
                }
            }
        }
    }

    return best;
}

/**
 * Correspondance d'un lot avec la recherche : null s'il ne correspond pas. `typo` indique qu'il n'est trouvé
 * qu'en tolérant une faute de frappe. Tous les mots tapés doivent correspondre ; « lot » et « n° » sont
 * ignorés, un nombre vise le numéro du lot.
 */
export function lotRelevance(
    query: string,
    lot: SearchableLot,
): { score: number; typo: boolean } | null {
    const tokens = normalize(query)
        .split(' ')
        .filter(
            (token) =>
                token !== '' &&
                token !== 'lot' &&
                token !== 'n' &&
                token !== 'no',
        );

    if (tokens.length === 0) {
        return { score: 0, typo: false };
    }

    let score = 0;
    let typo = false;

    for (const token of tokens) {
        if (/^\d+$/.test(token)) {
            if (lot.number === null || lot.number !== Number(token)) {
                return null;
            }

            score += 10;
            continue;
        }

        const points = wordScore(token, lot.words);

        if (points === 0) {
            return null;
        }

        score += points;
        typo ||= points === 1;
    }

    return { score, typo };
}
