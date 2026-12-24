<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class AreaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'polygon' => ['required', 'array', 'min:3'],
            'polygon.*' => ['required', 'array'],
            ...self::coordinateRules(),
        ];
    }

    /** @return array<string, list<string>> */
    public static function coordinateRules(string $prefix = ''): array
    {
        return [
            $prefix.'polygon.*.lat' => ['required', 'numeric', 'between:-90,90'],
            $prefix.'polygon.*.lng' => ['required', 'numeric', 'between:-180,180'],
            $prefix.'marker' => ['sometimes', 'required', 'array'],
            $prefix.'marker.lat' => ['required_with:'.$prefix.'marker', 'numeric', 'between:-90,90'],
            $prefix.'marker.lng' => ['required_with:'.$prefix.'marker', 'numeric', 'between:-180,180'],
        ];
    }
}
