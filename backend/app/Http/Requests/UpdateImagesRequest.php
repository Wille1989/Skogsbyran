<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class UpdateImagesRequest extends FormRequest
{
    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'images' => ['required', 'array', 'min:1'],
            'images.*.imageId' => ['required', 'integer', 'exists:images,id'],
            ...ImageValidation::metadataRules(partial: true),
        ];
    }
}
