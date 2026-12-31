import React from 'react';
import { useMap } from 'react-leaflet';
import L, { Map as LeafletMap } from 'leaflet';

export interface MapButton {
    /** What the button does: read out by screen readers, and shown when the pointer is over it */
    name: string;
    /** The picture on the button, as svg markup */
    icon: string;
    onClick: (map: LeafletMap) => void;
}

interface MapControlsExecutorProps {
    buttons: MapButton[];
    map?: LeafletMap;
}

/**
 * Our own buttons on the map, as one group in its bottom right corner. The group is a .leaflet-bar, as Leaflet's zoom
 * buttons are, so styles/customStyles.css gives them all the same look.
 */
class MapControlsExecutor extends React.Component<MapControlsExecutorProps> {
    control?: L.Control;

    componentDidMount() {
        const { map, buttons } = this.props;
        if (!map || buttons.length === 0) return;

        const MapControl = L.Control.extend({
            onAdd: () => {
                const group = L.DomUtil.create('div', 'leaflet-bar');
                // so that using a button does not also click or zoom the map under it
                L.DomEvent.disableClickPropagation(group);
                buttons.forEach(({ name, icon, onClick }) => {
                    const button = L.DomUtil.create('button', '', group);
                    button.type = 'button';
                    button.title = name;
                    button.setAttribute('aria-label', name);
                    button.innerHTML = icon;
                    button.addEventListener('click', () => onClick(map));
                });
                return group;
            },
        });
        this.control = new MapControl({ position: 'bottomright' });
        this.control.addTo(map);
    }

    componentWillUnmount() {
        this.control?.remove();
    }

    render() {
        return null;
    }
}

const withMap = (Component: any) => (props: Omit<MapControlsExecutorProps, 'map'>) => {
    const map = useMap();
    return <Component {...props} map={map} />;
};

export default withMap(MapControlsExecutor);
