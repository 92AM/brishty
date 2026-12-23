import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import MapControlsExecutor from '../MapControlsExecutor';

/*
 * The control is added to a real leaflet map (leaflet runs fine in jsdom), so the button it adds is the real thing.
 * Only react-leaflet's useMap hook is replaced, to hand the component that map without needing a MapContainer.
 */
jest.mock('react-leaflet', () => ({ useMap: jest.fn() }));

describe('MapControlsExecutor', () => {
    const useMapMock = useMap as jest.Mock;
    const controlClassName = 'bg-gray-800 text-gray-100 test-control';

    let mapElement: HTMLDivElement;
    let map: L.Map;
    let flyToSpy: jest.SpyInstance;

    const controlButton = (corner = '.leaflet-bottom.leaflet-right') =>
        map.getContainer().querySelector(`${corner} button`) as HTMLButtonElement | null;

    beforeEach(() => {
        mapElement = document.body.appendChild(document.createElement('div'));
        map = L.map(mapElement);
        flyToSpy = jest.spyOn(map, 'flyTo').mockImplementation(() => map);
        useMapMock.mockReturnValue(map);
    });

    afterEach(() => {
        map.remove();
        mapElement.remove();
        jest.clearAllMocks();
    });

    it('should render nothing in the page itself', () => {
        const { container } = render(
            <MapControlsExecutor
                controlName={'Expand Map'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
            />,
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('should add a button with the control name to the map', () => {
        render(
            <MapControlsExecutor
                controlName={'Expand Map'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
            />,
        );

        const button = controlButton();
        expect(button).toBeInTheDocument();
        expect(button?.textContent).toEqual('Expand Map');
        expect(button).toHaveClass('bg-gray-800', 'text-gray-100', 'test-control');
        expect(button).toHaveStyle({ cursor: 'pointer' });
    });

    it('should put the button in the corner it is asked to', () => {
        render(
            <MapControlsExecutor
                controlName={'Reset Position'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'topleft' }}
            />,
        );

        expect(controlButton('.leaflet-top.leaflet-left')?.textContent).toEqual('Reset Position');
        expect(controlButton('.leaflet-bottom.leaflet-right')).toBeNull();
    });

    it('should run the expand action when the button is clicked', () => {
        const executeMapExpandAction = jest.fn();
        render(
            <MapControlsExecutor
                controlName={'Expand Map'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
                executeMapExpandAction={executeMapExpandAction}
            />,
        );

        fireEvent.click(controlButton() as HTMLButtonElement);

        expect(executeMapExpandAction).toHaveBeenCalledTimes(1);
        expect(flyToSpy).not.toHaveBeenCalled();
    });

    it('should not run the expand action until the button is clicked', () => {
        const executeMapExpandAction = jest.fn();
        render(
            <MapControlsExecutor
                controlName={'Expand Map'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
                executeMapExpandAction={executeMapExpandAction}
            />,
        );

        expect(executeMapExpandAction).not.toHaveBeenCalled();
    });

    it('should fly the map back to the reset position and zoom level when the button is clicked', () => {
        render(
            <MapControlsExecutor
                controlName={'Reset Position'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
                mapPositionReset={{ resetMapPosition: [51.5085, -0.1257], resetZoomLevel: 12 }}
            />,
        );

        fireEvent.click(controlButton() as HTMLButtonElement);

        expect(flyToSpy).toHaveBeenCalledTimes(1);
        expect(flyToSpy).toHaveBeenCalledWith([51.5085, -0.1257], 12);
    });

    it('should do both when it has an expand action and a reset position', () => {
        const executeMapExpandAction = jest.fn();
        render(
            <MapControlsExecutor
                controlName={'Both'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
                executeMapExpandAction={executeMapExpandAction}
                mapPositionReset={{ resetMapPosition: [1, 2], resetZoomLevel: 3 }}
            />,
        );

        fireEvent.click(controlButton() as HTMLButtonElement);

        expect(executeMapExpandAction).toHaveBeenCalledTimes(1);
        expect(flyToSpy).toHaveBeenCalledWith([1, 2], 3);
    });

    it('should do nothing when the button is clicked and there is nothing to run', () => {
        render(
            <MapControlsExecutor
                controlName={'Nothing'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
            />,
        );

        expect(() => fireEvent.click(controlButton() as HTMLButtonElement)).not.toThrow();
        expect(flyToSpy).not.toHaveBeenCalled();
    });

    it('should remove the button from the map when it is removed', () => {
        const { unmount } = render(
            <MapControlsExecutor
                controlName={'Expand Map'}
                controlClassName={controlClassName}
                renderPosition={{ position: 'bottomright' }}
            />,
        );
        expect(controlButton()).not.toBeNull();

        unmount();

        expect(controlButton()).toBeNull();
    });

    it('should add one button for each control', () => {
        render(
            <>
                <MapControlsExecutor
                    controlName={'Reset Position'}
                    controlClassName={controlClassName}
                    renderPosition={{ position: 'bottomright' }}
                />
                <MapControlsExecutor
                    controlName={'Expand Map'}
                    controlClassName={controlClassName}
                    renderPosition={{ position: 'bottomright' }}
                />
            </>,
        );

        const buttons = Array.from(map.getContainer().querySelectorAll('.leaflet-bottom.leaflet-right button'));
        expect(buttons.map((button) => button.textContent).sort()).toEqual(['Expand Map', 'Reset Position']);
    });
});
