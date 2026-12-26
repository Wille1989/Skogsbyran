import { interactiveMaps } from '@/modules/location/config/interactiveMaps';
import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';
import { Breadcrumbs } from '@/shared/components/Breadcrumbs';
import './ShowPage.css';
import './PropertyDetail.css';

import { lazy, Suspense, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IconCoins, IconTrees, IconMapPin, IconTag } from '@tabler/icons-react';

import { propertyUnavailable, usePropertyByIdQuery } from '../hooks/queries';

import { ImageViewer } from '@/modules/image/components/ImageViewer';
import { Documents } from '@/modules/document/components/Documents';

import { formatHectares, formatPrice, publicStatusKeys } from '../helpers/propertyListing';

import { LoadingSpinner } from '@/shared/components/LoadingSpinner';

const PropertyMapView = interactiveMaps
    ? lazy(() =>
          import('@/modules/location/map/components/PropertyMapView').then((module) => ({
              default: module.PropertyMapView,
          }))
      )
    : null;

export function ShowPage() {
    const { propertyId = '' } = useParams<{ propertyId: string }>();
    const { text } = useSiteTexts();
    const [mapFor, setMapFor] = useState<string>();
    const { data, isPending, error } = usePropertyByIdQuery(propertyId, 'public');

    if (isPending) return <LoadingSpinner />;

    if (propertyUnavailable(error) || !data?.property)
        return (
            <section className="property-detail-page">
                <Breadcrumbs current="Fastighet" property />

                <h1>Fastigheten kunde inte hämtas</h1>

                <p role="alert">
                    {error instanceof Error
                        ? error.message
                        : 'Det gick inte att läsa in fastigheten just nu.'}
                </p>
            </section>
        );

    const property = data.property;
    const { details, location, areas } = property;

    const mapLocation = [location?.postalCode, location?.municipality, location?.city]
        .filter(Boolean)
        .join(' · ');

    const marker =
        location?.latitude != null && location.longitude != null
            ? { lat: location.latitude, lng: location.longitude }
            : null;

    const hasMap = Boolean(areas.length || marker || location?.pois.length);

    const images = [...property.images].sort(
        (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.position - b.position
    );

    const status = text(publicStatusKeys[details.listingStatus]);

    const facts = ([
        { label: 'factPrice', value: details.price && formatPrice(details.price), icon: IconCoins },
        { label: 'factSize', value: details.size && formatHectares(details.size), icon: IconTrees },
        { label: 'factAddress', value: location?.address, icon: IconMapPin },
        {
            label: 'factPostOffice',
            value: [location?.postalCode, location?.city].filter(Boolean).join(' '),
            icon: IconMapPin,
        },
        {
            label: location?.municipality ? 'factMunicipality' : 'factCity',
            value: location?.municipality || location?.city,
            icon: IconMapPin,
        },
        { label: 'factStatus', value: status, icon: IconTag },
    ] as const).filter(({ value }) => value);

    return (
        <article className="property-detail-page">
            <Breadcrumbs current={details.title} property />

            {error && <p role="status">Uppdateringen misslyckades. Senast hämtade uppgifter visas.</p>}

            <header className="detail-heading">
                <h1>{details.title}</h1>
            </header>

            <div className="detail-gallery">
                <span className="detail-status">{status}</span>

                {images.length ? (
                    <section className="property-images">
                        <ImageViewer
                            key={property.propertyId}
                            propertyId={property.propertyId}
                            images={images}
                            propertyTitle={details.title}
                        />
                    </section>
                ) : (
                    <div className="detail-no-image">{text('noPropertyImages')}</div>
                )}
            </div>

            <section className="detail-facts" aria-labelledby="property-facts-title">
                <h2 id="property-facts-title">{text('factsHeading')}</h2>

                <dl>
                    {facts.map(({ label, value, icon: Icon }) => (
                        <div key={label}>
                            <dt>
                                <Icon size={26} stroke={1.3} aria-hidden="true" />
                                {text(label)}
                            </dt>

                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <div className="detail-description-documents">
                <section className="detail-description">
                    <h2>{text('descriptionHeading')}</h2>

                    <p>{details.caption || text('noDescription')}</p>
                </section>

                <Documents documents={property.documents} />
            </div>

            {PropertyMapView && (
                <section className="detail-map-section" aria-labelledby="detail-map-title">
                    <h2 id="detail-map-title">{text('mapTitle')}</h2>
                    {!hasMap && <p>{text('noMap')}</p>}

                    {hasMap && mapFor !== propertyId && (
                        <>
                            <p className="site-copy">{text('mapNotice')}</p>

                            <button type="button" className="site-action" onClick={() => setMapFor(propertyId)}>
                                {text('mapOpen')}
                            </button>
                        </>
                    )}

                    {hasMap && mapFor === propertyId && (
                        <div className="detail-map-frame">
                            <Suspense fallback={<p role="status">Kartan hämtas…</p>}>
                                <PropertyMapView
                                    key={property.propertyId}
                                    areas={areas}
                                    locationLabel={mapLocation}
                                    data={{
                                        polygons: areas.map((area) => area.polygon),
                                        marker,
                                        pois: location?.pois ?? [],
                                    }}
                                />
                            </Suspense>
                        </div>
                    )}
                </section>
            )}
        </article>
    );
}
