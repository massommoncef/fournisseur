const normalize = (value: string) =>
    value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();

/**
 * Surligne dans un texte les mots recherchés (sans tenir compte des accents ni des majuscules).
 */
export function Highlight({
    text,
    query,
}: {
    text: string | null | undefined;
    query: string | undefined;
}) {
    if (!text) {
        return null;
    }

    const words = (query ?? '')
        .split(/\s+/)
        .map(normalize)
        .filter((word) => word.length > 0);

    if (words.length === 0) {
        return <>{text}</>;
    }

    // La normalisation garde une lettre par caractère d'origine pour les lettres latines courantes.
    const haystack = normalize(text);

    if (haystack.length !== text.length) {
        return <>{text}</>;
    }

    const marks: boolean[] = Array.from({ length: text.length }, () => false);

    for (const word of words) {
        let from = haystack.indexOf(word);

        while (from !== -1) {
            marks.fill(true, from, from + word.length);
            from = haystack.indexOf(word, from + word.length);
        }
    }

    const parts: { text: string; marked: boolean }[] = [];

    for (let index = 0; index < text.length; index++) {
        const last = parts.at(-1);

        if (last && last.marked === marks[index]) {
            last.text += text[index];
        } else {
            parts.push({ text: text[index], marked: marks[index] });
        }
    }

    return (
        <>
            {parts.map((part, index) =>
                part.marked ? (
                    <mark
                        key={index}
                        className="rounded-[2px] bg-brand px-0.5 text-navy"
                    >
                        {part.text}
                    </mark>
                ) : (
                    <span key={index}>{part.text}</span>
                ),
            )}
        </>
    );
}
