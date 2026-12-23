import React, { ReactNode } from 'react';
// Jest's jsdom environment makes `react-dom/server` load the browser build of React 19, which needs a MessageChannel
// that jsdom does not have. The Node build renders the same markup.
import { renderToStaticMarkup } from 'react-dom/server.node';
import MyDocument from '../../pages/_document';
import { THEME_INIT_SCRIPT } from '../../utility/ThemeScript';

// The real Html, Head, Main and NextScript need the build manifest and other data that only exists while Next.js is
// rendering a page on the server, so they cannot run in jest. Simple stand-ins keep the structure of the document (and
// everything MyDocument adds to it) testable. The Document base class stays the real one.
jest.mock('next/document', () => {
    const actual = jest.requireActual('next/document');
    return {
        __esModule: true,
        default: actual.default,
        Html: ({ children }: { children?: ReactNode }) => <html lang="en">{children}</html>,
        Head: ({ children }: { children?: ReactNode }) => <head>{children}</head>,
        Main: () => <div id="__next" />,
        NextScript: () => <script id="next-script" />,
    };
});
jest.mock('../../lib/gtag', () => ({ GA_TRACKING_ID: 'G-TEST123' }));

const renderDocument = (): Document => {
    const markup = renderToStaticMarkup(<MyDocument {...({} as any)} />);
    return new DOMParser().parseFromString(markup, 'text/html');
};

describe('Document', () => {
    it('should render an html document with a head and a body', () => {
        const renderedDocument = renderDocument();

        expect(renderedDocument.documentElement.tagName).toEqual('HTML');
        expect(renderedDocument.querySelectorAll('html > head')).toHaveLength(1);
        expect(renderedDocument.querySelectorAll('html > body')).toHaveLength(1);
    });

    it('should render the Next.js app and its scripts in the body', () => {
        const { body } = renderDocument();

        expect(body.querySelector('#__next')).not.toBeNull();
        expect(body.querySelector('#next-script')).not.toBeNull();
    });

    it('should apply the theme the visitor chose before the page is drawn, with a plain script in the head', () => {
        const { head, body } = renderDocument();

        // A script in the head that is neither async nor deferred runs before the body is drawn.
        const themeScripts = Array.from(head.querySelectorAll('script')).filter(
            (script) => script.textContent === THEME_INIT_SCRIPT,
        );

        expect(themeScripts).toHaveLength(1);
        expect(themeScripts[0].hasAttribute('src')).toBe(false);
        expect(themeScripts[0].hasAttribute('async')).toBe(false);
        expect(themeScripts[0].hasAttribute('defer')).toBe(false);
        expect(body.textContent).not.toContain(THEME_INIT_SCRIPT);
    });

    it('should not load the Google AdSense script', () => {
        const { head } = renderDocument();

        expect(head.querySelector('script[src*="googlesyndication"]')).toBeNull();
        expect(head.innerHTML).not.toContain('adsbygoogle');
    });

    it('should load Google Analytics with the tracking id asynchronously in the head', () => {
        const { head } = renderDocument();

        const analyticsScript = head.querySelector('script[src^="https://www.googletagmanager.com"]');

        expect(analyticsScript?.getAttribute('src')).toEqual('https://www.googletagmanager.com/gtag/js?id=G-TEST123');
        expect(analyticsScript?.hasAttribute('async')).toBe(true);
    });

    it('should configure Google Analytics for the tracking id and the page being viewed', () => {
        const { head } = renderDocument();

        const inlineScripts = Array.from(head.querySelectorAll('script:not([src])')).filter(
            (script) => script.textContent !== THEME_INIT_SCRIPT,
        );

        expect(inlineScripts).toHaveLength(1);
        expect(inlineScripts[0].textContent).toContain('window.dataLayer = window.dataLayer || [];');
        expect(inlineScripts[0].textContent).toContain('function gtag(){dataLayer.push(arguments);}');
        expect(inlineScripts[0].textContent).toContain("gtag('config', 'G-TEST123', {");
        expect(inlineScripts[0].textContent).toContain('page_path: window.location.pathname');
    });
});
