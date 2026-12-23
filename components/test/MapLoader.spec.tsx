import React from 'react';
import { render, screen } from '@testing-library/react';
import { MapLoader } from '../MapLoader';
import { mainLocationForMap, mapProps, nearbyLocationsForMap } from './fixtures';

/*
 * The real map needs a browser (leaflet), so it is replaced by a stand-in that records the props it is given.
 * next/dynamic is not mocked: the loader really lazy loads the stand-in, like it does with the real map.
 */
const mockMapProps = jest.fn();

jest.mock('../Map', () => ({
    __esModule: true,
    default: (props: any) => {
        mockMapProps(props);
        return <div data-testid="map" />;
    },
}));
jest.mock('../MapPlaceholder', () => ({
    __esModule: true,
    default: ({ useFullViewport }: any) => (
        <div data-testid="map-placeholder" data-use-full-viewport={String(useFullViewport)} />
    ),
}));

describe('MapLoader', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should show the placeholder while the map is loading', async () => {
        render(<MapLoader mapProps={mapProps} />);

        expect(screen.getByTestId('map-placeholder')).toBeInTheDocument();
        expect(screen.queryByTestId('map')).not.toBeInTheDocument();

        // let the lazy load finish before the test ends
        await screen.findByTestId('map');
    });

    it('should not ask for the full viewport placeholder by default', async () => {
        render(<MapLoader mapProps={mapProps} />);

        expect(screen.getByTestId('map-placeholder')).toHaveAttribute('data-use-full-viewport', 'undefined');
        await screen.findByTestId('map');
    });

    it('should show the placeholder for the full viewport while the map is loading when the map uses it', async () => {
        render(<MapLoader mapProps={mapProps} useFullViewport={true} />);

        expect(screen.getByTestId('map-placeholder')).toHaveAttribute('data-use-full-viewport', 'true');
        await screen.findByTestId('map');
    });

    it('should replace the placeholder with the map once it has loaded', async () => {
        render(<MapLoader mapProps={mapProps} />);

        expect(await screen.findByTestId('map')).toBeInTheDocument();
        expect(screen.queryByTestId('map-placeholder')).not.toBeInTheDocument();
    });

    it('should give the map everything it needs to draw the locations', async () => {
        render(
            <MapLoader
                mainLocationForMap={mainLocationForMap}
                mapProps={mapProps}
                nearbyLocationsForMap={nearbyLocationsForMap}
                useFullViewport={true}
                height={600}
            />,
        );

        await screen.findByTestId('map');

        expect(mockMapProps).toHaveBeenLastCalledWith({
            mainLocationForMap,
            mapProps,
            nearbyLocationsForMap,
            useFullViewport: true,
            height: 600,
        });
    });

    it('should leave the optional map settings out when they are not given', async () => {
        render(<MapLoader mapProps={mapProps} />);

        await screen.findByTestId('map');

        expect(mockMapProps).toHaveBeenLastCalledWith({
            mainLocationForMap: undefined,
            mapProps,
            nearbyLocationsForMap: undefined,
            useFullViewport: undefined,
            height: undefined,
        });
    });

    it('should pass new props on to the map without loading it again', async () => {
        const { rerender } = render(<MapLoader mapProps={mapProps} mainLocationForMap={mainLocationForMap} />);
        await screen.findByTestId('map');

        const parisForMap = { ...mainLocationForMap, locationName: 'Paris' };
        rerender(<MapLoader mapProps={mapProps} mainLocationForMap={parisForMap} />);

        expect(screen.getByTestId('map')).toBeInTheDocument();
        expect(screen.queryByTestId('map-placeholder')).not.toBeInTheDocument();
        expect(mockMapProps).toHaveBeenLastCalledWith(expect.objectContaining({ mainLocationForMap: parisForMap }));
    });
});
