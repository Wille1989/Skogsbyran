import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    IconPlus,
    IconEye,
    IconEyeOff,
    IconArrowRight,
    IconPhoto,
    IconChevronLeft,
    IconChevronRight,
} from '@tabler/icons-react';

import { AdminHelp } from './AdminHelp';
import { imageFilter } from '@/modules/image/helpers/imageFilter';
import { useAdminPropertiesQuery } from '@/modules/property/hooks/queries';
import { listingStatusLabels, locationLabel } from '@/modules/property/helpers/propertyListing';

const pageSize = 8;

export function PropertyOverview() {
    const { data, isPending, error, refetch } = useAdminPropertiesQuery();
    const [page, setPage] = useState(1);

    const rows = data?.properties ?? [];
    const pages = Math.max(1, Math.ceil(rows.length / pageSize));
    const currentPage = Math.min(page, pages);
    const visible = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <section
            className="admin-card admin-property-overview"
            aria-labelledby="property-overview-title"
        >
            <header className="admin-card-heading">
                <div>
                    <h2 id="property-overview-title">
                        Fastighetsöversikt
                        <AdminHelp topic="properties" />
                    </h2>

                    <p>{data && `${rows.length} fastigheter`}</p>
                </div>

                <Link className="admin-button is-primary" to="/admin/properties/create">
                    <IconPlus size={20} />
                    Ny fastighet
                </Link>
            </header>

            {isPending ? (
                <div className="admin-card" role="status">
                    Hämtar fastigheter…
                </div>
            ) : error ? (
                <div className="admin-card" role="alert">
                    <p>Fastigheterna kunde inte hämtas.</p>

                    <button type="button" className="admin-button" onClick={() => void refetch()}>
                        Försök igen
                    </button>
                </div>
            ) : (
                <section className="admin-card admin-table-card" aria-label="Fastigheter">
                    <div className="admin-table-scroll">
                        <table className="admin-property-table">
                            <thead>
                                <tr>
                                    <th scope="col">Fastighet</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Synlighet</th>
                                    <th scope="col">Åtgärd</th>
                                </tr>
                            </thead>

                            <tbody>
                                {visible.map((property) => (
                                    <tr key={property.propertyId}>
                                        <td>
                                            <Link
                                                to={`/admin/properties/${property.propertyId}/edit`}
                                                className="admin-property-name"
                                            >
                                                {property.primaryImage ? (
                                                    <img
                                                        src={
                                                            property.primaryImage.urls.thumbnail ||
                                                            property.primaryImage.urls.medium ||
                                                            property.primaryImage.urls.large
                                                        }
                                                        style={{ filter: imageFilter(property.primaryImage.adjustments) }}
                                                        alt=""
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <span className="admin-property-thumbnail">
                                                        <IconPhoto />
                                                    </span>
                                                )}

                                                <span>
                                                    <strong>{property.details.title}</strong>

                                                    <small>
                                                        {locationLabel(property) || 'Ort saknas'}
                                                    </small>
                                                </span>
                                            </Link>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-badge tone-${property.details.listingStatus === 'upcoming' ? 'blue' : property.details.listingStatus === 'sold' ? 'neutral' : 'green'}`}
                                            >
                                                {listingStatusLabels[property.details.listingStatus]}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-property-visibility ${property.details.isVisible ? 'is-published' : 'is-unpublished'}`}
                                            >
                                                {property.details.isVisible ? (
                                                    <IconEye size={18} aria-hidden="true" />
                                                ) : (
                                                    <IconEyeOff size={18} aria-hidden="true" />
                                                )}

                                                {property.details.isVisible
                                                    ? 'Publicerad'
                                                    : 'Avpublicerad'}
                                            </span>
                                        </td>

                                        <td>
                                            <Link
                                                className="admin-button"
                                                to={`/admin/properties/${property.propertyId}/edit`}
                                                aria-label={`Redigera ${property.details.title}`}
                                            >
                                                Redigera
                                                <IconArrowRight size={18} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {!visible.length && (
                        <p className="admin-empty">Inga fastigheter har lagts till ännu.</p>
                    )}

                    <footer className="admin-pagination">
                        <span>
                            {rows.length
                                ? `Visar ${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, rows.length)} av ${rows.length} fastigheter`
                                : '0 fastigheter'}
                        </span>

                        <div>
                            <button
                                type="button"
                                aria-label="Föregående sida"
                                disabled={currentPage === 1}
                                onClick={() => setPage(currentPage - 1)}
                            >
                                <IconChevronLeft size={18} />
                            </button>

                            <span aria-live="polite">
                                Sida {currentPage} av {pages}
                            </span>

                            <button
                                type="button"
                                aria-label="Nästa sida"
                                disabled={currentPage === pages}
                                onClick={() => setPage(currentPage + 1)}
                            >
                                <IconChevronRight size={18} />
                            </button>
                        </div>
                    </footer>
                </section>
            )}
        </section>
    );
}
