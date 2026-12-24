<?php

declare(strict_types=1);

namespace App\Services;

use App\Infrastructure\Storage\ObjectStorage;
use App\Modules\Activity\Enums\EventType;
use App\Modules\Image\Models\ImageVariant;
use App\Modules\Location\Data\AreaData;
use App\Modules\Location\Data\LocationData;
use App\Modules\Property\Models\Property;
use App\Presenters\PropertyPresenter;

use Illuminate\Support\Facades\DB;

use Throwable;

final class PropertyService
{
    public function __construct(
        private readonly ImageService $imageService,
        private readonly AreaService $areaService,
        private readonly LocationService $locationService,
        private readonly PropertyPresenter $propertyPresenter,
        private readonly ActivityService $activityService,
        private readonly PropertyPublicationService $publicationService,
        private readonly DocumentService $documentService,
        private readonly ObjectStorage $storage,
    ) {
    }

    /**
     * @return array<string, array<int, array<string, mixed>>>
     */
    public function collection(bool $includeUnpublished = false): array
    {
        $properties = Property::query()
            ->with([
                'primaryImage.variants',
                'primaryImage.adjustment',
                'location',
            ])
            ->when(!$includeUnpublished, fn ($query) => $query->where('is_visible', true))
            ->orderByDesc('id')
            ->get();

        return $this->propertyPresenter->collectionWrapped($properties, includeSchedules: $includeUnpublished);
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    public function find(Property $property, bool $includeSchedules = false): array
    {
        return $this->propertyPresenter->wrapped($property, $includeSchedules);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @param  list<AreaData>  $areas
     * @return array<string, array<string, mixed>>
     */
    public function create(array $validated, array $areas = [], ?LocationData $location = null): array
    {
        $property = DB::transaction(function () use ($validated, $areas, $location): Property {
            $property = Property::query()->create(
                [...$validated['details'], 'is_visible' => false]
            );

            if ($location !== null) {
                $this->locationService->replace($property, $location);
            }

            foreach ($areas as $area) {
                $this->areaService->create(
                    $property,
                    $area
                );
            }

            if (! empty($validated['images'])) {
                $this->imageService->store(
                    $property,
                    [
                        'images' => $validated['images'],
                    ]
                );
            }

            $this->activityService->record(EventType::PropertyCreated, $property);

            $property->is_visible = (bool) ($validated['details']['is_visible'] ?? true);

            $this->publicationService->save($property);

            return $property->load([
                'images.metadata',
                'images.adjustment',
                'images.variants',
                'documents.variants',
                'areas.location',
                'areas.points',
                'location.pois',
            ]);
        });

        return $this->propertyPresenter->wrapped($property, includeSchedules: true);
    }

    public function delete(Property $property): bool
    {
        DB::transaction(function () use ($property): void {
            $locked = Property::withTrashed()->lockForUpdate()->findOrFail($property->id);

            if (! $locked->trashed()) {
                $locked->delete();
            }
        });

        // Make the property inaccessible before any irreversible storage calls.
        try {
            DB::afterCommit(fn () => $this->finishDeletion($property->id));
        } catch (Throwable $exception) {
            report($exception);

            return false;
        }

        return true;
    }

    public function retryDeletions(): void
    {
        $pending = Property::onlyTrashed()
            ->where('deleted_at', '<=', now()->subMinutes(5))
            ->select('id')
            ->lazyById();

        foreach ($pending as $property) {
            rescue(fn () => $this->finishDeletion($property->id));
        }
    }

    private function finishDeletion(int $propertyId): void
    {
        DB::transaction(function () use ($propertyId): void {
            $property = Property::onlyTrashed()->lockForUpdate()->find($propertyId);

            if ($property === null) {
                return;
            }

            $imageIds = $property->images()->pluck('id')->all();
            $documentKeys = $this->documentService->detachAll($property);
            $imageKeys = ImageVariant::query()->whereIn('image_id', $imageIds)->pluck('storage_key')->all();

            // A failed attempt keeps all keys on the hidden property for an idempotent retry.
            if ($documentKeys !== []) {
                $this->storage->delete(ObjectStorage::DOCUMENTS_DISK, $documentKeys);
            }

            if ($imageKeys !== []) {
                $this->storage->delete(ObjectStorage::IMAGES_DISK, $imageKeys);
            }

            DB::table('analytics_events')->where('property_id', $property->id)
                ->orWhereIn('image_id', $imageIds)->delete();

            DB::table('activity_events')->where('property_id', $property->id)->delete();

            $property->forceDelete();
            $this->activityService->recordDeletion();
        });
    }
}
