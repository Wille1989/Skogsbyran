import { SiteImage } from '@/modules/content/components/SiteImage';
import { ContactArrow } from '@/modules/contact/components/ContactArrow';

import { HomeIntro } from '../components/HomeIntro';
import { LandscapeImage } from '../components/LandscapeImage';
import { useSiteTexts } from '../hooks/useSiteTexts';

import './HomePage.css';

export function HomePage() {
    const { copy, preview } = useSiteTexts();

    return (
        <>
            <HomeIntro />

            <section
                id="om-skogsbyran"
                tabIndex={-1}
                className="home-about"
                aria-labelledby="home-about-title"
            >
                <div className="home-about-inner">
                    <div className="home-about-copy">
                        <p className="home-about-eyebrow">{copy('aboutEyebrow')}</p>

                        <h2 id="home-about-title">{copy('aboutTitle')}</h2>

                        <p className="site-copy">
                            {copy('aboutBody', 'trimEnd')}&nbsp;<ContactArrow />
                        </p>
                    </div>

                    <div className="home-about-images" aria-hidden={preview?.editImage ? undefined : true}>
                        <div className="home-about-landscape">
                            <LandscapeImage
                                sizes="(max-width: 760px) max(370px, 72vw - 23px), 430px"
                                loading="lazy"
                            />
                        </div>

                        {/* Covering a 255px-high frame requires 454px of the uncropped 16:9 image. */}

                        <SiteImage
                            imageKey="woodland"
                            className="home-about-detail"
                            src="/images/woodland-480.webp"
                            srcSet="/images/woodland-480.webp 480w, /images/woodland-960.webp 960w, /images/woodland-1280.webp 1280w"
                            sizes="454px"
                            alt=""
                            loading="lazy"
                            decoding="async"
                        />

                        <p className="home-about-note">{copy('photoNote')}</p>
                    </div>
                </div>
            </section>
        </>
    );
}
