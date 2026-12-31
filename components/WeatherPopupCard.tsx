import React from 'react';
import { Celsius, Weather } from '../interfaces';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';

type Props = {
    name: string;
    /** A line under the name, e.g. how far away the place is */
    detail?: string;
    temperature?: Celsius;
    feelsLike?: Celsius;
    maxTemp?: Celsius;
    minTemp?: Celsius;
    weather?: Weather;
    /** The weather is still being fetched: its place is kept, so that the card does not jump */
    loading?: boolean;
    /** Whether to add what it feels like, and the high and low of the day */
    showRange?: boolean;
    onViewForecast?: () => void;
};

const isTemperature = (value: Celsius | undefined): value is number => Number.isFinite(value);

/** What the pop-up of a marker on the map shows. Weather that could not be loaded is simply left out. */
const WeatherPopupCard = ({
    name,
    detail,
    temperature,
    feelsLike,
    maxTemp,
    minTemp,
    weather,
    loading,
    showRange,
    onViewForecast,
}: Props) => {
    const { unit } = useTemperatureUnit();
    const degrees = (value: number) => formatTemperature(value, unit, { showUnit: false });

    return (
        <div className="w-52">
            <div className="pr-4 text-base font-medium">{name}</div>
            {detail && <div className="text-xs text-gray-300">{detail}</div>}
            {isTemperature(temperature) ? (
                <div className="flex h-12 items-center gap-2">
                    {weather && (
                        <img
                            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                            alt=""
                            className="-ml-2 h-12 w-12 brightness-150 dark:brightness-150"
                        />
                    )}
                    <span className="text-3xl font-medium">{formatTemperature(temperature, unit)}</span>
                    {weather && (
                        <span className="inline-block text-sm leading-tight first-letter:uppercase">
                            {weather.description}
                        </span>
                    )}
                </div>
            ) : (
                loading && (
                    <div className="flex h-12 animate-pulse items-center text-xs text-gray-300">Loading weather…</div>
                )
            )}
            {showRange && isTemperature(feelsLike) && isTemperature(maxTemp) && isTemperature(minTemp) && (
                <div className="text-xs text-gray-300">
                    {`Feels like ${degrees(feelsLike)} · High ${degrees(maxTemp)} · Low ${degrees(minTemp)}`}
                </div>
            )}
            {onViewForecast && (
                <button
                    type="button"
                    onClick={onViewForecast}
                    className="mt-2 w-full rounded-lg border border-white/40 py-1.5 text-sm hover:bg-white/10"
                >
                    View forecast →
                </button>
            )}
        </div>
    );
};

export default WeatherPopupCard;
