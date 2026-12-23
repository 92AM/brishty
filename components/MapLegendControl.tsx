import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import { useMap, useMapEvents } from 'react-leaflet';
import MapLegend from './MapLegend';

type Props = {
    /** The name the layer has in the layers control. The legend is shown while that layer is on the map. */
    overlayName: string;
    /** Whether the layer is on the map when it first appears. */
    initiallyVisible: boolean;
};

// Leaflet's own gap between a control and the edge of the map
const GAP_BETWEEN_CONTROLS = 10;

/**
 * Puts the legend inside the map, in its bottom left corner, as a Leaflet control (like the zoom buttons), so that it
 * stays on the map when the map is resized and takes no room under it. It is only there while its layer is on.
 */
const MapLegendControl = ({ overlayName, initiallyVisible }: Props) => {
    const map = useMap();
    const [visible, setVisible] = useState(initiallyVisible);
    const [container, setContainer] = useState<HTMLElement | null>(null);

    useMapEvents({
        overlayadd: (event) => event.name === overlayName && setVisible(true),
        overlayremove: (event) => event.name === overlayName && setVisible(false),
    });

    useEffect(() => {
        const element = L.DomUtil.create('div', 'leaflet-control');
        // so that using the legend (for instance a tap on a phone) does not also drag or zoom the map
        L.DomEvent.disableClickPropagation(element);
        L.DomEvent.disableScrollPropagation(element);

        // The attribution is in the bottom right corner and the legend in the bottom left one, so Leaflet does not stack
        // them. On a narrow map the attribution wraps and runs under the legend, so lift the legend above it.
        const keepAboveAttribution = () => {
            const attribution = map.getContainer().querySelector<HTMLElement>('.leaflet-control-attribution');
            element.style.marginBottom = `${(attribution?.offsetHeight ?? 0) + GAP_BETWEEN_CONTROLS}px`;
        };
        // the attribution gets longer or shorter when a layer comes or goes, and wraps differently when the map is resized
        const events = 'resize layeradd layerremove';

        const LegendControl = L.Control.extend({ onAdd: () => element });
        const control = new LegendControl({ position: 'bottomleft' });
        control.addTo(map);
        keepAboveAttribution();
        map.on(events, keepAboveAttribution);
        setContainer(element);

        return () => {
            map.off(events, keepAboveAttribution);
            control.remove();
            setContainer(null);
        };
    }, [map]);

    return container && visible ? createPortal(<MapLegend />, container) : null;
};

export default MapLegendControl;
