import { PublicationFields } from './PublicationFields';
import { captionLimit, captionLimitLabel, captionLimitMessage } from '../config/caption';
import { localDateTime, publicationPayload } from '../helpers/publication';

import { useEffect, useImperativeHandle, type Ref, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { type FormDetails } from '../types/types';

import './DetailsForm.css';

type FormProps = {
    initialValues?: FormDetails;
    valuesRef?: Ref<() => FormDetails>;
    documents?: ReactNode;
    onDirtyFieldsChange?: (fields: string[]) => void;
    serverErrors?: Record<string, string>;
    onSubmit: (data: FormDetails) => void;
};

const defaultValues: FormDetails = {
    title: '',
    caption: '',
    price: '',
    size: '',
    slug: '',
    listingStatus: 'available',
    isVisible: false,
    publishAt: null,
    scheduledListingStatus: null,
    scheduledStatusAt: null,
};

function needsPublicationDetails(values: FormDetails): boolean {
    return values.isVisible || values.publishAt !== null;
}

export function DetailsForm({
    initialValues,
    onSubmit,
    documents,
    serverErrors,
    onDirtyFieldsChange,
    valuesRef,
}: FormProps) {
    const {
        getValues,
        register,
        handleSubmit,
        reset,
        control,
        setValue,
        setError,
        clearErrors,
        formState: { errors, dirtyFields },
    } = useForm<FormDetails>({ defaultValues });

    useImperativeHandle(valuesRef, () => getValues, [getValues]);

    const caption = useWatch({ control, name: 'caption' });
    const dirtyKeys = JSON.stringify(Object.keys(dirtyFields));

    useEffect(() => {
        onDirtyFieldsChange?.(JSON.parse(dirtyKeys));
    }, [dirtyKeys, onDirtyFieldsChange]);

    useEffect(() => {
        if (initialValues) {
            reset({
                ...initialValues,
                publishAt: localDateTime(initialValues.publishAt),
                scheduledStatusAt: localDateTime(initialValues.scheduledStatusAt),
            });
        }
    }, [initialValues, reset]);

    useEffect(() => {
        if (!serverErrors) return;

        for (const [field, message] of Object.entries(serverErrors)) {
            if (field in defaultValues)
                setError(field as keyof FormDetails, { type: 'server', message });
        }
    }, [serverErrors, setError]);

    return (
        <form
            id="property-form"
            onSubmit={handleSubmit((values) => {
                clearErrors('root');

                try {
                    onSubmit(publicationPayload(values, false));
                } catch (error) {
                    setError('root', {
                        message:
                            error instanceof Error ? error.message : 'Kontrollera schemaläggningen.',
                    });
                }
            })}
            className="form details-form"
        >
            {Object.keys(errors).length > 0 && (
                <div className="form-error" role="alert">
                    <strong>Fastigheten kunde inte sparas. Rätta följande:</strong>

                    <ul>
                        {Object.entries(errors).map(([field, error]) => (
                            <li key={field}>{error.message}</li>
                        ))}
                    </ul>

                    <p>Dina uppgifter finns kvar i formuläret.</p>
                </div>
            )}

            <div className="form-grid">
                <div className="form-column">
                    <div className="form-field">
                        <label htmlFor="title">Fastighetens titel</label>

                        <input
                            id="title"
                            placeholder="Ex. Skogsgård i Dalarna"
                            aria-invalid={errors.title ? 'true' : 'false'}
                            aria-describedby={errors.title ? 'details-title-error' : undefined}
                            {...register('title', {
                                validate: (value) => !!value.trim() || 'Skriv en titel för fastigheten.',
                                maxLength: { value: 150, message: 'Titeln får vara högst 150 tecken.' },
                            })}
                        />

                        {errors.title ? (
                            <p id="details-title-error" className="form-error" role="alert">
                                {errors.title.message}
                            </p>
                        ) : null}
                    </div>

                    <div className="form-field">
                        <label htmlFor="price">Pris (SEK)</label>

                        <input
                            id="price"
                            aria-invalid={!!errors.price}
                            aria-describedby={errors.price ? 'price-error' : undefined}
                            inputMode="numeric"
                            placeholder="Ex. 3 500 000"
                            {...register('price', {
                                validate: (value, values) => {
                                    const price = value.replace(/\s/g, '');

                                    if (!price) {
                                        return (
                                            !needsPublicationDetails(values) ||
                                            'Ange priset innan du publicerar fastigheten.'
                                        );
                                    }

                                    return (
                                        /^\d{1,10}$/.test(price) ||
                                        'Skriv priset i hela kronor, högst 9 999 999 999 kr.'
                                    );
                                },
                            })}
                        />

                        {errors.price && (
                            <p id="price-error" className="form-error">
                                {errors.price.message}
                            </p>
                        )}
                    </div>

                    <div className="form-field">
                        <label htmlFor="size">Storlek (hektar)</label>

                        <input
                            id="size"
                            aria-invalid={!!errors.size}
                            aria-describedby={errors.size ? 'size-error' : undefined}
                            inputMode="decimal"
                            placeholder="Ex. 135"
                            {...register('size', {
                                validate: (value, values) => {
                                    const size = value.replace(/\s/g, '');

                                    if (!size) {
                                        return (
                                            !needsPublicationDetails(values) ||
                                            'Ange arealen innan du publicerar fastigheten.'
                                        );
                                    }

                                    return (
                                        /^\d{1,6}(?:[,.]\d{1,4})?$/.test(size) ||
                                        'Skriv arealen i hektar med högst sex heltalssiffror och fyra decimaler.'
                                    );
                                },
                            })}
                        />

                        {errors.size && (
                            <p id="size-error" className="form-error">
                                {errors.size.message}
                            </p>
                        )}
                    </div>

                    <div className="form-field">
                        <div className="caption-heading">
                            <label htmlFor="caption">Fastighetsbeskrivning</label>

                            <small id="caption-count">
                                {caption.length.toLocaleString('sv-SE')} / {captionLimitLabel} tecken
                            </small>
                        </div>

                        <textarea
                            id="caption"
                            rows={15}
                            maxLength={captionLimit}
                            aria-invalid={!!errors.caption}
                            aria-describedby={errors.caption ? 'caption-count caption-error' : 'caption-count'}
                            placeholder="Beskriv fastigheten här"
                            {...register('caption', {
                                validate: (value, values) =>
                                    !needsPublicationDetails(values) ||
                                    !!value.trim() ||
                                    'Beskriv fastigheten innan du publicerar den.',
                                maxLength: { value: captionLimit, message: captionLimitMessage },
                            })}
                        />

                        {errors.caption && (
                            <p id="caption-error" className="form-error" role="alert">
                                {errors.caption.message}
                            </p>
                        )}
                    </div>
                </div>

                <aside className="admin-details-side">
                    <PublicationFields control={control} setValue={setValue} />
                    {documents}
                </aside>
            </div>

            {errors.root && (
                <p className="form-error" role="alert">
                    {errors.root.message}
                </p>
            )}
        </form>
    );
}
