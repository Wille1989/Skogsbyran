import { HomeIntro } from '@/modules/content/components/HomeIntro';
import { LandscapeImage } from '@/modules/content/components/LandscapeImage';
import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight } from '@tabler/icons-react';

import { usePropertiesQuery } from '../hooks/queries';
import { PropertyCard } from '../components/PropertyCard';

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
    const [selected, setSelected] = useState(filters[0].title);

    const sections = groupPropertiesByStatus(data?.properties ?? []);
    const activeSection = sections.find((section) => section.title === selected) ?? sections[0];

    return (
        <>
            <HomeIntro />

            <section id="fastigheter" className="property-index" aria-labelledby="property-index-title">
                <h2 id="property-index-title">Fastigheter till salu</h2>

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
                                disabled={count === 0 || isPending || Boolean(error)}
                                aria-pressed={activeSection?.title === filter.title}
                                aria-controls="property-results"
                                onClick={count > 0 ? () => setSelected(filter.title) : undefined}
                            >
                                {filter.label} ({count})
                            </button>
                        );
                    })}
                </div>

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
                    ) : !error && activeSection ? (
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

            <section className="home-about" aria-labelledby="home-about-title">
                <div className="home-about-inner">
                    <div className="home-about-copy">
                        <p className="home-about-eyebrow">Om Skogsbyrån</p>

                        <h2 id="home-about-title">{text('teaserTitle')}</h2>

                        <p className="site-copy">{text('teaserBody')}</p>

                        <Link className="home-about-link" to="/om-oss">
                            Läs mer om Skogsbyrån <IconArrowRight size={20} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="home-about-images" aria-hidden="true">
                        <div className="home-about-landscape">
                            <LandscapeImage
                                sizes="(max-width: 760px) max(370px, 72vw - 23px), 430px"
                                loading="lazy"
                            />
                        </div>

                        {/* Covering a 255px-high frame requires 454px of the uncropped 16:9 image. */}

                        <img
                            className="home-about-detail"
                            src="/images/woodland-480.webp"
                            srcSet="/images/woodland-480.webp 480w, /images/woodland-960.webp 960w, /images/woodland-1280.webp 1280w"
                            sizes="454px"
                            alt=""
                            loading="lazy"
                            decoding="async"
                        />

                        <p className="home-about-note">{text('photoNote')}</p>
                    </div>
                </div>
            </section>
        </>
    );
}
