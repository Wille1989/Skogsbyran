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
        $variantFiles = $this->imageVariantService->process($file);
        $baseName = uniqid($propertyId . '_', true);
        $variants = [];

        try {
            foreach ($variantFiles as $variant => $path) {
                $storageKey = $this->createStorageKey($propertyId, $baseName, $variant);
                $this->storage->upload(ObjectStorage::IMAGES_DISK, $storageKey, $path);

                $variants[$variant] = $this->variantPayload($storageKey, $path);
            }

            return ['variants' => $variants];
        } finally {
            $this->deleteTemporaryFiles($variantFiles);
        }
    }

    /** @param list<string> $storageKeys */
    public function delete(array $storageKeys): void
    {
        $this->storage->deleteAfterCommit(ObjectStorage::IMAGES_DISK, $storageKeys);
    }

    private function createStorageKey(
        int $propertyId,
        string $baseName,
        string $variant
    ): string {
        $prefix = config('filesystems.object_storage_prefix');

        if (!is_string($prefix)) {
            throw new \RuntimeException('Invalid object storage prefix.');
        }

        return sprintf(
            '%sproperties/%d/images/%s_%s.webp',
            $prefix,
            $propertyId,
            $baseName,
            $variant
        );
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
