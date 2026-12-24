import { IconChevronRight } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';

export function Breadcrumbs({ current, property = false }: { current: string; property?: boolean }) {
    const { state } = useLocation();

    return (
        <nav className="breadcrumbs" aria-label="Brödsmulor">
            <Link to="/">Start</Link>
            <IconChevronRight size={14} aria-hidden="true" />

            {property && (
                <>
                    <Link to={{ pathname: '/fastigheter', search: state?.listingSearch }}>
                        Fastigheter
                    </Link>
                    <IconChevronRight size={14} aria-hidden="true" />
                </>
            )}

            <span aria-current="page">{current}</span>
        </nav>
    );
}
