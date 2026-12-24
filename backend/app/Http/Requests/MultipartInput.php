<?php

declare(strict_types=1);

namespace App\Http\Requests;

final class MultipartInput
{
    /** @return array<array-key, mixed> */
    public static function decodeArray(mixed $value): array
    {
        if (is_string($value) && $value !== '') {
            $value = json_decode($value, true);
        }

        return is_array($value) ? $value : [];
    }

    /**
     * @param  array<array-key, mixed>  $images
     * @return array<array-key, mixed>
     */
    public static function decodeImageFields(array $images): array
    {
        foreach ($images as $index => $image) {
            if (! is_array($image)) {
                continue;
            }

            $images[$index]['details'] = self::decodeArray($image['details'] ?? null);
            $images[$index]['adjustments'] = self::decodeArray($image['adjustments'] ?? null);
        }

        return $images;
    }
}
