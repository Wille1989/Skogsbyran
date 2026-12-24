<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSiteTextsRequest;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

final class SiteTextController extends Controller
{
    public function index(): JsonResponse
    {
        $texts = DB::table('site_texts')->pluck('value', 'name');

        return response()->json(['texts' => (object) $texts->all()]);
    }

    public function update(UpdateSiteTextsRequest $request): JsonResponse
    {
        $rows = [];

        foreach ($request->validated('texts') as $name => $value) {
            $rows[] = ['name' => $name, 'value' => $value];
        }

        DB::table('site_texts')->upsert($rows, ['name'], ['value']);

        return $this->index();
    }
}
