import { useLayoutEffect, useRef } from 'react';

import './Layout.css';

import Footer from './Footer';
import Navbar from './Navbar';

import { IconArrowLeft } from '@tabler/icons-react';

import { mayHaveSession } from '@/shared/api/apiFetch';
import { baseURL } from '@/shared/config/baseURL';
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
    const { data: currentUser } = useCurrentUserQuery(mayHaveSession(baseURL));
    const { pathname: path, hash, key } = useLocation();

    const pathname = path.replace(/\/+$/, '') || '/';

    const main = useRef<HTMLElement>(null);
    const previousPath = useRef(pathname);
    const anchorVisit = hash ? key : null;

    useLayoutEffect(() => {
        if (hash) {
            const target = document.getElementById(hash.slice(1));

            target?.focus({ preventScroll: true });
            target?.scrollIntoView();
        } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    }, [pathname, hash, anchorVisit]);

    const page = contactPageFor(pathname);
    const isDetail = Boolean(matchPath('/property/:propertyId', pathname));
    const isPolicy = pathname === '/integritetspolicy' || pathname === '/cookies';
    const isPublicPage = Boolean(page) || isDetail || isPolicy;
    const isHome = page === 'startsida';

    useLayoutEffect(() => {
        const changed = previousPath.current !== pathname;
        previousPath.current = pathname;

        if (!changed || !isPublicPage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const fade = main.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 220,
            easing: 'ease-out',
        });

        return () => fade?.cancel();
    }, [pathname, isPublicPage]);

    if (pathname === '/' && hash === '#fastigheter') {
        return <Navigate to="/fastigheter" replace />;
    }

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

            <main ref={main} className="main-content">
                {children}

                {page && <ContactPanel key={page} page={page} />}
            </main>

            <Footer />
        </div>
    );
}

export default Layout;
