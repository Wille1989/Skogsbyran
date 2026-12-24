import { Link, useLocation } from 'react-router-dom';
import { IconArrowDown } from '@tabler/icons-react';

import './ContactArrow.css';

export function ContactArrow() {
    const { search } = useLocation();

    return (
        <Link className="contact-arrow" to={{ search, hash: '#kontakt' }} aria-label="Till kontaktformuläret">
            <IconArrowDown size={20} aria-hidden="true" />
        </Link>
    );
}
