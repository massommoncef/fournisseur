<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * En-têtes de sécurité ajoutés à chaque réponse : pas d'affichage dans un cadre externe,
 * pas d'interprétation du type de fichier par le navigateur, pas de fuite d'adresse vers d'autres sites.
 */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        // Jeton à usage unique : seuls les scripts de l'application, portant ce jeton, peuvent s'exécuter.
        $nonce = Vite::useCspNonce();

        $response = $next($request);

        $headers = $response->headers;

        // Politique de sécurité du contenu. En local, le serveur de développement Vite est servi depuis une autre adresse :
        // la politique ne s'applique donc qu'en dehors de l'environnement local (recette, production, tests).
        if (! app()->environment('local')) {
            $headers->set('Content-Security-Policy', implode('; ', [
                "default-src 'self'",
                "script-src 'self' 'nonce-{$nonce}'",
                "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data: blob:",
                "font-src 'self' data:",
                "connect-src 'self'",
                "object-src 'none'",
                "base-uri 'self'",
                "form-action 'self'",
                "frame-ancestors 'self'",
            ]));
        }
        $headers->set('X-Content-Type-Options', 'nosniff');
        $headers->set('X-Frame-Options', 'SAMEORIGIN');
        $headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
        $headers->set('Cross-Origin-Opener-Policy', 'same-origin');

        if ($request->isSecure()) {
            $headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        return $response;
    }
}
