<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSiteTextsRequest;
use App\Services\SiteImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

final class SiteTextController extends Controller
{
    public function __construct(private readonly SiteImageService $images)
    {
    }

    public function index(): JsonResponse
    {
        $texts = DB::table('site_texts')->pluck('value', 'name');

        return response()->json([
            'texts' => (object) $texts->all(),
            'images' => (object) $this->images->urls(),
        ]);
    }

    public function update(UpdateSiteTextsRequest $request): JsonResponse
    {
        return DB::transaction(function () use ($request): JsonResponse {
            $rows = [];

            foreach ($request->validated('texts', []) as $name => $value) {
                $rows[] = ['name' => $name, 'value' => $value];
            }

            if ($rows !== []) {
                DB::table('site_texts')->upsert($rows, ['name'], ['value']);
            }

            $this->images->update($request->validated('images', []), $request->validated('resets', []));

            return $this->index();
        });
    }
}
