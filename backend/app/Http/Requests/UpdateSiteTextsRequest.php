<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\ArrayRule;
use Illuminate\Validation\Rules\In;

final class UpdateSiteTextsRequest extends FormRequest
{
    private const LIMITS = [
        'homeTitle' => 80,
        'homeIntro' => 240,
        'breadcrumbHome' => 22,
        'accountingTitle' => 60,
        'accountingIntro' => 240,
        'accountingLink' => 40,
        'propertyTitle' => 60,
        'propertyIntro' => 240,
        'propertyLink' => 40,
        'propertyNav' => 24,
        'listingTitle' => 100,
        'listingIntro' => 600,
        'emptyListing' => 240,
        'buyerTitle' => 80,
        'buyerBody' => 800,
        'sellerTitle' => 80,
        'sellerBody' => 800,
        'teaserTitle' => 100,
        'teaserBody' => 1200,
        'propertyContact' => 60,
        'filterAvailable' => 24,
        'filterUpcoming' => 24,
        'filterSold' => 24,
        'statusAvailable' => 32,
        'statusUpcoming' => 32,
        'statusBidding' => 32,
        'statusReserved' => 32,
        'statusSold' => 32,
        'factsHeading' => 80,
        'factPrice' => 32,
        'factSize' => 32,
        'factAddress' => 32,
        'factPostOffice' => 32,
        'factMunicipality' => 32,
        'factCity' => 32,
        'factStatus' => 32,
        'descriptionHeading' => 80,
        'noDescription' => 200,
        'noCardImage' => 60,
        'noPropertyImages' => 200,
        'galleryTitle' => 60,
        'galleryOpen' => 40,
        'documentsTitle' => 80,
        'documentsIntro' => 400,
        'documentOpen' => 30,
        'documentDownload' => 30,
        'mapTitle' => 80,
        'noMap' => 200,
        'mapNotice' => 400,
        'mapOpen' => 40,
        'mapArea' => 24,
        'mapPoints' => 24,
        'mapAll' => 24,
        'accountingNav' => 20,
        'serviceTitle' => 100,
        'serviceIntro' => 600,
        'financeService' => 60,
        'taxService' => 60,
        'successionService' => 60,
        'familyService' => 60,
        'probateService' => 60,
        'transferService' => 60,
        'valuationService' => 60,
        'propertyLawService' => 60,
        'compensationService' => 60,
        'farmingService' => 60,
        'bookkeepingTitle' => 80,
        'bookkeepingBody' => 800,
        'successionTitle' => 80,
        'successionBody' => 800,
        'familyTitle' => 80,
        'familyBody' => 800,
        'landTitle' => 80,
        'landBody' => 800,
        'propertyLawTitle' => 80,
        'propertyLawBody' => 800,
        'farmingTitle' => 80,
        'farmingBody' => 800,
        'startTitle' => 80,
        'startBody' => 800,
        'accountingInvitation' => 100,
        'accountingContact' => 60,
        'aboutNav' => 20,
        'aboutEyebrow' => 60,
        'aboutTitle' => 100,
        'aboutBody' => 5000,
        'photoNote' => 60,
        'homeContact' => 60,
        'contactTitle' => 60,
        'footerAccounting' => 60,
        'footerPersonal' => 60,
        'footerAdvice' => 60,
        'footerProperty' => 60,
    ];

    private const IMAGE_SLOTS = [
        'hero', 'landscape', 'woodland', 'office', 'receipts', 'homestead', 'meeting',
        'estate', 'forest', 'pasture', 'propertyMeeting',
    ];

    /** @return array<string, list<string|ArrayRule|In>> */
    public function rules(): array
    {
        $rules = [
            'texts' => ['required_without_all:images,resets', Rule::array(array_keys(self::LIMITS))],
            'images' => ['sometimes', Rule::array(self::IMAGE_SLOTS)],
            'images.*' => ImageValidation::fileRules(),
            'resets' => ['sometimes', 'array', 'list', 'max:'.count(self::IMAGE_SLOTS)],
            'resets.*' => ['string', 'distinct', Rule::in(self::IMAGE_SLOTS)],
        ];

        foreach (self::LIMITS as $field => $limit) {
            $rules["texts.$field"] = ['sometimes', 'required', 'string', "max:$limit"];
        }

        return $rules;
    }
}
