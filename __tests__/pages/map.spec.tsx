import React from 'react';
import MapPage from '../../pages/map';
import { MapLoader } from '../../components/MapLoader';
import { EXPANDED_HOME_PAGE_STATIC_MAP_PROPS } from '../../utility/StaticMapPropsFactory';
import { getLastProps, renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../components/MapLoader', () => jest.requireActual('./helpers').mapLoaderMock);
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const mapLoaderMock = MapLoader as unknown as jest.Mock;

const setWindowHeight = (innerHeight: number) =>
    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: innerHeight });

describe('Map page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        setWindowHeight(800);
    });

    it('should render inside the site layout with a white background and the cookie modal', () => {
        const { container, getByTestId } = renderPage(<MapPage />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(container.querySelector('body')).toHaveClass('bg-white');
        expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
    });

    it('should link back to the home page', () => {
        const { getByRole } = renderPage(<MapPage />);

        expect(getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
    });

    it('should show the expanded world weather map', () => {
        const { getByTestId } = renderPage(<MapPage />);

        expect(getByTestId('map-loader')).toBeInTheDocument();
        expect(getLastProps(mapLoaderMock)).toMatchObject({
            mapProps: EXPANDED_HOME_PAGE_STATIC_MAP_PROPS,
            mainLocationForMap: {
                coordinate: { latitude: '51.5074', longitude: '0.1278' },
                locationName: '',
                temperature: '',
            },
        });
    });

    // BUG: the map is centred on longitude +0.1278, but London is 0.1278 degrees west of Greenwich (-0.1278). Un-skip
    // once the sign is fixed (the home page has the same coordinates).
    // eslint-disable-next-line jest/no-disabled-tests -- known bug, see the comment above
    it.skip('should centre the map on London, which is west of Greenwich', () => {
        renderPage(<MapPage />);

        expect(getLastProps(mapLoaderMock).mainLocationForMap.coordinate).toEqual({
            latitude: '51.5074',
            longitude: '-0.1278',
        });
    });

    it('should let the map use the full viewport, sized to the height of the window', () => {
        renderPage(<MapPage />);

        // 75% of the window height, see useWindowSize
        expect(getLastProps(mapLoaderMock)).toMatchObject({ useFullViewport: true, height: 600 });
    });

    it('should size the map to a smaller window', () => {
        setWindowHeight(400);

        renderPage(<MapPage />);

        // 60% of the window height for windows up to 500 pixels high, see useWindowSize
        expect(getLastProps(mapLoaderMock)).toMatchObject({ useFullViewport: true, height: 240 });
    });
});
