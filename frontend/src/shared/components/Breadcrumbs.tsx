import { IconChevronRight } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';

import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';

export function Breadcrumbs({ current, property = false }: { current: string; property?: boolean }) {
    const { copy } = useSiteTexts();
    const { state } = useLocation();

    return (
        <nav className="breadcrumbs" aria-label="Brödsmulor">
            <Link to="/">{copy('breadcrumbHome', 'control')}</Link>
            <IconChevronRight size={14} aria-hidden="true" />

            {property && (
                <>
                    <Link to={{ pathname: '/fastigheter', search: state?.listingSearch }}>
                        {copy('propertyNav', 'control')}
                    </Link>
                    <IconChevronRight size={14} aria-hidden="true" />
                </>
            )}

            <span aria-current="page">{current}</span>
        </nav>
    );
}
