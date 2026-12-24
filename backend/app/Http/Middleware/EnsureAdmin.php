<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;

use Closure;

use Illuminate\Http\Request;

use Symfony\Component\HttpFoundation\Response;

final class EnsureAdmin
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->admin) {
            return response()->json([
                'message' => 'Admin access is required.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
