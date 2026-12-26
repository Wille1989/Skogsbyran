<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AreaRequest;
use App\Modules\Location\Data\AreaData;
use App\Modules\Location\Models\Area;
use App\Modules\Property\Models\Property;
use App\Services\AreaService;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controllers\HasMiddleware;

final class AreaController extends Controller implements HasMiddleware
{
    public function __construct(
        private readonly AreaService $areaService
    ) {
    }

    /** @return list<Closure> */
    public static function middleware(): array
    {
        return [static function (Request $request, Closure $next) {
            abort_unless(config('services.interactive_maps'), 404);

            return $next($request);
        }];
    }

    public function index(Property $property): JsonResponse
    {
        return response()->json(
            $this->areaService->listForProperty($property)
        );
    }

    public function store(AreaRequest $request, Property $property): JsonResponse
    {
        $area = $this->areaService->create($property, AreaData::fromRequest($request));

        return response()->json($area, Response::HTTP_CREATED);
    }

    public function show(Property $property, Area $area): JsonResponse
    {
        return response()->json($this->areaService->show($property, $area));
    }

    public function update(AreaRequest $request, Property $property, Area $area): JsonResponse
    {
        $updatedArea = $this->areaService->replace($property, $area, AreaData::fromRequest($request));

        return response()->json($updatedArea);
    }

    public function destroy(Property $property, Area $area): Response
    {
        $this->areaService->delete($property, $area);

        return response()->noContent();
    }
}
