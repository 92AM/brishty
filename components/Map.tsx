import { LayerGroup, LayersControl, MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MainLocationForMap, MapProps, NearbyLocationForMap } from '../interfaces';
import React from 'react';
import { MapOverlay, PRECIPITATION_OVERLAY } from '../utility/MapOverlays';
import MapLegendControl from './MapLegendControl';
import { executeExpandedMapSearch, searchWeatherByGeoLocation } from '../services/SearchService';
import MapControlsExecutor, { MapButton } from './MapControlsExecutor';
import { getExpandMapSvgIcon, getResetPositionSvgIcon } from './SvgFactory';
import { MainLocationMarker, NearbyLocationMarker } from './MapWeatherMarkers';
import { getWindow } from '../services/BrowserService';

const onClickLoadNearbyLocationWeather = (
    locationName: string,
    latitude: string,
    longitude: string,
    countryCode: string,
) => {
    searchWeatherByGeoLocation(locationName, latitude, longitude, countryCode);
};

const mapAttributions = '&copy; <a href="">Brishty</a> | &copy; <a href="http://osm.org/copyright">OpenStreetMap</a>';

interface WeatherLayerProps {
    overlay: MapOverlay;
    checked: boolean;
}

interface MapLayerProps {
    layerDisplayName: string;
    mapLayerUrl: string;
    checked: boolean;
}

// These are defined here, not inside Map. A component defined inside another one is a new component every time that
// one renders, so React throws the old one away: the layers then reset to what the map props say, e.g. whenever the
// window is resized on the map page.
const WeatherLayer = ({ overlay, checked }: WeatherLayerProps) => (
    <LayersControl.Overlay checked={checked} name={overlay.displayName}>
        <TileLayer
            url={overlay.url}
            attribution={overlay.attribution}
            maxNativeZoom={overlay.maxNativeZoom}
            opacity={overlay.opacity}
        />
    </LayersControl.Overlay>
);

// In dark mode the light map tiles are turned dark: invert them (light becomes dark, and blue water turns orange), turn
// the hues half way round (water is blue again), and tone the colours down so that the roads are calm, not glowing.
// It is only on the base map, so the rain keeps its colours.
const DARK_MODE_BASE_MAP_FILTER =
    'dark:invert dark:hue-rotate-180 dark:brightness-95 dark:contrast-[.9] dark:saturate-[.6]';

const MapLayer = ({ layerDisplayName, mapLayerUrl, checked }: MapLayerProps) => (
    <LayersControl.BaseLayer checked={checked} name={layerDisplayName}>
        <TileLayer attribution={mapAttributions} url={mapLayerUrl} className={DARK_MODE_BASE_MAP_FILTER} />
    </LayersControl.BaseLayer>
);

type CombinedMapProps = {
    mainLocationForMap?: MainLocationForMap;
    mapProps: MapProps;
    nearbyLocationsForMap?: NearbyLocationForMap[];
    useFullViewport?: boolean;
    height?: number;
};

const Map = ({
    mainLocationForMap: mainLocationForMap,
    mapProps: mapProps,
    nearbyLocationsForMap: nearbyLocationsForMap,
    useFullViewport: useFullViewport,
    height: height,
}: CombinedMapProps) => {
    const londonLatitude = 0;
    const londonLongitude = 0;

    const latitude: number = Number(mainLocationForMap?.coordinate?.latitude) || londonLatitude;
    const longitude: number = Number(mainLocationForMap?.coordinate?.longitude) || londonLongitude;

    if (latitude === 0 || longitude === 0) {
        return null;
    }

    // Our own buttons, from the top of their group to the bottom.
    const mapButtons: MapButton[] = [];
    if (mapProps.displayDetailedWeatherExpandMapController) {
        mapButtons.push({
            name: 'Expand Map',
            icon: getExpandMapSvgIcon(),
            onClick: () =>
                executeExpandedMapSearch(
                    mainLocationForMap?.locationName,
                    mainLocationForMap?.coordinate?.latitude,
                    mainLocationForMap?.coordinate?.longitude,
                    mainLocationForMap?.temperature,
                    mainLocationForMap?.countryCode,
                    'true',
                ),
        });
    }
    if (mapProps.displayBasicMapExpandController) {
        mapButtons.push({
            name: 'Expand Map',
            icon: getExpandMapSvgIcon(),
            onClick: () => getWindow().location.assign('/map/'),
        });
    }
    if (mapProps.displayPositionResetController) {
        mapButtons.push({
            name: 'Reset Position',
            icon: getResetPositionSvgIcon(),
            onClick: (map) => map.flyTo([latitude, longitude], mapProps.zoomLevel),
        });
    }

    return (
        <MapContainer
            center={[latitude, longitude]}
            zoom={mapProps.zoomLevel}
            scrollWheelZoom={false}
            style={{ height: useFullViewport ? height : mapProps.height, width: mapProps.width }}
            className={mapProps.classNames}
            zoomAnimation={true}
        >
            <MapControlsExecutor buttons={mapButtons} />
            {mapProps.displayMarker && mainLocationForMap && (
                <MainLocationMarker location={mainLocationForMap} position={[latitude, longitude]} />
            )}
            <LayersControl position="topright">
                {nearbyLocationsForMap && nearbyLocationsForMap.length !== 0 && (
                    <LayersControl.Overlay checked={true} name={'Show nearby locations'}>
                        <LayerGroup>
                            {nearbyLocationsForMap.map((each, index) => (
                                <NearbyLocationMarker
                                    key={index}
                                    location={each}
                                    onViewForecast={() =>
                                        onClickLoadNearbyLocationWeather(
                                            each.locationName,
                                            each.coordinate.latitude,
                                            each.coordinate.longitude,
                                            each.countryCode,
                                        )
                                    }
                                />
                            ))}
                        </LayerGroup>
                    </LayersControl.Overlay>
                )}
                <MapLayer
                    layerDisplayName={'OpenStreetMap - Standard Mapnik'}
                    mapLayerUrl={'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
                    checked={mapProps.mapnikChecked}
                />
                <WeatherLayer overlay={PRECIPITATION_OVERLAY} checked={mapProps.precipitationChecked} />
            </LayersControl>
            <MapLegendControl
                overlayName={PRECIPITATION_OVERLAY.displayName}
                initiallyVisible={mapProps.precipitationChecked}
            />
        </MapContainer>
    );
};

export default Map;
