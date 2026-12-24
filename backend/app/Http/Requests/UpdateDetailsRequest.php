<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;
use Illuminate\Validation\Validator;

final class UpdateDetailsRequest extends FormRequest
{
    /** @return list<\Closure(Validator): void> */
    public function after(): array
    {
        return [fn (Validator $validator) => PublicationValidation::validate($this, $validator)];
    }

    protected function prepareForValidation(): void
    {
        $this->merge(PropertyDetailsValidation::normalize($this->all()));
    }

    /** @return array<string, list<string|Enum>> */
    public function rules(): array
    {
        return PropertyDetailsValidation::rules(partial: true);
    }
}
