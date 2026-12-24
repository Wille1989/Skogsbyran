import { apiFetch } from '@/shared/api/apiFetch';
import { baseURL } from '@/shared/config/baseURL';

export type ContactPage = 'startsida' | 'redovisning' | 'fastigheter';
export type ContactFormId = `kontakt-${ContactPage}`;

export type ContactValues = {
    name: string;
    email: string;
    phone: string;
    message: string;
    website: string;
};

export function sendContact(values: ContactValues, formId: ContactFormId): Promise<{ message: string }> {
    return apiFetch(`${baseURL}/contact`, {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, form_id: formId }),
    });
}
