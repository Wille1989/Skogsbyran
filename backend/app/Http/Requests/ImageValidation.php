<?php

declare(strict_types=1);

namespace App\Http\Requests;

final class ImageValidation
{
    /** @return list<string> */
    public static function fileRules(): array
    {
        return [
            'bail',
            'required',
            'file',
            'max:20480',
            'mimetypes:image/jpeg,image/png,image/webp',
            'dimensions:max_width=6000,max_height=6000',
        ];
    }

    /** @return array<string, list<string>> */
    public static function uploadRules(): array
    {
        return [
            'images.*.file' => self::fileRules(),
            ...self::metadataRules(partial: false),
        ];
    }

    /** @return array<string, list<string>> */
    public static function metadataRules(bool $partial): array
    {
        $field = $partial ? 'sometimes' : 'required';
        $text = [$partial ? 'sometimes' : 'present', 'nullable', 'string', 'max:255'];
        $adjustment = [$field, 'numeric', 'between:0,5'];

        return [
            'images.*.position' => [$field, 'integer', 'min:0'],
            'images.*.isPrimary' => [$field, 'boolean'],
            'images.*.details' => [$field, 'array'],
            'images.*.details.caption' => $text,
            'images.*.details.altText' => $text,
            'images.*.adjustments' => [$field, 'array'],
            'images.*.adjustments.brightness' => $adjustment,
            'images.*.adjustments.saturation' => $adjustment,
            'images.*.adjustments.contrast' => $adjustment,
            'images.*.adjustments.gamma' => $adjustment,
        ];
    }
}
