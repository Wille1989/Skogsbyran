<?php

declare(strict_types=1);

namespace App\Services;

use App\Modules\Document\Models\Document;
use App\Modules\Document\Models\DocumentVariant;
use App\Modules\Property\Models\Property;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

final class DocumentService
{
    public function __construct(
        private readonly DocumentStorageService $storageService
    ) {
    }

    public function store(Property $property, array $validated): Document
    {
        return $this->saveFile($property, $validated, $validated['type'] ?? null);
    }

    public function update(Property $property, Document $document, array $validated): Document
    {
        $current = $this->freshPropertyDocument($property, $document);
        $type = $validated['type'] ?? $this->legacyType($current);

        if (isset($validated['file'])) {
            return $this->saveFile($property, $validated, $type, $current);
        }

        $title = $this->resolveTitle($type, $validated['title'] ?? null, $current->name);

        DB::transaction(function () use ($property, $current, $type, $title): void {
            $changes = ['title' => $title];

            if ($type !== $this->legacyType($current)) {
                $changes['type'] = $type;
                $changes['sort_order'] = $this->sortOrder($property, $type);
            }

            $property->documents()->updateExistingPivot($current->id, $changes);

            // Other properties may rely on the shared document's original name.
            if (! $current->properties()->withTrashed()->whereKeyNot($property->id)->exists()) {
                $current->update(['name' => $title]);
            }
        });

        return $this->freshPropertyDocument($property, $current);
    }

    private function saveFile(
        Property $property,
        array $validated,
        ?string $type,
        ?Document $previous = null
    ): Document {
        /** @var UploadedFile $file */
        $file = $validated['file'];
        $fallback = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME) ?: 'Dokument';
        $title = $this->resolveTitle($type, $validated['title'] ?? null, $fallback);

        return DB::transaction(function () use ($property, $previous, $file, $type, $title): Document {
            $upload = $this->storageService->upload($file, (int) $property->id, $type);

            if ($previous === null && $type !== null) {
                $previous = $this->documentForLegacyType($property, $type);
            }

            $order = $previous && $type === $this->legacyType($previous)
                ? $previous->pivot->sort_order
                : $this->sortOrder($property, $type);

            if ($previous !== null) {
                $this->storageService->delete($this->detach($property, [$previous->id]));
            }

            $document = Document::query()->create([
                'name' => $title,
                'original_filename' => $file->getClientOriginalName(),
                'mime_type' => $file->getMimeType() ?: 'application/pdf',
            ]);

            foreach ($upload['variants'] as $variant => $data) {
                $document->variants()->create(['variant' => $variant, ...$data]);
            }

            $property->documents()->attach($document->id, [
                'type' => $type,
                'title' => $title,
                'sort_order' => $order,
            ]);

            return $this->freshPropertyDocument($property, $document);
        });
    }

    public function delete(Property $property, Document $document): void
    {
        DB::transaction(function () use ($property, $document): void {
            $this->storageService->delete($this->detach($property, [$document->id]));
        });
    }

    /** @return list<string> Unshared files owned by the property being purged. */
    public function detachAll(Property $property): array
    {
        return $this->detach($property, $property->documents()->pluck('documents.id')->all());
    }

    /**
     * @param list<int> $documentIds
     * @return list<string>
     */
    private function detach(Property $property, array $documentIds): array
    {
        if ($documentIds === []) {
            return [];
        }

        // Lock shared documents in a consistent order before checking their remaining owners.
        Document::query()->whereKey($documentIds)->orderBy('id')->lockForUpdate()->get(['id']);

        if ($property->documents()->detach($documentIds) !== count($documentIds)) {
            abort(404);
        }

        $unused = Document::query()
            ->whereKey($documentIds)
            ->whereDoesntHave('properties', fn ($query) => $query->withTrashed())
            ->pluck('id');

        if ($unused->isEmpty()) {
            return [];
        }

        $keys = DocumentVariant::query()->whereIn('document_id', $unused)->pluck('storage_key')->all();
        Document::query()->whereKey($unused)->delete();

        return $keys;
    }

    private function resolveTitle(?string $type, ?string $title, string $fallback): string
    {
        if ($title !== null && trim($title) !== '') {
            return trim($title);
        }

        return match ($type) {
            Document::TYPE_BID_FORM => 'Anbudsblankett',
            Document::TYPE_PROSPECT => 'Prospekt',
            Document::TYPE_PROPERTY_MAP => 'Fastighetskarta',
            default => $fallback,
        };
    }

    private function documentForLegacyType(Property $property, string $type): ?Document
    {
        $document = $property->documents()
            ->wherePivot('type', $type)
            ->first();

        return $document instanceof Document
            ? $document
            : null;
    }

    private function freshPropertyDocument(Property $property, Document $document): Document
    {
        return $property->documents()
            ->whereKey($document->id)
            ->with('variants')
            ->firstOrFail();
    }

    private function legacyType(Document $document): ?string
    {
        $type = $document->pivot?->type ?? null;

        return is_string($type) && $type !== ''
            ? $type
            : null;
    }

    private function sortOrder(Property $property, ?string $type): int
    {
        if ($type !== null) {
            return $this->legacySortOrder($type);
        }

        $maxSortOrder = $property->documents()->max('property_documents.sort_order');

        return $maxSortOrder === null
            ? 100
            : ((int) $maxSortOrder) + 10;
    }

    private function legacySortOrder(string $type): int
    {
        return match ($type) {
            Document::TYPE_PROSPECT => 10,
            Document::TYPE_BID_FORM => 20,
            Document::TYPE_PROPERTY_MAP => 30,
            default => 100,
        };
    }
}
