import React from 'react';
import { render } from '@testing-library/react';
import MapPlaceholder from '../MapPlaceholder';
import { WEATHER_DETAILS_PAGE_MAP_HEIGHT } from '../../utility/constants';

const setWindowHeight = (height: number) =>
    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: height });

describe('MapPlaceholder', () => {
    const originalWindowHeight = window.innerHeight;

    afterEach(() => setWindowHeight(originalWindowHeight));

    it('should reserve the usual map height and the full width while the map loads', () => {
        const { container } = render(<MapPlaceholder />);

        expect(container.firstChild).toHaveStyle({ height: `${WEATHER_DETAILS_PAGE_MAP_HEIGHT}px`, width: '100%' });
    });

    it('should use the height of the window when the full viewport is requested', () => {
        setWindowHeight(1000);

        const { container } = render(<MapPlaceholder useFullViewport={true} />);

        // same calculation the real map uses: 75% of the window height when the window is taller than 500px
        expect(container.firstChild).toHaveStyle({ height: '750px', width: '100%' });
    });

    it('should keep the usual map height when the full viewport is not requested, whatever the window height', () => {
        setWindowHeight(1000);

        const { container } = render(<MapPlaceholder useFullViewport={false} />);

        expect(container.firstChild).toHaveStyle({ height: `${WEATHER_DETAILS_PAGE_MAP_HEIGHT}px` });
    });

    it('should only be the grey box where the map will be, as the legend is on the map itself', () => {
        const { container } = render(<MapPlaceholder />);

        expect(container.children).toHaveLength(1);
        expect(container.querySelectorAll('div.w-60')).toHaveLength(0);
    });
});
