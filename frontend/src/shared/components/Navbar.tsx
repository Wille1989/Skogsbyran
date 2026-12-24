import { Link, NavLink } from 'react-router-dom';
import { IconChristmasTree } from '@tabler/icons-react';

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

                    <NavLink to="/fastigheter">Fastigheter</NavLink>

                    <Link to="/#om-skogsbyran">Om oss</Link>
                </nav>

                {showContact && (
                    <Link to="/#kontakt" className="site-action">
                        Kontakta mig
                    </Link>
                )}
            </div>
        </header>
    );
}

export default Navbar;
