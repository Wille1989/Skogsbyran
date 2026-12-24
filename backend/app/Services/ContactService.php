<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Http;

use RuntimeException;

class ContactService
{
    public const FORMS = [
        'kontakt-startsida' => 'Startsidan',
        'kontakt-redovisning' => 'Redovisning',
        'kontakt-fastigheter' => 'Fastigheter',
    ];

    public function send(
        string $name,
        string $email,
        string $phone,
        string $message,
        string $formId = '',
    ): void {
        $key = config('services.resend.key');
        $from = config('contact.from_email');
        $to = config('contact.to_email');

        if (! is_string($key) || trim($key) === ''
            || ! is_string($from) || ! filter_var($from, FILTER_VALIDATE_EMAIL)
            || ! is_string($to) || ! filter_var($to, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('Contact mail configuration is missing or invalid.');
        }

        // Older clients may still submit without a form ID.
        $source = self::FORMS[$formId] ?? null;
        $origin = $source ? "Formulär: {$source}\nFormulär-ID: {$formId}\n\n" : '';

        $payload = [
            'from' => $from,
            'to' => [$to],
            'subject' => $source ? "Ny kontakt från Skogsbyrån – {$source}" : 'Ny kontakt från Skogsbyråns webbplats',
            'text' => $origin."Namn: {$name}\nE-post: {$email}\nTelefon: {$phone}\n\nMeddelande:\n{$message}",
        ];

        if ($email !== '') {
            $payload['reply_to'] = $email;
        }

        // Do not retry automatically: an ambiguous timeout may already have sent the email.
        $response = Http::withToken($key)
            ->acceptJson()
            ->connectTimeout(5)
            ->timeout(15)
            ->post('https://api.resend.com/emails', $payload);

        if (! $response->successful() || ! is_string($response->json('id'))) {
            // Never include visitor data, API credentials or provider response bodies in logs.
            throw new RuntimeException('Contact mail provider rejected the request (HTTP '.$response->status().').');
        }
    }
}
