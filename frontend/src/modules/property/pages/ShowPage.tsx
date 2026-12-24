import { Breadcrumbs } from '@/shared/components/Breadcrumbs';
import './ShowPage.css';
import './PropertyDetail.css';

import { lazy, Suspense, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IconCoins, IconTrees, IconMapPin, IconTag } from '@tabler/icons-react';

import { propertyUnavailable, usePropertyByIdQuery } from '../hooks/queries';

import { ImageViewer } from '@/modules/image/components/ImageViewer';
import { Documents } from '@/modules/document/components/Documents';

import {
    formatHectares,
    formatPrice,
    listingStatusLabels,
    locationLabel,
} from '../helpers/propertyListing';

import { LoadingSpinner } from '@/shared/components/LoadingSpinner';

const PropertyMapView = lazy(() =>
    import('@/modules/location/map/components/PropertyMapView').then((module) => ({
        default: module.PropertyMapView,
    }))
);

export function ShowPage() {
    const { propertyId = '' } = useParams<{ propertyId: string }>();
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
    const place = locationLabel(property);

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

    const facts = [
        ...(details.price
            ? [{ label: 'Pris', value: formatPrice(details.price), icon: IconCoins }]
            : []),
        ...(details.size
            ? [{ label: 'Areal', value: formatHectares(details.size), icon: IconTrees }]
            : []),
        ...(location?.address ? [{ label: 'Adress', value: location.address, icon: IconMapPin }] : []),
        ...(location?.postalCode || location?.city
            ? [
                  {
                      label: 'Postort',
                      value: [location.postalCode, location.city].filter(Boolean).join(' '),
                      icon: IconMapPin,
                  },
              ]
            : []),
        ...(location?.municipality
            ? [{ label: 'Kommun', value: location.municipality, icon: IconMapPin }]
            : place
              ? [{ label: 'Ort', value: place, icon: IconMapPin }]
              : []),
        { label: 'Status', value: listingStatusLabels[details.listingStatus], icon: IconTag },
    ];

    return (
        <article className="property-detail-page">
            <Breadcrumbs current={details.title} property />

            {error && <p role="status">Uppdateringen misslyckades. Senast hämtade uppgifter visas.</p>}

            <header className="detail-heading">
                <h1>{details.title}</h1>
            </header>

            <div className="detail-gallery">
                <span className="detail-status">{listingStatusLabels[details.listingStatus]}</span>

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
                    <div className="detail-no-image">Det finns inga bilder för fastigheten ännu.</div>
                )}
            </div>

            <section className="detail-facts" aria-label="Fastighetsfakta">
                <h2>Fastighetsfakta</h2>

                <dl>
                    {facts.map(({ label, value, icon: Icon }) => (
                        <div key={label}>
                            <dt>
                                <Icon size={26} stroke={1.3} aria-hidden="true" />
                                {label}
                            </dt>

                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <div className="detail-description-documents">
                <section className="detail-description">
                    <h2>Om fastigheten</h2>

                    <p>{details.caption || 'Det finns ingen beskrivning av fastigheten ännu.'}</p>
                </section>

                <Documents documents={property.documents} />
            </div>

            <section className="detail-map-section" aria-labelledby="detail-map-title">
                <h2 id="detail-map-title">Läge &amp; karta</h2>
                {!hasMap && <p>Ingen kartdata har sparats för fastigheten.</p>}

                {hasMap && mapFor !== propertyId && (
                    <>
                        <p>
                            När du visar kartan hämtas kartbilder från externa leverantörer som då får
                            din IP-adress och ser vilket område du tittar på.
                        </p>

                        <button type="button" className="site-action" onClick={() => setMapFor(propertyId)}>
                            Visa karta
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
        </article>
    );
}
