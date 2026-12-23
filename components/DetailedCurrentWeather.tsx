import React from 'react';
import WeatherDescriptionItem from './WeatherDescriptionItem';
import { WeatherDetails } from '../interfaces';
import { getFormattedDateTime, windDegreeToText } from '../utility/BrishtyUtility';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';

type DetailedCurrentWeatherProps = {
    item: WeatherDetails;
};

const DetailedCurrentWeather = ({ item: weatherDetails }: DetailedCurrentWeatherProps) => {
    const { unit } = useTemperatureUnit();

    return (
        <div className="bg-gray-800 text-white text-2l text-center p-8">
            <div
                className="max-w-xl mx-auto px-4 sm:px-6 lg:max-w-screen-xl lg:px-8
                divide-y divide-gray-500 lg:divide-y-0"
            >
                <div className="lg:grid lg:grid-cols-5 lg:gap-9 divide-y divide-gray-500 lg:divide-y-0">
                    <WeatherDescriptionItem
                        description={'SUNRISE'}
                        value={getFormattedDateTime(weatherDetails.current.sunrise, 'HH:mm', weatherDetails.timezone)}
                    />
                    <WeatherDescriptionItem
                        description={'SUNSET'}
                        value={getFormattedDateTime(weatherDetails.current.sunset, 'HH:mm', weatherDetails.timezone)}
                    />
                    <WeatherDescriptionItem
                        description={'CHANCE OF RAIN'}
                        value={`${Math.round(Number(weatherDetails.hourly[0].probabilityOfPrecipitation) * 100)}%`}
                    />
                    <WeatherDescriptionItem description={'HUMIDITY'} value={`${weatherDetails.current.humidity}%`} />
                    <WeatherDescriptionItem
                        description={'WIND'}
                        value={`${windDegreeToText(Number(weatherDetails.current.windDegree))} ${Math.round(
                            Number(weatherDetails.current.windSpeed),
                        )} km/hr`}
                    />
                </div>

                <div className="lg:grid lg:grid-cols-5 lg:gap-9 divide-y divide-gray-500 lg:divide-y-0">
                    <WeatherDescriptionItem
                        description={'FEELS LIKE'}
                        value={formatTemperature(weatherDetails.current.feelsLike, unit)}
                    />
                    <WeatherDescriptionItem
                        description={'CLOUDINESS'}
                        value={`${weatherDetails.current.cloudiness}%`}
                    />
                    <WeatherDescriptionItem description={'PRESSURE'} value={`${weatherDetails.current.pressure} hPa`} />
                    <WeatherDescriptionItem
                        description={'VISIBILITY'}
                        value={`${Math.round(Number(weatherDetails.current.visibility) / 1000)} km`}
                    />
                    <WeatherDescriptionItem description={'UV INDEX'} value={weatherDetails.current.uvIndex} />
                </div>
            </div>
        </div>
    );
};

export default DetailedCurrentWeather;
