<?php

namespace Database\Seeders\Support;

/**
 * Générateur minimal de PDF (A4, texte et traits) pour les pièces de démonstration :
 * cahiers des charges, factures proforma, documents administratifs. Aucune dépendance externe.
 * Les pages portent toutes la mention « document fictif ».
 */
final class DemoPdf
{
    private const WIDTH = 595;

    private const HEIGHT = 842;

    /** @var list<string> */
    private array $pages = [];

    private string $current = '';

    private float $y = 0;

    public function __construct(private readonly string $footer = 'Document fictif généré pour la démonstration. Sans valeur légale.')
    {
        $this->newPage();
    }

    public function newPage(): self
    {
        if ($this->current !== '') {
            $this->closePage();
        }

        $this->current = ' ';
        $this->y = self::HEIGHT - 56;

        return $this;
    }

    /**
     * Texte à une position précise (origine en haut à gauche, en points).
     */
    public function text(float $x, float $top, string $text, float $size = 10, bool $bold = false, string $color = '0 0 0'): self
    {
        $font = $bold ? 'F2' : 'F1';
        $y = self::HEIGHT - $top;
        $this->current .= "BT {$color} rg /{$font} {$size} Tf {$x} {$y} Td (".self::escape($text).") Tj ET\n";

        return $this;
    }

    /**
     * Texte qui suit le précédent, avec retour à la ligne automatique et saut de page si besoin.
     */
    public function write(string $text, float $size = 10, bool $bold = false, float $indent = 56, float $after = 4): self
    {
        $maxChars = (int) floor((self::WIDTH - $indent - 56) / ($size * 0.5));

        foreach (explode("\n", wordwrap($text, max(20, $maxChars), "\n", true)) as $line) {
            if ($this->y < 80) {
                $this->newPage();
            }

            $this->text($indent, self::HEIGHT - $this->y, $line, $size, $bold);
            $this->y -= $size * 1.45;
        }

        $this->y -= $after;

        return $this;
    }

    public function gap(float $points = 10): self
    {
        $this->y -= $points;

        return $this;
    }

    /**
     * Position verticale courante, mesurée depuis le haut de la page.
     */
    public function cursor(): float
    {
        return self::HEIGHT - $this->y;
    }

    public function moveTo(float $top): self
    {
        $this->y = self::HEIGHT - $top;

        return $this;
    }

    public function line(float $x1, float $top1, float $x2, float $top2, float $width = 0.6): self
    {
        $this->current .= sprintf("%.2f w %.2f %.2f m %.2f %.2f l S\n", $width, $x1, self::HEIGHT - $top1, $x2, self::HEIGHT - $top2);

        return $this;
    }

    public function fill(float $x, float $top, float $width, float $height, string $color = '0.95 0.95 0.95'): self
    {
        $this->current .= sprintf("%s rg %.2f %.2f %.2f %.2f re f 0 0 0 rg\n", $color, $x, self::HEIGHT - $top - $height, $width, $height);

        return $this;
    }

    /**
     * En-tête commun : émetteur à gauche, titre à droite, bandeau jaune.
     */
    public function header(string $issuer, string $issuerDetails, string $title): self
    {
        $this->fill(0, 0, self::WIDTH, 8, '1 0.945 0.07');
        $this->text(56, 50, $issuer, 13, true);
        $line = 66;

        foreach (explode("\n", $issuerDetails) as $detail) {
            $this->text(56, $line, $detail, 8.5, false, '0.3 0.3 0.3');
            $line += 11;
        }

        $this->text(330, 50, $title, 15, true);
        $this->line(56, max($line, 80) + 6, self::WIDTH - 56, max($line, 80) + 6, 1.2);
        $this->moveTo(max($line, 80) + 30);

        return $this;
    }

    public function output(): string
    {
        $this->closePage();

        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            3 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
            4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
        ];
        $kids = [];
        $next = 5;

        foreach ($this->pages as $index => $content) {
            $content .= sprintf("BT 0.45 0.45 0.45 rg /F1 7.5 Tf 56 30 Td (%s) Tj ET\n", self::escape($this->footer.'   Page '.($index + 1).'/'.count($this->pages)));
            $pageId = $next++;
            $contentId = $next++;
            $kids[] = "{$pageId} 0 R";
            $objects[$pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '.self::WIDTH.' '.self::HEIGHT."] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents {$contentId} 0 R >>";
            $objects[$contentId] = '<< /Length '.strlen($content)." >>\nstream\n{$content}endstream";
        }

        $objects[2] = '<< /Type /Pages /Kids ['.implode(' ', $kids).'] /Count '.count($kids).' >>';
        ksort($objects);

        $pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
        $offsets = [];

        foreach ($objects as $id => $body) {
            $offsets[$id] = strlen($pdf);
            $pdf .= "{$id} 0 obj\n{$body}\nendobj\n";
        }

        $xref = strlen($pdf);
        $count = count($objects) + 1;
        $pdf .= "xref\n0 {$count}\n0000000000 65535 f \n";

        foreach ($offsets as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }

        return $pdf."trailer\n<< /Size {$count} /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n";
    }

    private function closePage(): void
    {
        if ($this->current !== '') {
            $this->pages[] = $this->current;
            $this->current = '';
        }
    }

    /**
     * Les polices standard du PDF attendent du Windows-1252 : on convertit, puis on échappe.
     */
    private static function escape(string $text): string
    {
        $text = strtr($text, ['’' => "'", '–' => '-', '—' => '-', '…' => '...', "\u{202F}" => ' ', "\u{00A0}" => ' ']);
        $encoded = mb_convert_encoding($text, 'Windows-1252', 'UTF-8');

        return strtr($encoded, ['\\' => '\\\\', '(' => '\\(', ')' => '\\)', "\r" => '', "\n" => ' ']);
    }
}
