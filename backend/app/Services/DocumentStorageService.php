<?php

declare(strict_types=1);

namespace App\Services;

use App\Infrastructure\Storage\ObjectStorage;
use App\Infrastructure\Storage\TransactionalStorage;
use App\Modules\Document\Enums\DocumentVariantName;

use Illuminate\Http\UploadedFile;

use RuntimeException;

final class DocumentStorageService
{
    public function __construct(
        private readonly TransactionalStorage $storage
    ) {
    }

    public function upload(UploadedFile $file, int $propertyId, ?string $type): array
    {
        $storageKey = $this->createStorageKey($file, $propertyId, $type);
        $path = $file->getRealPath();

        if ($path === false || $path === '') {
            throw new RuntimeException('Document path is not readable.');
        }

        $this->storage->upload(ObjectStorage::DOCUMENTS_DISK, $storageKey, $path);

        return [
            'variants' => [
                DocumentVariantName::Original->value => [
                    'storage_key' => $storageKey,
                    'mime_type' => $file->getMimeType() ?: 'application/pdf',
                    'file_size' => $file->getSize() ?: null,
                ],
            ],
        ];
    }

    /** @param list<string> $storageKeys */
    public function delete(array $storageKeys): void
    {
        $this->storage->deleteAfterCommit(ObjectStorage::DOCUMENTS_DISK, $storageKeys);
    }

    private function createStorageKey(UploadedFile $file, int $propertyId, ?string $type): string
    {
        $extension = strtolower(
            $file->getClientOriginalExtension()
            ?: 'pdf'
        );

        $fileName = uniqid(
            $propertyId . '_',
            true
        );

        $prefix = config('filesystems.object_storage_prefix');

        if (!is_string($prefix)) {
            throw new RuntimeException('Invalid object storage prefix.');
        }

        return sprintf(
            '%s/properties/%d/documents/%s/%s.%s',
            $prefix,
            $propertyId,
            $type ?: 'general',
            $fileName,
            $extension
        );
    }
}
