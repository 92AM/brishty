import React, { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { render, RenderResult } from '@testing-library/react';

/**
 * Module mocks shared by the page specs. Use them from a spec like this:
 *
 *   jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
 *
 * (`jest.mock` is hoisted above the imports, so the factory has to load this file itself.)
 */

// next/head renders nothing outside of a real Next.js app. Like the real one, put the children in document.head, so
// tests can look at `document.title` and the <meta> tags a page asks for.
export const nextHeadMock = {
    __esModule: true,
    default: ({ children }: { children?: ReactNode }) => createPortal(children, document.head),
};

// The real loader pulls in the cookie modal with next/dynamic, which loads asynchronously. A marker is enough to know
// that the page asks for the modal.
export const cookieModalLoaderMock = {
    CookieModalLoader: () => <div data-testid="cookie-modal-loader" />,
};

export const googleAdComponentMock = {
    GoogleAdComponent: () => <div data-testid="google-ad" />,
};

// The real map needs leaflet and a browser. A jest.fn lets a spec look at the props the page passes to the map.
export const mapLoaderMock = {
    MapLoader: jest.fn(() => <div data-testid="map-loader" />),
};

/** Renders a page. The one place the page specs render through, so shared set up for pages can go here. */
export const renderPage = (page: React.ReactElement): RenderResult => render(page);

export const getMetaContent = (name: string): string | null | undefined =>
    document.head.querySelector(`meta[name="${name}"]`)?.getAttribute('content');

/** The props the most recent render of a mocked component received. */
export const getLastProps = (componentMock: jest.Mock): any => {
    const calls = componentMock.mock.calls;
    return calls[calls.length - 1][0];
};
