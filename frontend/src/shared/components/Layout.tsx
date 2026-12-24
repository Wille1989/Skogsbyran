import { useEffect } from 'react';

import './Layout.css';

import Footer from './Footer';
import Navbar from './Navbar';

import { IconArrowLeft } from '@tabler/icons-react';

import { useCurrentUserQuery } from '@/modules/auth/hooks/auth.hooks.ts';

import { Link, matchPath, Navigate, useLocation } from 'react-router-dom';

import type { ContactPage } from '@/modules/contact/api/api';
import { ContactPanel } from '@/modules/contact/components/ContactPanel';

function contactPageFor(pathname: string): ContactPage | undefined {
    if (pathname === '/' || pathname === '/om-oss') return 'startsida';
    if (pathname === '/redovisning') return 'redovisning';
    if (pathname === '/fastigheter') return 'fastigheter';
}

function Layout({ children }: { children: React.ReactNode }) {
    const { data: currentUser } = useCurrentUserQuery();
    const { pathname: path, hash, key } = useLocation();

    const pathname = path.replace(/\/+$/, '') || '/';

    const anchorVisit = hash ? key : null;

    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, hash, anchorVisit]);

    if (pathname === '/' && hash === '#fastigheter') {
        return <Navigate to="/fastigheter" replace />;
    }

    const page = contactPageFor(pathname);
    const isDetail = Boolean(matchPath('/property/:propertyId', pathname));
    const isPublicPage = Boolean(page) || isDetail;
    const isHome = page === 'startsida';

    return (
        <div
            className={`wrapper${isPublicPage ? ' public-layout' : ''}${isHome ? ' home-layout' : ''}${isDetail ? ' detail-layout' : ''}`}
        >
            {isPublicPage && currentUser?.isAdmin === true && (
                <Link to="/admin" className="admin-return-control">
                    <IconArrowLeft size={17} aria-hidden="true" />
                    Tillbaka till admin
                </Link>
            )}

            <Navbar showContact={isPublicPage} />

            <main className="main-content">
                {children}

                {page && <ContactPanel key={page} page={page} />}
            </main>

            <Footer />
        </div>
    );
}

export default Layout;
