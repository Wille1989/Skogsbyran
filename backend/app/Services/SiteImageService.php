<?php

declare(strict_types=1);

namespace App\Services;

use App\Infrastructure\Storage\ObjectStorage;
use App\Infrastructure\Storage\TransactionalStorage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class SiteImageService
{
    public function __construct(
        private readonly ImageStorageService $images,
        private readonly TransactionalStorage $storage,
        private readonly ObjectStorage $objects,
    ) {
    }

    /** @return array<string, array{thumb: string, medium: string, large: string}> */
    public function urls(): array
    {
        $urls = [];
        $expires = now()->addHour();

        foreach (DB::table('site_images')->get() as $image) {
            $urls[$image->slot] = [
                'thumb' => $this->objects->temporaryUrl($image->disk, $image->thumb, $expires),
                'medium' => $this->objects->temporaryUrl($image->disk, $image->medium, $expires),
                'large' => $this->objects->temporaryUrl($image->disk, $image->large, $expires),
            ];
        }

        return $urls;
    }

    /** @param array<string, UploadedFile> $uploads
     *  @param list<string> $resets
     */
    public function update(array $uploads, array $resets): void
    {
        $disk = app()->environment('local') && !config('filesystems.disks.images.key')
            ? 'local'
            : ObjectStorage::IMAGES_DISK;

        foreach ($uploads + array_fill_keys($resets, null) as $slot => $file) {
            $row = DB::table('site_images')->where('slot', $slot);
            $previous = $row->lockForUpdate()->first();

            if ($file !== null) {
                $path = 'site/' . $slot . '/' . Str::uuid();
                $variants = $this->images->uploadVariants($file, $disk, $path);

                $values = [
                    'disk' => $disk,
                    'thumb' => $variants['thumb']['storage_key'],
                    'medium' => $variants['medium']['storage_key'],
                    'large' => $variants['large']['storage_key'],
                ];

                if ($previous) {
                    $row->update($values);
                } else {
                    DB::table('site_images')->insert(['slot' => $slot, ...$values]);
                }
            } elseif ($previous) {
                $row->delete();
            }

            if ($previous) {
                $this->storage->deleteAfterCommit($previous->disk, [
                    $previous->thumb, $previous->medium, $previous->large,
                ]);
            }
        }
    }
}
