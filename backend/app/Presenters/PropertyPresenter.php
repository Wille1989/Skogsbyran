<?php

declare(strict_types=1);

namespace App\Presenters;

use App\Infrastructure\Storage\ObjectStorage;
use App\Modules\Document\Enums\DocumentVariantName;
use App\Modules\Document\Models\Document;
use App\Modules\Image\Enums\ImageVariantName;
use App\Modules\Image\Models\Image;
use App\Modules\Location\Models\Area;
use App\Modules\Location\Models\Location;
use App\Modules\Location\Models\PointOfInterest;
use App\Modules\Property\Models\Property;
use App\Services\AreaService;

use Illuminate\Support\Collection;

final class PropertyPresenter
{
    private const TEMPORARY_URL_MINUTES = 60;

    public function __construct(
        private readonly ObjectStorage $objectStorage,
        private readonly AreaService $areaService,
    ) {
    }

    /**
     * @param  Collection<int, Property>  $properties
     * @return array<string, array<int, array<string, mixed>>>
     */
    public function collectionWrapped(Collection $properties, bool $includeSchedules = false): array
    {
        return [
            'properties' => $properties
                ->map(fn (Property $property): array => $this->listingProperty($property, $includeSchedules))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function listingProperty(Property $property, bool $includeSchedules): array
    {
        $primaryImage = $property->primaryImage;

        return [
            'propertyId' => (string) $property->id,
            'details' => $this->details($property, $includeSchedules),
            'primaryImage' => $primaryImage instanceof Image
                ? $this->listingImage($primaryImage)
                : null,
            'location' => $property->location instanceof Location
                ? $this->listingLocation($property->location)
                : null,
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    public function wrapped(Property $property, bool $includeSchedules = false): array
    {
        return [
            'property' => $this->property($property, $includeSchedules),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function property(Property $property, bool $includeSchedules = false): array
    {
        $maps = config('services.interactive_maps');

        $property->loadMissing([
            'documents.variants',
            'images.metadata',
            'images.adjustment',
            'images.variants',
            ...($maps ? ['location.pois', 'areas.location', 'areas.points'] : ['location']),
        ]);

        return [
            'propertyId' => (string) $property->id,
            'details' => $this->details($property, $includeSchedules),
            'images' => $property->images
                ->map(fn (Image $image): array => $this->image($image))
                ->values()
                ->all(),
            'documents' => $property->documents
                ->map(fn (Document $document): array => $this->document($document))
                ->values()
                ->all(),
            'areas' => $maps ? $property->areas
                ->map(fn (Area $area): array => $this->areaService->mapArea($area))
                ->values()
                ->all() : [],
            'location' => $property->location
                ? $this->location($property->location)
                : null,
        ];
    }

    /** @return array<string, mixed> */
    private function details(Property $property, bool $includeSchedules): array
    {
        $price = $property->price_whole_units;

        if ($price === null && $property->price !== null) {
            $price = round((float) $property->price);
        }

        return [
            'title' => $property->title,
            'caption' => $property->caption ?? '',
            'price' => (string) ($price ?? ''),
            'size' => (string) ($property->size_hectares ?? $property->size ?? ''),
            'slug' => $property->slug ?? '',
            'listingStatus' => $property->listing_status->value,
            'isVisible' => $property->is_visible ?? true,
            'publishAt' => $includeSchedules ? $property->publish_at?->utc()->format('Y-m-d\TH:i:s.v\Z') : null,
            'scheduledListingStatus' => $includeSchedules ? $property->scheduled_listing_status?->value : null,
            'scheduledStatusAt' => $includeSchedules ? $property->scheduled_status_at?->utc()->format('Y-m-d\TH:i:s.v\Z') : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function location(Location $location): array
    {
        $address = [
            'address' => $location->address ?? '',
            'postalCode' => $location->postal_code ?? '',
            'city' => $location->city ?? '',
            'municipality' => $location->municipality ?? '',
            'countryCode' => $location->country_code,
        ];

        if (! config('services.interactive_maps')) {
            return $address + ['latitude' => null, 'longitude' => null, 'googlePlaceId' => '', 'pois' => []];
        }

        $location->loadMissing('pois');

        return [
            ...$address,
            'latitude' => $location->latitude,
            'longitude' => $location->longitude,
            'googlePlaceId' => $location->google_place_id ?? '',
            'pois' => $location->pois
                ->map(fn (PointOfInterest $poi): array => $this->poi($poi))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, string>
     */
    private function listingLocation(Location $location): array
    {
        return [
            'city' => $location->city ?? '',
            'municipality' => $location->municipality ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function poi(PointOfInterest $poi): array
    {
        return [
            'id' => (string) $poi->id,
            'name' => $poi->name,
            'description' => $poi->description ?? '',
            'latitude' => $poi->latitude,
            'longitude' => $poi->longitude,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function image(Image $image): array
    {
        $image->loadMissing(['metadata', 'adjustment', 'variants']);

        $metadata = $image->metadata;

        return [
            ...$this->listingImage($image),
            'position' => $image->sort_order,
            'isPrimary' => $image->is_primary,
            'details' => [
                'caption' => $metadata?->caption ?? '',
                'altText' => $metadata?->alt_text ?? '',
            ],
            'createdAt' => $image->created_at?->toISOString(),
            'updatedAt' => $image->updated_at?->toISOString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function listingImage(Image $image): array
    {
        $adjustment = $image->adjustment;
        $urls = $this->imageVariantUrls($image);

        $fallbackUrl = $urls[ImageVariantName::Medium->value]
            ?? $urls[ImageVariantName::Large->value]
            ?? $urls[ImageVariantName::Thumb->value]
            ?? '';

        return [
            'imageId' => (string) $image->id,
            'urls' => [
                'thumbnail' => $urls[ImageVariantName::Thumb->value] ?? $fallbackUrl,
                'medium' => $urls[ImageVariantName::Medium->value] ?? $fallbackUrl,
                'large' => $urls[ImageVariantName::Large->value] ?? $fallbackUrl,
            ],
            'adjustments' => [
                'brightness' => $adjustment?->brightness ?? 1,
                'saturation' => $adjustment?->saturation ?? 1,
                'contrast' => $adjustment?->contrast ?? 1,
                'gamma' => $adjustment?->gamma ?? 1,
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function imageVariantUrls(Image $image): array
    {
        $urls = [];

        foreach ($image->variants as $variant) {
            $urls[$variant->variant->value] = $this->objectStorage->temporaryUrl(
                ObjectStorage::IMAGES_DISK,
                $variant->storage_key,
                now()->addMinutes(self::TEMPORARY_URL_MINUTES)
            );
        }

        return $urls;
    }

    /**
     * @return array<string, mixed>
     */
    public function document(Document $document): array
    {
        $document->loadMissing('variants');

        $variant = $document->variants->first(
            static fn ($variant): bool => $variant->variant === DocumentVariantName::Original
        ) ?? $document->variants->first(
            static fn ($variant): bool => $variant->variant === DocumentVariantName::Preview
        );

        $pivot = $document->pivot;

        return [
            'propertyId' => (string) ($pivot?->property_id ?? ''),
            'documentId' => (string) $document->id,
            'type' => $pivot?->type ?? 'document',
            'title' => $pivot?->title ?? $document->name,
            'url' => $variant ? $this->objectStorage->temporaryUrl(
                ObjectStorage::DOCUMENTS_DISK,
                $variant->storage_key,
                now()->addMinutes(self::TEMPORARY_URL_MINUTES)
            ) : '',
            'originalName' => $document->original_filename,
            'mimeType' => $document->mime_type,
            'sizeBytes' => $variant?->file_size ?? 0,
        ];
    }
}
