<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyCmsApiKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $expectedKey = config('cms.api_key');

        // Public read-only mode when CMS_API_KEY is not configured.
        if (! is_string($expectedKey) || trim($expectedKey) === '') {
            return $next($request);
        }

        $providedKey = $request->header('X-API-Key') ?: $request->bearerToken();

        if (! is_string($providedKey) || ! hash_equals($expectedKey, $providedKey)) {
            return response()->json([
                'message' => 'Unauthorized: invalid or missing CMS API key.',
            ], 401);
        }

        return $next($request);
    }
}
