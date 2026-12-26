<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Modules\Property\Enums\ListingStatus;

use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;

final class PropertyDetailsValidation
{
    /**
     * @param  array<array-key, mixed>  $details
     * @return array<array-key, mixed>
     */
    public static function normalize(array $details): array
    {
        foreach ([
            'listingStatus' => 'listing_status',
            'isVisible' => 'is_visible',
            'publishAt' => 'publish_at',
            'scheduledListingStatus' => 'scheduled_listing_status',
            'scheduledStatusAt' => 'scheduled_status_at',
        ] as $client => $column) {
            if (array_key_exists($client, $details)) {
                $details[$column] = $details[$client];
                unset($details[$client]);
            }
        }

        // Multipart JSON is decoded after Laravel's empty-string middleware.
        if (is_string($details['caption'] ?? null) && trim($details['caption']) === '') {
            $details['caption'] = null;
        }

        // Keep both DB columns in sync, including explicit clears in a PATCH.
        foreach (['price' => 'price_whole_units', 'size' => 'size_hectares'] as $field => $column) {
            if (! array_key_exists($field, $details) && ! array_key_exists($column, $details)) {
                continue;
            }

            // Fill only missing aliases so conflicting inputs fail the "same" rule.
            $value = $details[$field] ?? $details[$column] ?? null;
            $details += [$field => $value, $column => $value];
            $details[$field] = self::number($details[$field], $field === 'size');
            $details[$column] = self::number($details[$column], $field === 'size');
        }

        return $details;
    }

    private static function number(mixed $value, bool $decimal): mixed
    {
        if (! is_string($value) && ! is_int($value) && ! is_float($value)) {
            return $value;
        }

        $number = preg_replace('/\s+/u', '', (string) $value) ?? (string) $value;

        if ($number === '') {
            return null;
        }

        return $decimal ? str_replace(',', '.', $number) : $number;
    }

    /** @return array<string, list<string|Enum>> */
    public static function rules(string $prefix = '', bool $partial = false): array
    {
        $required = $partial ? ['sometimes', 'required'] : ['required'];

        return [
            ...PublicationValidation::rules($prefix),
            $prefix.'title' => [...$required, 'string', 'max:150'],
            $prefix.'caption' => ['nullable', 'string', 'max:2500'],
            $prefix.'price' => ['nullable', 'string', 'regex:/\A[0-9]{1,10}\z/'],
            $prefix.'price_whole_units' => ['same:'.$prefix.'price'],
            $prefix.'size' => ['nullable', 'string', 'regex:/\A[0-9]{1,6}(?:\.[0-9]{1,4})?\z/'],
            $prefix.'size_hectares' => ['same:'.$prefix.'size'],
            $prefix.'listing_status' => [...$required, Rule::enum(ListingStatus::class)],
            $prefix.'is_visible' => [...$required, 'boolean'],
        ];
    }
}
