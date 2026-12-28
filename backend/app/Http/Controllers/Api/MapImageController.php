<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

final class MapImageController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'designation' => [
                'required',
                'string',
                'max:90',
                'regex:/^[\pL\d][\pL\d .\'-]* \d+:\d+$/uD',
            ],
        ], [
            'designation.*' => 'Ange kommun och fastighetsbeteckning, till exempel Jönköping Månsarps-Boeryd 1:24.',
        ]);

        return response()->json($validated, 200, ['Cache-Control' => 'private, no-store']);
    }
}
