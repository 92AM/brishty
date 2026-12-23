import React from 'react';
import { WeatherDetails } from '../interfaces';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';

type WeatherDetailsProps = {
    item: WeatherDetails;
};

const BasicCurrentWeather = ({ item: weatherDetails }: WeatherDetailsProps) => {
    const { unit } = useTemperatureUnit();

    return (
        <div className="flex-1 pt-20 md:pt-10 pb-8 max-w-md text-gray-800 container mx-auto">
            <h1 className="text-5xl pb-2 truncate text-center mx-auto">{weatherDetails.locationName}</h1>
            <h2 className="text-xl text-center capitalize p-1">{weatherDetails.current.weather.description}</h2>
            <h1 className="text-8xl p-1 text-center">
                {formatTemperature(weatherDetails.current.currentTemp, unit, { showUnit: false })}
            </h1>
            <h2 className="text-xl text-center">High : {formatTemperature(weatherDetails.current.maxTemp, unit)}</h2>
            <h2 className="text-xl text-center">Low : {formatTemperature(weatherDetails.current.minTemp, unit)}</h2>
        </div>
    );
};

export default BasicCurrentWeather;
