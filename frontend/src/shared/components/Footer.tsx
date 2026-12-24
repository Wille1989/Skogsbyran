import { useSiteTexts } from '@/modules/content/hooks/useSiteTexts';

import { IconCalculator, IconUserHeart, IconShieldCheck, IconPlant } from '@tabler/icons-react';

import './Footer.css';

import { Link } from 'react-router-dom';

function Footer() {
    const { text } = useSiteTexts();

    return (
        <footer className="site-footer">
            <div className="footer-values">
                <span>
                    <IconCalculator size={32} stroke={1} aria-hidden="true" />
                    {text('footerAccounting')}
                </span>

                <span>
                    <IconUserHeart size={32} stroke={1} aria-hidden="true" />
                    {text('footerPersonal')}
                </span>

                <span>
                    <IconShieldCheck size={32} stroke={1} aria-hidden="true" />
                    {text('footerAdvice')}
                </span>

                <span>
                    <IconPlant size={32} stroke={1} aria-hidden="true" />
                    {text('footerProperty')}
                </span>
            </div>

            <div className="footer-info">
                <div>
                    <h2>{text('contactTitle')}</h2>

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
