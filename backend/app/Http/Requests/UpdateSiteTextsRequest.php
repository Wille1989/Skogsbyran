<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\ArrayRule;

final class UpdateSiteTextsRequest extends FormRequest
{
    private const LIMITS = [
        'homeEyebrow' => 60,
        'homeTitle' => 80,
        'homeIntro' => 240,
        'accountingTitle' => 60,
        'accountingIntro' => 240,
        'propertyTitle' => 60,
        'propertyIntro' => 240,
        'listingIntro' => 600,
        'emptyListing' => 240,
        'buyerTitle' => 80,
        'buyerBody' => 800,
        'sellerTitle' => 80,
        'sellerBody' => 800,
        'teaserTitle' => 100,
        'teaserBody' => 1200,
        'photoNote' => 60,
        'serviceTitle' => 100,
        'serviceIntro' => 600,
        'bookkeepingTitle' => 80,
        'bookkeepingBody' => 800,
        'startTitle' => 80,
        'startBody' => 800,
        'aboutTitle' => 100,
        'aboutBody' => 5000,
        'contactTitle' => 60,
        'footerAccounting' => 60,
        'footerPersonal' => 60,
        'footerAdvice' => 60,
        'footerProperty' => 60,
    ];

    /** @return array<string, list<string|ArrayRule>> */
    public function rules(): array
    {
        $rules = ['texts' => ['required', Rule::array(array_keys(self::LIMITS))]];

        foreach (self::LIMITS as $field => $limit) {
            $rules["texts.$field"] = ['sometimes', 'required', 'string', "max:$limit"];
        }

        return $rules;
    }
}
