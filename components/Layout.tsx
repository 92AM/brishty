import React, { Fragment, ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import Seo from './Seo';
import Head from 'next/head';

type LayoutProps = {
    children?: ReactNode;
    title?: string;
    background?: string;
    searchTerm?: string;
};

const Layout = ({ children, title, background, searchTerm }: LayoutProps) => {
    return (
        <Fragment>
            <Head>
                <title>{title}</title>
                <noscript>
                    You need to enable JavaScript to run this app, without it some feature may not work.
                </noscript>
                <link rel="icon" href="/favicon.ico" sizes="48x48" />
                <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
                <meta name="theme-color" content="#1f2937" />
                <link rel="stylesheet" href="https://unpkg.com/react-bootstrap-typeahead/css/Typeahead.css" />
            </Head>
            <Seo searchTerm={searchTerm} />
            <div className={`min-h-screen ${background ? background : 'bg-gray-100'}`}>
                <Header />
                {children}
                <Footer />
            </div>
        </Fragment>
    );
};

export default Layout;
