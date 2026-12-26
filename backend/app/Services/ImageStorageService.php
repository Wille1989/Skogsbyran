<?php

declare(strict_types=1);

namespace App\Services;

use App\Infrastructure\Storage\ObjectStorage;
use App\Infrastructure\Storage\TransactionalStorage;

use Illuminate\Http\UploadedFile;

final class ImageStorageService
{
    public function __construct(
        private readonly ImageVariantService $imageVariantService,
        private readonly TransactionalStorage $storage,
    ) {
    }

    public function upload(UploadedFile $file, int $propertyId): array
    {
        $path = sprintf('properties/%d/images/%s', $propertyId, uniqid($propertyId . '_', true));

        return ['variants' => $this->uploadVariants($file, ObjectStorage::IMAGES_DISK, $path)];
    }

    /** @return array<string, array{storage_key: string, width: int|null, height: int|null, file_size: int|null, mime_type: string}> */
    public function uploadVariants(UploadedFile $file, string $disk, string $baseName): array
    {
        $prefix = config()->string('filesystems.object_storage_prefix');
        $variantFiles = $this->imageVariantService->process($file);
        $variants = [];

        try {
            foreach ($variantFiles as $variant => $path) {
                $storageKey = $prefix . $baseName . '_' . $variant . '.webp';
                $this->storage->upload($disk, $storageKey, $path);

                $variants[$variant] = $this->variantPayload($storageKey, $path);
            }

            return $variants;
        } finally {
            $this->deleteTemporaryFiles($variantFiles);
        }
    }

    /** @param list<string> $storageKeys */
    public function delete(array $storageKeys): void
    {
        $this->storage->deleteAfterCommit(ObjectStorage::IMAGES_DISK, $storageKeys);
    }

    /**
     * @return array{storage_key: string, width: int|null, height: int|null, file_size: int|null, mime_type: string}
     */
    private function variantPayload(string $storageKey, string $path): array
    {
        $size = getimagesize($path);

        return [
            'storage_key' => $storageKey,
            'width' => is_array($size) ? $size[0] : null,
            'height' => is_array($size) ? $size[1] : null,
            'file_size' => is_file($path) ? filesize($path) ?: null : null,
            'mime_type' => 'image/webp',
        ];
    }

    private function deleteTemporaryFiles(array $variantFiles): void
    {
        foreach ($variantFiles as $path) {
            if (is_file($path)) {
                @unlink($path);
            }
        }
    }
}
