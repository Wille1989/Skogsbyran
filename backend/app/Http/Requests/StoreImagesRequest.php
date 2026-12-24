<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class StoreImagesRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $images = $this->input('images', []);

        if (is_array($images)) {
            $this->merge(['images' => MultipartInput::decodeImageFields($images)]);
        }
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'images' => ['required', 'array', 'min:1', 'max:50'],
            ...ImageValidation::uploadRules(),
        ];
    }
}
