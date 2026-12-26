<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Modules\Property\Enums\ListingStatus;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;
use Illuminate\Validation\Validator;

final class StorePropertyRequest extends FormRequest
{
    /** @return list<\Closure(Validator): void> */
    public function after(): array
    {
        return [fn (Validator $validator) => PublicationValidation::validate($this, $validator, 'details.')];
    }

    protected function prepareForValidation(): void
    {
        $details = PropertyDetailsValidation::normalize(MultipartInput::decodeArray($this->input('details')));
        $details += [
            'listing_status' => ListingStatus::Available->value,
            'is_visible' => true,
        ];

        $areas = MultipartInput::decodeArray($this->input('areas'));
        $location = $this->has('location') ? MultipartInput::decodeArray($this->input('location')) : null;

        if ($location !== null) {
            $location['postal_code'] = $location['postal_code'] ?? $location['postalCode'] ?? null;
            $location['country_code'] = $location['country_code'] ?? $location['countryCode'] ?? 'SE';
            $location['google_place_id'] = $location['google_place_id'] ?? $location['googlePlaceId'] ?? null;
        }

        $images = $this->input('images', []);

        $this->merge([
            'details' => $details,
            'location' => $location,
            'areas' => $areas,
            'images' => is_array($images) ? MultipartInput::decodeImageFields($images) : $images,
        ]);
    }

    /** @return array<string, list<string|Enum>> */
    public function rules(): array
    {
        $locationRules = [];

        if ($this->input('location') !== null) {
            foreach ((new UpdateLocationRequest)->rules() as $key => $rules) {
                $locationRules['location.'.$key] = array_map(
                    static fn (string $rule): string => str_starts_with($rule, 'required_with:')
                        ? str_replace('required_with:', 'required_with:location.', $rule) : $rule,
                    $rules,
                );
            }
        }

        return [
            ...PropertyDetailsValidation::rules('details.'),
            ...$locationRules,
            'location' => ['nullable', 'array'],
            'details' => ['required', 'array'],
            'images' => ['present', 'array', 'max:50'],
            ...ImageValidation::uploadRules(),

            'areas' => config('services.interactive_maps') ? ['present', 'array'] : ['array', 'max:0'],
            'areas.*.name' => ['required', 'string'],
            'areas.*.polygon' => ['required', 'array', 'min:3'],
            ...AreaRequest::coordinateRules('areas.*.'),
        ];
    }
}
