import { ContactArrow } from '@/modules/contact/components/ContactArrow';
import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';

import { useSearchParams } from 'react-router-dom';

import { usePropertiesQuery } from '../hooks/queries';
import { PropertyCard } from '../components/PropertyCard';

import { Breadcrumbs } from '@/shared/components/Breadcrumbs';
import { LoadingSpinner } from '@/shared/components/LoadingSpinner';

import { groupPropertiesByStatus } from '../helpers/propertyListing';

import './IndexPage.css';

const filters = [
    { title: 'Aktuella fastigheter', label: 'Till salu' },
    { title: 'Kommande', label: 'Kommande' },
    { title: 'Förmedlade', label: 'Sålda' },
];

export function IndexPage() {
    const { text } = useSiteTexts();
    const { data, isPending, error } = usePropertiesQuery();
    const [params, setParams] = useSearchParams();
    const selected = params.get('status') ?? filters[0].title;

    const sections = groupPropertiesByStatus(data?.properties ?? []);
    const activeSection = sections.find((section) => section.title === selected) ?? sections[0];

    return (
        <>
            <section id="fastigheter" className="property-index" aria-labelledby="property-index-title">
                <Breadcrumbs current="Fastigheter" />

                <h1 id="property-index-title">Fastigheter till salu</h1>

                <p className="property-intro site-copy">{text('listingIntro')}</p>

                <div
                    className="property-filters"
                    role="group"
                    aria-label="Filtrera fastigheter efter status"
                >
                    {filters.map((filter) => {
                        const count =
                            sections.find((section) => section.title === filter.title)?.properties
                                .length ?? 0;

                        return (
                            <button
                                key={filter.title}
                                type="button"
                                disabled={count === 0 || isPending}
                                aria-pressed={activeSection?.title === filter.title}
                                aria-controls="property-results"
                                onClick={() =>
                                    setParams(filter === filters[0] ? {} : { status: filter.title })
                                }
                            >
                                {filter.label} ({count})
                            </button>
                        );
                    })}
                </div>

                {error && data && (
                    <p role="status">Uppdateringen misslyckades. Senast hämtade uppgifter visas.</p>
                )}

                <div
                    id="property-results"
                    className="property-listing-stack"
                    aria-live="polite"
                    aria-busy={isPending}
                >
                    {isPending ? (
                        <div className="property-listing-state">
                            <LoadingSpinner />
                        </div>
                    ) : activeSection ? (
                        activeSection.properties.map((property) => (
                            <PropertyCard property={property} key={property.propertyId} />
                        ))
                    ) : (
                        <div className="property-listing-state">
                            <p>
                                {error
                                    ? 'Fastigheterna kunde inte hämtas just nu.'
                                    : text('emptyListing')}
                            </p>
                        </div>
                    )}
                </div>
            </section>

            <div className="property-guide">
                <section>
                    <h2>{text('buyerTitle')}</h2>

                    <p className="site-copy">{text('buyerBody')}</p>
                </section>

                <section>
                    <h2>{text('sellerTitle')}</h2>

                    <p className="site-copy">{text('sellerBody')}</p>
                </section>

                <section className="property-about">
                    <h2>{text('teaserTitle')}</h2>

                    <p className="site-copy">
                        {text('teaserBody').trimEnd()}&nbsp;<ContactArrow />
                    </p>
                </section>

                <img
                    className="property-meeting"
                    src="/images/property-meeting-1080.webp"
                    srcSet="/images/property-meeting-540.webp 540w, /images/property-meeting-1080.webp 1080w"
                    sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1200px) 45vw, 530px"
                    width={1080}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    alt=""
                />
            </div>
        </>
    );
}
