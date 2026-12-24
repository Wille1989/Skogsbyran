<?php

declare(strict_types=1);

namespace App\Services;

use App\Modules\Activity\Enums\EventType;
use App\Modules\Property\Models\Property;

use Illuminate\Support\Facades\DB;

final class DetailsService
{
    public function __construct(
        private readonly ActivityService $activityService,
        private readonly PropertyPublicationService $publicationService
    ) {
    }

    /**
     * Patch an existing property's details.
     *
     * @param  array<string, mixed>  $validated
     */
    public function update(Property $property, array $validated): void
    {
        DB::transaction(function () use ($property, $validated): void {
            $property = Property::query()->lockForUpdate()->findOrFail($property->id);

            $property->fill($validated);

            if ($this->publicationService->save($property)) {
                $this->activityService->record(EventType::PropertyUpdated, $property);
            }
        });
    }
}
