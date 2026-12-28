<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MapImageService;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

final class MapImageController extends Controller
{
    public function __invoke(Request $request, MapImageService $maps): Response
    {
        $request->validate([
            'designation' => [
                'required',
                'string',
                'max:90',
                'regex:/^[\pL\d][\pL\d .\'-]* \d+:\d+$/uD',
            ],
        ], [
            'designation.*' => 'Ange kommun och fastighetsbeteckning, till exempel Jönköping Månsarps-Boeryd 1:24.',
        ]);

        $result = $maps->generate($request->string('designation')->toString());

        return response($result, Response::HTTP_OK, [
            'Content-Type' => 'application/json',
            'Cache-Control' => 'private, no-store',
        ]);
    }
}
