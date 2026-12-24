<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Modules\Property\Enums\ListingStatus;
use App\Modules\Property\Models\Property;

use Carbon\CarbonImmutable;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;
use Illuminate\Validation\Validator;

final class PublicationValidation
{
    /** @return array<string, list<string|Enum>> */
    public static function rules(string $prefix = ''): array
    {
        return [
            $prefix.'publish_at' => ['sometimes', 'nullable', 'date_format:Y-m-d\TH:i:s.v\Z'],
            $prefix.'scheduled_listing_status' => ['sometimes', 'nullable', Rule::enum(ListingStatus::class)],
            $prefix.'scheduled_status_at' => ['sometimes', 'nullable', 'date_format:Y-m-d\TH:i:s.v\Z'],
        ];
    }

    /** A partial update must account for fields already stored on the property. */
    public static function validate(FormRequest $request, Validator $validator, string $prefix = ''): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $routeProperty = $request->route('property');
        $property = $routeProperty instanceof Property ? $routeProperty : null;
        $visible = $request->exists($prefix.'is_visible')
            ? $request->boolean($prefix.'is_visible')
            : ($property->is_visible ?? true);

        if ($visible || $request->input($prefix.'publish_at', $property?->publish_at) !== null) {
            $stored = [
                'caption' => $property?->caption,
                'price' => $property->price_whole_units ?? $property?->price,
                'size' => $property->size_hectares ?? $property?->size,
            ];

            foreach ($stored as $field => $value) {
                if (blank($request->input($prefix.$field, $value))) {
                    $validator->errors()->add($prefix.$field, 'Fältet krävs för att publicera fastigheten.');
                }
            }
        }

        if ($visible && $request->filled($prefix.'publish_at')) {
            $validator->errors()->add($prefix.'publish_at', 'En publicerad fastighet kan inte schemaläggas för publicering.');
        }

        $statusKey = $prefix.'scheduled_listing_status';
        $timeKey = $prefix.'scheduled_status_at';

        if ($request->exists($statusKey) || $request->exists($timeKey)) {
            if (! $request->exists($statusKey) || ! $request->exists($timeKey)
                || $request->filled($statusKey) !== $request->filled($timeKey)) {
                $validator->errors()->add($timeKey, 'Skicka både framtida status och tid, eller null för båda för att avbryta.');
            }
        }

        foreach (['publish_at', 'scheduled_status_at'] as $field) {
            if (! $request->filled($prefix.$field)) {
                continue;
            }

            $date = CarbonImmutable::parse($request->string($prefix.$field)->toString());
            $existing = $property?->getAttribute($field);

            // An unchanged schedule may already be due while the scheduler catches up.
            if ($date->isPast() && ! ($existing instanceof CarbonImmutable && $date->equalTo($existing))) {
                $validator->errors()->add($prefix.$field, 'Välj en tidpunkt i framtiden.');
            }
        }
    }
}
