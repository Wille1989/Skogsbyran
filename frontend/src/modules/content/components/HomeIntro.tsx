import { IconArrowRight, IconBook2, IconHomeEco } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

import { useSiteTexts } from '../hooks/useSiteTexts';

import './HomeIntro.css';

export function HomeIntro() {
    const { text } = useSiteTexts();

    return (
        <>
            <section className="home-hero" aria-labelledby="home-title">
                <img
                    src="/images/header-img.webp"
                    srcSet="/images/header-img-640.webp 640w, /images/header-img-960.webp 960w, /images/header-img-1280.webp 1280w, /images/header-img.webp 1672w"
                    sizes="(min-width: 1600px) 1600px, 100vw"
                    fetchPriority="high"
                    alt=""
                />

                <p className="hero-eyebrow">{text('homeEyebrow')}</p>

                <h1 id="home-title">{text('homeTitle')}</h1>

                <p className="hero-intro site-copy">{text('homeIntro')}</p>
            </section>

            <div className="home-services">
                <section>
                    <IconBook2 size={42} stroke={1.3} aria-hidden="true" />

                    <h2>{text('accountingTitle')}</h2>

                    <p className="site-copy">{text('accountingIntro')}</p>

                    <Link to="/redovisning" className="site-action">
                        Se ekonomitjänster <IconArrowRight size={20} aria-hidden="true" />
                    </Link>
                </section>

                <section>
                    <IconHomeEco size={42} stroke={1.3} aria-hidden="true" />

                    <h2>{text('propertyTitle')}</h2>

                    <p className="site-copy">{text('propertyIntro')}</p>

                    <Link to="/#fastigheter" className="property-link">
                        Se fastigheter <IconArrowRight size={20} aria-hidden="true" />
                    </Link>
                </section>
            </div>
        </>
    );
}
