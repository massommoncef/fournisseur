<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Règles communes aux pièces jointes (documents, cahiers des charges, factures proforma).
 * Les fichiers vont sur le disque privé sous un nom aléatoire et ne sortent que par une route contrôlée.
 */
final class PrivateUpload
{
    public const MAX_KILOBYTES = 10240;

    /**
     * Le contenu réel (mimes) et l'extension déclarée (extensions) sont vérifiés tous les deux.
     *
     * @return list<string>
     */
    public static function rules(bool $required = true): array
    {
        return [
            $required ? 'required' : 'nullable',
            'file',
            'mimes:pdf,jpg,jpeg,png',
            'extensions:pdf,jpg,jpeg,png',
            'max:'.self::MAX_KILOBYTES,
        ];
    }

    /**
     * @return array{path: string, original_name: string}
     */
    public static function store(UploadedFile $file, string $directory): array
    {
        $path = $file->store($directory, 'local');

        // Un échec d'écriture ne doit jamais enregistrer une pièce sans fichier.
        if ($path === false) {
            throw new RuntimeException("Impossible d'enregistrer le fichier sur le disque privé.");
        }

        return [
            'path' => $path,
            'original_name' => self::cleanName($file->getClientOriginalName(), $file->extension()),
        ];
    }

    public static function download(?string $path, ?string $name): StreamedResponse
    {
        abort_unless($path !== null && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->download($path, $name ?? basename($path));
    }

    /**
     * Le nom d'origine ne sert qu'à l'affichage et au téléchargement : on retire chemins et caractères de contrôle.
     */
    private static function cleanName(string $name, string $extension): string
    {
        $name = preg_replace('/[\x00-\x1F\x7F\/\\\\]/u', '', basename(str_replace('\\', '/', $name))) ?? '';
        $name = Str::limit(trim($name), 150, '');

        return $name !== '' ? $name : "piece.{$extension}";
    }
}
