<?php

declare(strict_types=1);

namespace App\Services;

use App\Modules\Activity\Enums\EventType;
use App\Modules\Image\Models\Image;
use App\Modules\Image\Models\ImageVariant;
use App\Modules\Property\Models\Property;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

use RuntimeException;

final class ImageService
{
    public function __construct(
        private readonly ImageStorageService $storageService,
        private readonly ActivityService $activityService
    ) {
    }

    public function store(Property $property, array $validated): Collection
    {
        return DB::transaction(
            function () use ($property, $validated): Collection {
                $createdIds = [];

                foreach ($validated['images'] as $imageData) {
                    $file = $imageData['file'];

                    if (!$file instanceof UploadedFile) {
                        throw new RuntimeException(
                            'Invalid image file.'
                        );
                    }

                    $upload = $this->storageService->upload(
                        $file,
                        (int) $property->id
                    );

                    $details = $imageData['details'];
                    $adjustments = $imageData['adjustments'];

                    // An explicit primary must replace a fallback from an earlier upload batch.
                    if ($imageData['isPrimary']) {
                        $property->images()->where('is_primary', true)->update(['is_primary' => false]);
                    }

                    $image = Image::query()->create([
                        'property_id' => $property->id,
                        'sort_order' => (int) $imageData['position'],
                        'is_primary' => (bool) $imageData['isPrimary'],
                    ]);

                    $createdIds[] = $image->id;

                    $image->metadata()->create([
                        'caption' => $details['caption'],
                        'alt_text' => $details['altText'],
                    ]);

                    $image->adjustment()->create([
                        'brightness' => (float) $adjustments['brightness'],
                        'saturation' => (float) $adjustments['saturation'],
                        'contrast' => (float) $adjustments['contrast'],
                        'gamma' => (float) $adjustments['gamma'],
                    ]);

                    foreach ($upload['variants'] as $variant => $data) {
                        $image->variants()->create(['variant' => $variant, ...$data]);
                    }
                }

                $this->ensureSinglePrimaryImage($property);

                if ($validated['images'] !== []) {
                    $this->activityService->record(EventType::ImagesUploaded, $property);
                }

                return $property
                    ->images()
                    ->whereKey($createdIds)
                    ->with(['metadata', 'adjustment', 'variants'])
                    ->get();
            }
        );
    }

    public function update(Property $property, array $validated): Collection
    {
        return DB::transaction(
            function () use ($property, $validated): Collection {
                $patches = $validated['images'];

                $imageIds = array_column($patches, 'imageId');

                // Clear the old primary first, regardless of patch order, to satisfy the unique index.
                $primaryPatch = collect($patches)->last(
                    static fn (array $patch): bool => (bool) ($patch['isPrimary'] ?? false)
                );

                if ($primaryPatch !== null) {
                    $property->images()->where('is_primary', true)->update(['is_primary' => false]);
                }

                $images = Image::query()
                    ->where('property_id', $property->id)
                    ->whereIn('id', $imageIds)
                    ->get()
                    ->keyBy('id');

                foreach ($patches as $patch) {
                    $imageId = (int) $patch['imageId'];
                    $image = $images->get($imageId);

                    if (!$image instanceof Image) {
                        throw (new ModelNotFoundException())->setModel(Image::class, [$imageId]);
                    }

                    $imageUpdates = [];
                    $metadataUpdates = [];
                    $adjustmentUpdates = [];

                    if (array_key_exists('position', $patch)) {
                        $imageUpdates['sort_order'] =
                            (int) $patch['position'];
                    }

                    if (array_key_exists('isPrimary', $patch)) {
                        $imageUpdates['is_primary'] = (bool) $patch['isPrimary']
                            && (int) $primaryPatch['imageId'] === $imageId;
                    }

                    if (isset($patch['details'])) {
                        $details = $patch['details'];

                        if (array_key_exists('caption', $details)) {
                            $metadataUpdates['caption'] =
                                $details['caption'];
                        }

                        if (array_key_exists('altText', $details)) {
                            $metadataUpdates['alt_text'] =
                                $details['altText'];
                        }
                    }

                    $adjustments = $patch['adjustments'] ?? [];

                    foreach (['brightness', 'saturation', 'contrast', 'gamma'] as $field) {
                        if (array_key_exists($field, $adjustments)) {
                            $adjustmentUpdates[$field] = (float) $adjustments[$field];
                        }
                    }

                    if ($imageUpdates !== []) {
                        $image->fill($imageUpdates);

                        if ($image->isDirty()) {
                            $image->save();
                        }
                    }

                    if ($metadataUpdates !== []) {
                        $image->metadata()->updateOrCreate(
                            ['image_id' => $image->id],
                            $metadataUpdates
                        );
                    }

                    if ($adjustmentUpdates !== []) {
                        $image->adjustment()->updateOrCreate(
                            ['image_id' => $image->id],
                            $adjustmentUpdates
                        );
                    }
                }

                $this->ensureSinglePrimaryImage($property);

                return $property->images()
                    ->with(['metadata', 'adjustment', 'variants'])
                    ->get();
            }
        );
    }

    public function delete(Property $property, array $validated): void
    {
        DB::transaction(function () use ($property, $validated): void {
            $images = $property->images()->whereKey($validated['imageIds']);
            $keys = ImageVariant::query()
                ->whereIn('image_id', $images->pluck('id'))
                ->pluck('storage_key')
                ->all();

            $this->storageService->delete($keys);
            $images->delete();

            $this->ensureSinglePrimaryImage($property);
        });
    }

    private function ensureSinglePrimaryImage(Property $property): void
    {
        if ($property->images()->where('is_primary', true)->exists()) {
            return;
        }

        $property->images()->orderBy('id')->first()?->update(['is_primary' => true]);
    }
}
