import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';

import { IconCalculator, IconUserHeart, IconShieldCheck, IconPlant } from '@tabler/icons-react';

import './Footer.css';

import { Link } from 'react-router-dom';

function Footer() {
    const { copy } = useSiteTexts();

    return (
        <footer className="site-footer">
            <div className="footer-values">
                <span>
                    <IconCalculator size={32} stroke={1} aria-hidden="true" />
                    {copy('footerAccounting')}
                </span>

                <span>
                    <IconUserHeart size={32} stroke={1} aria-hidden="true" />
                    {copy('footerPersonal')}
                </span>

                <span>
                    <IconShieldCheck size={32} stroke={1} aria-hidden="true" />
                    {copy('footerAdvice')}
                </span>

                <span>
                    <IconPlant size={32} stroke={1} aria-hidden="true" />
                    {copy('footerProperty')}
                </span>
            </div>

            <div className="footer-info">
                <div>
                    <h2>{copy('contactTitle')}</h2>

                    <p>Bokföring · Fastighetsförmedling · Bouppteckning · Generationsskifte</p>
                </div>

                <p className="footer-copyright">
                    <Link to="/#om-skogsbyran">Om Skogsbyrån &amp; kontakt</Link>
                    <br />
                    <Link to="/integritetspolicy">Integritetspolicy</Link>
                    {' · '}
                    <Link to="/cookies">Kakor</Link>
                    <br />© {new Date().getFullYear()} Skogsbyrån i Jönköping
                </p>
            </div>
        </footer>
    );
}

export default Footer;
