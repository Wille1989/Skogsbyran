<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;
use Symfony\Component\HttpFoundation\Response;

final class UseExistingSession
{
    /** @param Closure(Request): Response $next */
    public function handle(Request $request, Closure $next): Response
    {
        // Public reads can recognize a signed-in administrator without starting a guest session.
        if (! $request->hasCookie(config('session.cookie'))) {
            return $next($request);
        }

        return app(EnsureFrontendRequestsAreStateful::class)->handle($request, $next);
    }
}
