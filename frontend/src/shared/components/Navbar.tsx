import { Link, NavLink } from 'react-router-dom';
import { IconChristmasTree } from '@tabler/icons-react';

import { ContactButton } from '@/modules/contact/components/ContactButton';

import './Navbar.css';

function Navbar({ showContact }: { showContact: boolean }) {
    return (
        <header className="site-header">
            <div className="inner-header">
                <Link to="/" className="site-brand" aria-label="Skogsbyrån i Jönköping, startsida">
                    <IconChristmasTree size={46} stroke={1.2} aria-hidden="true" />

                    <span>
                        Skogsbyrån<small>Jönköping</small>
                    </span>
                </Link>

                <nav aria-label="Huvudmeny">
                    <NavLink to="/redovisning">Redovisning</NavLink>

                    <Link to="/#fastigheter">Fastigheter</Link>
                    <NavLink to="/om-oss">Om oss</NavLink>
                </nav>

                {showContact && <ContactButton className="site-action">Kontakta mig</ContactButton>}
            </div>
        </header>
    );
}

export default Navbar;
