import React, { useEffect, useMemo, useState } from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Coordinate, MainLocationForMap, NearbyLocationForMap, PlaceWeather } from '../interfaces';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';
import { getCurrentWeatherAt } from '../services/CurrentWeatherService';
import { MAIN_LOCATION_MARKER_SIZE, NEARBY_LOCATION_MARKER_SIZE } from '../utility/constants';
import { getMainLocationMarkerHtml, getNearbyLocationMarkerHtml } from './MapMarkerHtml';
import WeatherPopupCard from './WeatherPopupCard';

// These are defined here, not inside Map. A component defined inside another one is a new component every time that
// one renders, so React would throw the old one away, and with it an open pop-up.

/** Asks for the weather at a place, once it is wanted. */
const useCurrentWeatherAt = ({ latitude, longitude }: Coordinate, wanted: boolean) => {
    const [result, setResult] = useState<{ weather?: PlaceWeather; failed?: boolean }>({});

    useEffect(() => {
        if (!wanted) return;
        let stillShown = true;
        getCurrentWeatherAt(latitude, longitude)
            .then((weather) => stillShown && setResult({ weather }))
            .catch((error) => {
                console.warn('Could not load the weather for a place on the map', error);
                if (stillShown) setResult({ failed: true });
            });
        return () => {
            stillShown = false;
        };
    }, [wanted, latitude, longitude]);

    return { weather: result.weather, loading: wanted && !result.weather && !result.failed };
};

export const MainLocationMarker = ({
    location,
    position,
}: {
    location: MainLocationForMap;
    position: [number, number];
}) => {
    // Read here, not in Map, so that switching units redraws only this and leaves the map and its tiles alone.
    const { unit } = useTemperatureUnit();
    // The weather details page hands over all of the weather, the expanded map only the temperature in its address.
    const fetched = useCurrentWeatherAt(location.coordinate, !location.weather);
    const temperature = location.temperature ?? fetched.weather?.temperature;
    const weather = location.weather ?? fetched.weather?.weather;

    const hasTemperature = Number.isFinite(temperature);
    const html = hasTemperature
        ? getMainLocationMarkerHtml(formatTemperature(temperature, unit, { showUnit: false }), weather?.icon)
        : getNearbyLocationMarkerHtml();

    const icon = useMemo(() => {
        const [width, height] = MAIN_LOCATION_MARKER_SIZE;
        return L.divIcon({
            iconSize: [width, height],
            // the tip of the label is at the bottom of the box, the dot that stands in for it is in the middle
            iconAnchor: [width / 2, hasTemperature ? height : height / 2],
            popupAnchor: [0, hasTemperature ? -height : -height / 4],
            // The box is wider than the label, and would cover the nearby dots beside it. So only what can be seen takes
            // taps (see MapMarkerHtml). "!" because Leaflet turns pointer events on for its markers.
            className: hasTemperature ? '!pointer-events-none' : '',
            html,
        });
    }, [html, hasTemperature]);

    return (
        <Marker position={position} icon={icon} title={location.locationName} zIndexOffset={1000}>
            {location.locationName && (
                <Popup>
                    <WeatherPopupCard
                        name={location.locationName}
                        temperature={temperature}
                        feelsLike={location.feelsLike ?? fetched.weather?.feelsLike}
                        maxTemp={location.maxTemp ?? fetched.weather?.maxTemp}
                        minTemp={location.minTemp ?? fetched.weather?.minTemp}
                        weather={weather}
                        loading={fetched.loading}
                        showRange
                    />
                </Popup>
            )}
        </Marker>
    );
};

export const NearbyLocationMarker = ({
    location,
    onViewForecast,
}: {
    location: NearbyLocationForMap;
    onViewForecast: () => void;
}) => {
    // fetched only for the places the visitor opens, not for all of them
    const [opened, setOpened] = useState(false);
    const { weather, loading } = useCurrentWeatherAt(location.coordinate, opened);

    const icon = useMemo(() => {
        const size = NEARBY_LOCATION_MARKER_SIZE;
        return L.divIcon({
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
            popupAnchor: [0, -size / 4],
            className: '',
            html: getNearbyLocationMarkerHtml(),
        });
    }, []);

    const { locationName, distance, countryCode, coordinate } = location;

    return (
        <Marker
            position={[Number(coordinate.latitude), Number(coordinate.longitude)]}
            icon={icon}
            title={locationName}
            eventHandlers={{ popupopen: () => setOpened(true) }}
        >
            {locationName && distance && countryCode && coordinate && (
                <Popup>
                    <WeatherPopupCard
                        name={locationName}
                        detail={`${distance} miles away`}
                        {...weather}
                        loading={loading}
                        onViewForecast={onViewForecast}
                    />
                </Popup>
            )}
        </Marker>
    );
};
