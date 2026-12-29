import { LayerGroup, LayersControl, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Celsius, MainLocationForMap, MapProps, NearbyLocationForMap } from '../interfaces';
import React from 'react';
import { MAIN_LOCATION_MAP_ICON_SIZE, NEARBY_LOCATION_MAP_ICON_SIZE } from '../utility/constants';
import { MapOverlay, PRECIPITATION_OVERLAY } from '../utility/MapOverlays';
import MapLegendControl from './MapLegendControl';
import { executeExpandedMapSearch, searchWeatherByGeoLocation } from '../services/SearchService';
import MapControlsExecutor from './MapControlsExecutor';
import { getMainLocationPinSvgIcon, getNearbyLocationPinSvgIcon } from './SvgFactory';
import { getWindow } from '../services/BrowserService';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';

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

// The one place on the map that shows a temperature. It reads the unit itself, so only this text is drawn again when
// the visitor switches units and the map, its layers and the tiles it loaded are left alone.
const MainLocationPopupText = ({
    locationName,
    temperature,
}: {
    locationName: string;
    temperature: Celsius | undefined;
}) => {
    const { unit } = useTemperatureUnit();

    return (
        <>
            <span className={'p-1 text-ink text-lg'}>{locationName}</span> <br />
            <span className={'p-1 text-ink text-sm'}>
                Temperature : {formatTemperature(temperature, unit, { showUnit: false })}
            </span>{' '}
            <br />
        </>
    );
};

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

    return (
        <MapContainer
            center={[latitude, longitude]}
            zoom={mapProps.zoomLevel}
            scrollWheelZoom={false}
            style={{ height: useFullViewport ? height : mapProps.height, width: mapProps.width }}
            className={mapProps.classNames}
            zoomAnimation={true}
        >
            {mapProps.displayPositionResetController && (
                <MapControlsExecutor
                    controlName={'Reset Position'}
                    controlClassName={
                        'bg-navy text-gray-100 rounded-xl p-2 text-base dark:shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_0_14px_2px_rgba(255,255,255,0.5)]'
                    }
                    renderPosition={{ position: 'bottomright' }}
                    mapPositionReset={{
                        resetMapPosition: [latitude, longitude],
                        resetZoomLevel: mapProps.zoomLevel,
                    }}
                />
            )}
            {mapProps.displayDetailedWeatherExpandMapController && (
                <MapControlsExecutor
                    controlName={'Expand Map'}
                    controlClassName="bg-navy text-gray-100 rounded-xl p-2 text-base dark:shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_0_14px_2px_rgba(255,255,255,0.5)]"
                    renderPosition={{ position: 'bottomright' }}
                    executeMapExpandAction={() =>
                        executeExpandedMapSearch(
                            mainLocationForMap?.locationName,
                            mainLocationForMap?.coordinate?.latitude,
                            mainLocationForMap?.coordinate?.longitude,
                            mainLocationForMap?.temperature,
                            mainLocationForMap?.countryCode,
                            'true',
                        )
                    }
                />
            )}
            {mapProps.displayBasicMapExpandController && (
                <MapControlsExecutor
                    controlName={'Expand Map'}
                    controlClassName={
                        'bg-navy text-gray-100 rounded-xl p-2 text-base dark:shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_0_14px_2px_rgba(255,255,255,0.5)]'
                    }
                    renderPosition={{ position: 'bottomright' }}
                    executeMapExpandAction={() => getWindow().location.assign('/map/')}
                />
            )}
            {mapProps.displayMarker && (
                <Marker
                    position={[latitude, longitude]}
                    icon={L.divIcon({
                        iconSize: [MAIN_LOCATION_MAP_ICON_SIZE, MAIN_LOCATION_MAP_ICON_SIZE],
                        iconAnchor: [MAIN_LOCATION_MAP_ICON_SIZE / 2, MAIN_LOCATION_MAP_ICON_SIZE + 9],
                        className: '',
                        html: getMainLocationPinSvgIcon(),
                    })}
                >
                    {mainLocationForMap?.locationName && Number.isFinite(mainLocationForMap?.temperature) && (
                        <Popup>
                            <MainLocationPopupText
                                locationName={mainLocationForMap.locationName}
                                temperature={mainLocationForMap.temperature}
                            />
                        </Popup>
                    )}
                </Marker>
            )}
            <LayersControl position="topright">
                {nearbyLocationsForMap && nearbyLocationsForMap.length !== 0 && (
                    <LayersControl.Overlay checked={true} name={'Show nearby locations'}>
                        <LayerGroup>
                            {nearbyLocationsForMap.map((each, index) => (
                                <Marker
                                    key={index}
                                    position={[Number(each.coordinate.latitude), Number(each.coordinate.longitude)]}
                                    icon={L.divIcon({
                                        iconSize: [NEARBY_LOCATION_MAP_ICON_SIZE, NEARBY_LOCATION_MAP_ICON_SIZE],
                                        iconAnchor: [
                                            NEARBY_LOCATION_MAP_ICON_SIZE / 2,
                                            NEARBY_LOCATION_MAP_ICON_SIZE + 9,
                                        ],
                                        className: '',
                                        html: getNearbyLocationPinSvgIcon(),
                                    })}
                                >
                                    {each.locationName && each.distance && each.countryCode && each.coordinate && (
                                        <Popup>
                                            <span className={'p-1 text-ink text-lg'}>{each.locationName}</span> <br />
                                            <span className={'p-1 text-ink text-sm'}>
                                                {each.distance} miles away
                                            </span>{' '}
                                            <br />
                                            <button
                                                className={
                                                    'p-1 text-gray-100 bg-navy mt-3 text-base rounded-xl border border-navy dark:shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_0_14px_2px_rgba(255,255,255,0.5)]'
                                                }
                                                onClick={() =>
                                                    onClickLoadNearbyLocationWeather(
                                                        each.locationName,
                                                        each.coordinate.latitude,
                                                        each.coordinate.longitude,
                                                        each.countryCode,
                                                    )
                                                }
                                            >
                                                <span className={'p-2'}>{'View Weather >'}</span>
                                            </button>
                                        </Popup>
                                    )}
                                </Marker>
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
