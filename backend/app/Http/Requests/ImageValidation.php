<?php

declare(strict_types=1);

namespace App\Http\Requests;

final class ImageValidation
{
    /** @return array<string, list<string>> */
    public static function uploadRules(): array
    {
        return [
            'images.*.file' => ['required', 'file', 'image'],
            ...self::metadataRules(partial: false),
        ];
    }

    /** @return array<string, list<string>> */
    public static function metadataRules(bool $partial): array
    {
        $field = $partial ? 'sometimes' : 'required';
        $text = $partial ? 'sometimes' : 'present';
        $adjustment = [$field, 'numeric', 'between:0,5'];

        return [
            'images.*.position' => [$field, 'integer', 'min:0'],
            'images.*.isPrimary' => [$field, 'boolean'],
            'images.*.details' => [$field, 'array'],
            'images.*.details.caption' => [$text, 'string'],
            'images.*.details.altText' => [$text, 'string'],
            'images.*.adjustments' => [$field, 'array'],
            'images.*.adjustments.brightness' => $adjustment,
            'images.*.adjustments.saturation' => $adjustment,
            'images.*.adjustments.contrast' => $adjustment,
            'images.*.adjustments.gamma' => $adjustment,
        ];
    }
}
