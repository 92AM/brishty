import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import MapControlsExecutor, { MapButton } from '../MapControlsExecutor';

/*
 * The control is added to a real leaflet map (leaflet runs fine in jsdom), so the buttons it adds are the real thing.
 * Only react-leaflet's useMap hook is replaced, to hand the component that map without needing a MapContainer.
 */
jest.mock('react-leaflet', () => ({ useMap: jest.fn() }));

describe('MapControlsExecutor', () => {
    const useMapMock = useMap as jest.Mock;
    const icon = '<svg data-testid="icon"></svg>';

    let mapElement: HTMLDivElement;
    let map: L.Map;

    const expand: MapButton = { name: 'Expand Map', icon, onClick: jest.fn() };
    const reset: MapButton = { name: 'Reset Position', icon, onClick: jest.fn() };

    const groups = () => map.getContainer().querySelectorAll('.leaflet-bottom.leaflet-right .leaflet-bar');
    const buttons = () => Array.from(map.getContainer().querySelectorAll('.leaflet-bottom.leaflet-right button'));

    beforeEach(() => {
        mapElement = document.body.appendChild(document.createElement('div'));
        map = L.map(mapElement);
        useMapMock.mockReturnValue(map);
    });

    afterEach(() => {
        map.remove();
        mapElement.remove();
        jest.clearAllMocks();
    });

    it('should render nothing in the page itself', () => {
        const { container } = render(<MapControlsExecutor buttons={[expand]} />);

        expect(container).toBeEmptyDOMElement();
    });

    it('should add the buttons to the bottom right corner as one group, in the order given', () => {
        render(<MapControlsExecutor buttons={[expand, reset]} />);

        expect(groups()).toHaveLength(1);
        expect(groups()[0]).toHaveClass('leaflet-control');
        expect(buttons().map((button) => button.getAttribute('aria-label'))).toEqual(['Expand Map', 'Reset Position']);
    });

    it('should show a picture, and say what the button does to screen readers and on hover', () => {
        render(<MapControlsExecutor buttons={[expand]} />);

        const [button] = buttons();
        expect(button.querySelector('svg')).toBeInTheDocument();
        expect(button.textContent).toEqual('');
        expect(button).toHaveAttribute('aria-label', 'Expand Map');
        expect(button).toHaveAttribute('title', 'Expand Map');
        expect(button).toHaveAttribute('type', 'button');
    });

    it('should run only the action of the button that is clicked, with the map', () => {
        render(<MapControlsExecutor buttons={[expand, reset]} />);
        expect(reset.onClick).not.toHaveBeenCalled();

        fireEvent.click(buttons()[1]);

        expect(reset.onClick).toHaveBeenCalledWith(map);
        expect(expand.onClick).not.toHaveBeenCalled();
    });

    it('should not let a click on a button reach the map under it', () => {
        const mapClicked = jest.fn();
        map.setView([0, 0], 1);
        map.on('click', mapClicked);
        render(<MapControlsExecutor buttons={[expand]} />);

        fireEvent.click(buttons()[0]);

        expect(mapClicked).not.toHaveBeenCalled();
    });

    it('should add nothing when there are no buttons', () => {
        render(<MapControlsExecutor buttons={[]} />);

        expect(groups()).toHaveLength(0);
    });

    it('should remove the buttons from the map when it is removed', () => {
        const { unmount } = render(<MapControlsExecutor buttons={[expand]} />);
        expect(groups()).toHaveLength(1);

        unmount();

        expect(groups()).toHaveLength(0);
    });
});
