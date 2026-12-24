import { Link, NavLink, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconChristmasTree } from '@tabler/icons-react';

import './Navbar.css';

function Navbar({ showContact }: { showContact: boolean }) {
    const navigate = useNavigate();
    const { pathname, hash } = useLocation();

    function goBack() {
        if (window.history.state?.idx > 0) {
            navigate(-1);
            return;
        }

        // A direct link has no previous page within the site.
        if (pathname === '/' && !hash) {
            window.scrollTo({ top: 0 });
            return;
        }

        navigate(matchPath('/property/:propertyId', pathname) ? '/fastigheter' : '/', { replace: true });
    }

    return (
        <header className="site-header">
            <div className="inner-header">
                <Link to="/" className="site-brand" aria-label="Skogsbyrån i Jönköping, startsida">
                    <IconChristmasTree size={46} stroke={1.2} aria-hidden="true" />

                    <span>
                        Skogsbyrån<small>Jönköping</small>
                    </span>
                </Link>

                {showContact && (
                    <button
                        type="button"
                        className="header-back"
                        aria-label="Tillbaka"
                        title="Tillbaka"
                        onClick={goBack}
                    >
                        <IconArrowLeft size={23} stroke={1.8} aria-hidden="true" />
                    </button>
                )}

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
