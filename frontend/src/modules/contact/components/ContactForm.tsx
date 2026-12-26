import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';

import { ApiError } from '@/shared/api/apiFetch';

import { sendContact, type ContactFormId, type ContactValues } from '../api/api';

export function ContactForm({ formId, inert }: { formId: ContactFormId; inert?: boolean }) {
    const confirmation = useRef<HTMLDialogElement>(null);
    const [feedback, setFeedback] = useState<{ message: string; failed: boolean } | null>(null);
    const sending = useRef(false);

    const {
        register,
        handleSubmit,
        reset,
        setError,
        watch,
        formState: { errors, isReady, isSubmitting },
    } = useForm<ContactValues>({
        defaultValues: { name: '', email: '', phone: '', message: '', website: '' },
    });

    const lettersRemaining = Math.max(0, 10 - (watch('message').match(/\p{L}/gu)?.length ?? 0));

    async function submit(values: ContactValues) {
        if (sending.current) return;

        sending.current = true;
        setFeedback(null);

        try {
            const response = await sendContact(values, formId);

            reset();
            setFeedback({ message: response.message, failed: false });
            confirmation.current?.showModal();
        } catch (error) {
            if (error instanceof ApiError && error.status === 422) {
                const details = error.details;

                if (
                    typeof details === 'object' &&
                    details !== null &&
                    'errors' in details &&
                    typeof details.errors === 'object' &&
                    details.errors !== null
                ) {
                    const fields = details.errors;

                    for (const field of ['name', 'email', 'phone', 'message'] as const) {
                        if (field in fields) {
                            const messages: unknown = fields[field as keyof typeof fields];

                            if (Array.isArray(messages) && typeof messages[0] === 'string') {
                                setError(field, { type: 'server', message: messages[0] });
                            }
                        }
                    }
                }
            }

            const message =
                error instanceof ApiError && error.status === 429
                    ? 'Du har gjort för många försök. Vänta en stund och försök igen.'
                    : error instanceof ApiError && error.status === 422
                      ? 'Kontrollera uppgifterna i formuläret och försök igen.'
                      : 'Det gick inte att bekräfta att meddelandet skickades. Försök igen senare eller kontakta mig via telefon eller e-post.';

            setFeedback({ message, failed: true });
        } finally {
            sending.current = false;
        }
    }

    return (
        <form
            inert={inert}
            id={formId}
            className="form contact-form"
            method="post"
            noValidate
            aria-busy={!isReady || isSubmitting}
            onChange={() => setFeedback(null)}
            onSubmit={handleSubmit(submit)}
        >
            <div className="form-field">
                <label htmlFor={`${formId}-name`}>Namn (obligatoriskt)</label>

                <input
                    maxLength={120}
                    disabled={!isReady}
                    readOnly={isSubmitting}
                    id={`${formId}-name`}
                    autoComplete="name"
                    required
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${formId}-name-error` : undefined}
                    {...register('name', {
                        validate: (value) => Boolean(value.trim()) || 'Ange ditt namn.',
                    })}
                />

                {errors.name && (
                    <p id={`${formId}-name-error`} className="form-error" role="alert">
                        {errors.name.message}
                    </p>
                )}
            </div>

            <p id={`${formId}-method-hint`}>Ange e-postadress eller telefonnummer så att jag kan svara dig.</p>

            <div className="form-field contact-method">
                <label htmlFor={`${formId}-email`}>E-postadress</label>

                <input
                    maxLength={254}
                    disabled={!isReady}
                    readOnly={isSubmitting}
                    id={`${formId}-email`}
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                        errors.email
                            ? `${formId}-method-hint ${formId}-email-error`
                            : `${formId}-method-hint`
                    }
                    {...register('email', {
                        deps: ['phone'],

                        validate: (value, values) => {
                            if (!value.trim() && !values.phone.trim())
                                return 'Ange e-postadress eller telefonnummer.';

                            return (
                                !value.trim() ||
                                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
                                'Ange en giltig e-postadress.'
                            );
                        },
                    })}
                />

                {errors.email && (
                    <p id={`${formId}-email-error`} className="form-error" role="alert">
                        {errors.email.message}
                    </p>
                )}
            </div>

            <div className="form-field contact-method">
                <label htmlFor={`${formId}-phone`}>Telefon</label>

                <input
                    maxLength={50}
                    disabled={!isReady}
                    readOnly={isSubmitting}
                    id={`${formId}-phone`}
                    type="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                        errors.phone
                            ? `${formId}-method-hint ${formId}-phone-error`
                            : `${formId}-method-hint`
                    }
                    {...register('phone', {
                        deps: ['email'],

                        validate: (value, values) => {
                            if (!value.trim() && !values.email.trim())
                                return 'Ange e-postadress eller telefonnummer.';

                            return (
                                !value.trim() ||
                                /^[0-9+() .-]{5,50}$/.test(value.trim()) ||
                                'Ange ett giltigt telefonnummer.'
                            );
                        },
                    })}
                />

                {errors.phone && (
                    <p id={`${formId}-phone-error`} className="form-error" role="alert">
                        {errors.phone.message}
                    </p>
                )}
            </div>

            <div className="form-field">
                <label htmlFor={`${formId}-message`}>Meddelande (obligatoriskt)</label>

                <textarea
                    id={`${formId}-message`}
                    rows={4}
                    maxLength={5000}
                    required
                    disabled={!isReady}
                    readOnly={isSubmitting}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                        errors.message
                            ? `${formId}-message-count ${formId}-message-error`
                            : `${formId}-message-count`
                    }
                    {...register('message', {
                        validate: (value) =>
                            (value.match(/\p{L}/gu)?.length ?? 0) >= 10 ||
                            'Skriv ett meddelande med minst 10 bokstäver.',

                        maxLength: {
                            value: 5000,
                            message: 'Meddelandet får innehålla högst 5000 tecken.',
                        },
                    })}
                />

                <small id={`${formId}-message-count`} className="contact-message-count" role="status">
                    {lettersRemaining > 0
                        ? `${lettersRemaining} bokstäver kvar innan du kan skicka`
                        : 'Minst 10 bokstäver – klart att skicka'}
                </small>
            </div>

            {errors.message && (
                <p id={`${formId}-message-error`} className="form-error" role="alert">
                    {errors.message.message}
                </p>
            )}

            <div className="contact-honeypot" aria-hidden="true">
                <label htmlFor={`${formId}-website`}>Lämna detta fält tomt</label>
                <input
                    id={`${formId}-website`}
                    disabled={!isReady}
                    tabIndex={-1}
                    autoComplete="off"
                    {...register('website')}
                />
            </div>

            <p className="contact-privacy">
                Jag använder dina uppgifter för att svara på din fråga. Undvik att skicka personnummer
                och bokföringsunderlag här. Läs mer i{' '}
                <Link to="/integritetspolicy" target="_blank" rel="noopener">
                    integritetspolicyn (ny flik)
                </Link>.
            </p>

            <div className="form-actions">
                <button type="submit" className="form-submit" disabled={!isReady || isSubmitting}>
                    {!isReady ? 'Formuläret laddas…' : isSubmitting ? 'Skickar…' : 'Skicka meddelande'}
                </button>
            </div>

            {feedback && (
                <p
                    className={feedback.failed ? 'form-error' : undefined}
                    role={feedback.failed ? 'alert' : 'status'}
                >
                    {feedback.message}
                </p>
            )}

            <dialog
                ref={confirmation}
                className="contact-confirmation"
                aria-labelledby={`${formId}-confirmation-title`}
                aria-describedby={`${formId}-confirmation-description`}
                onClose={(event) => event.stopPropagation()}
            >
                <span className="contact-confirmation-icon" aria-hidden="true">
                    ✓
                </span>

                <h2 id={`${formId}-confirmation-title`}>Tack för ditt meddelande!</h2>

                <p id={`${formId}-confirmation-description`}>
                    Ditt meddelande har skickats. Jag återkommer så snart jag kan.
                </p>

                <button
                    type="button"
                    className="contact-close"
                    autoFocus
                    onClick={() => confirmation.current?.close()}
                >
                    Stäng
                </button>
            </dialog>
        </form>
    );
}
