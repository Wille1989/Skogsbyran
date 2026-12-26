import { SiteImage } from '@/modules/content/components/SiteImage';
import { ContactArrow } from '@/modules/contact/components/ContactArrow';
import { Breadcrumbs } from '@/shared/components/Breadcrumbs';

import { useSiteTexts } from '../hooks/useSiteTexts';

import './ServicesPage.css';

const overview = [
    'financeService',
    'taxService',
    'successionService',
    'familyService',
    'probateService',
    'transferService',
    'valuationService',
    'propertyLawService',
    'compensationService',
    'farmingService',
] as const;

const services = [
    { title: 'bookkeepingTitle', body: 'bookkeepingBody', image: 'receipts' },
    { title: 'successionTitle', body: 'successionBody', image: 'homestead' },
    { title: 'familyTitle', body: 'familyBody', image: 'meeting' },
    { title: 'landTitle', body: 'landBody', image: 'estate' },
    { title: 'propertyLawTitle', body: 'propertyLawBody', image: 'forest' },
    { title: 'farmingTitle', body: 'farmingBody', image: 'pasture' },
] as const;

const photos = {
    office: 'accounting-office',
    receipts: 'accounting-receipts',
    homestead: 'services-homestead',
    meeting: 'accounting-meeting',
    estate: 'services-estate',
    forest: 'services-forest',
    pasture: 'services-pasture',
};

function ServiceImage({ image }: { image: keyof typeof photos }) {
    const path = `/images/${photos[image]}`;

    return (
        <SiteImage
            imageKey={image}
            src={`${path}.webp`}
            srcSet={`${path}-512.webp 512w, ${path}.webp 1024w`}
            sizes="(max-width: 800px) calc(100vw - 40px), (max-width: 1248px) 40vw, 480px"
            alt=""
            loading={image === 'office' ? 'eager' : 'lazy'}
        />
    );
}

export function ServicesPage() {
    const { copy, text } = useSiteTexts();

    return (
        <article className="services-page">
            <Breadcrumbs current={text('accountingNav')} />

            <header className="service-row">
                <div>
                    <h1>{copy('serviceTitle')}</h1>

                    <p className="site-copy">{copy('serviceIntro')}</p>

                    <ul className="service-overview">
                        {overview.map((key) => (
                            <li key={key}>{copy(key)}</li>
                        ))}
                    </ul>
                </div>

                <ServiceImage image="office" />
            </header>

            {services.map(({ title, body, image }) => (
                <section key={title} className="service-row">
                    <div>
                        <h2>{copy(title)}</h2>

                        <p className="site-copy">{copy(body)}</p>
                    </div>

                    <ServiceImage image={image} />
                </section>
            ))}

            <footer className="services-contact">
                <h2>{copy('startTitle')}</h2>

                <p className="site-copy">{copy('startBody')}</p>

                <p>
                    {copy('accountingInvitation', 'trimEnd')}&nbsp;<ContactArrow />
                </p>
            </footer>
        </article>
    );
}
