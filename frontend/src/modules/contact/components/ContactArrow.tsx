import { IconArrowDown } from '@tabler/icons-react';

import './ContactArrow.css';

export function ContactArrow() {
    return (
        <a className="contact-arrow" href="#kontakt" aria-label="Till kontaktformuläret">
            <IconArrowDown size={18} aria-hidden="true" />
        </a>
    );
}
