import React from 'react';
import { Daily } from '../interfaces';
import { getFormattedDateTime, windDegreeToText } from '../utility/BrishtyUtility';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';

type DailyWeatherProps = {
    item: Daily[];
    // Time zone of the weather location (e.g. 'Asia/Tokyo'), the viewer's own time zone is used when missing.
    timeZone?: string;
};

const SevenDayWeather = ({ item: daily, timeZone }: DailyWeatherProps) => {
    const { unit } = useTemperatureUnit();
    const dateTimeFormat = 'dddd';

    return (
        <div className="md:flex">
            <div className="flex overflow-x-scroll hide-scroll-bar h-full">
                <div className="flex flex-nowrap py-2">
                    {daily.map((eachDay, index) => (
                        <div key={index} className="inline-block px-3 my-4">
                            <div
                                className="w-96 h-full max-w-xs overflow-hidden rounded-3xl
                    shadow-md bg-surface transition-shadow duration-300 ease-in-out"
                            >
                                <div className="p-4">
                                    <img
                                        className="object-contain object-center w-full h-24 dark:brightness-150"
                                        src={`https://openweathermap.org/img/wn/${eachDay.weather.icon}@4x.png`}
                                        alt={eachDay.weather.description}
                                        loading={'lazy'}
                                    />
                                    <h2 className="text-center text-xl text-ink-strong font-medium title-font mb-4">
                                        {getFormattedDateTime(eachDay.dateTime, dateTimeFormat, timeZone)}
                                    </h2>

                                    <div className="grid gap-4 grid-cols-2">
                                        <div className="divide-y space-y-2">
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">
                                                    Chance of rain
                                                </p>
                                                <p className="text-center">
                                                    <b>
                                                        {Math.round(Number(eachDay.probabilityOfPrecipitation) * 100)}%
                                                    </b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Humidity</p>
                                                <p className="text-center">
                                                    <b>{eachDay.humidity}%</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">High</p>
                                                <p className="text-center">
                                                    <b>{formatTemperature(eachDay.temperature.max, unit)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Low</p>
                                                <p className="text-center">
                                                    <b>{formatTemperature(eachDay.temperature.min, unit)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Wind speed</p>
                                                <p className="text-center">
                                                    <b>
                                                        {`${windDegreeToText(Number(eachDay.windDegree))} ${Math.round(
                                                            Number(eachDay.windSpeed),
                                                        )} km/hr`}
                                                    </b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">UV index</p>
                                                <p className="text-center">
                                                    <b>{eachDay.uvIndex}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Pressure</p>
                                                <p className="text-center">
                                                    <b>{eachDay.pressure} hPa</b>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="divide-y space-y-2">
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Sunrise</p>
                                                <p className="text-center">
                                                    <b>{getFormattedDateTime(eachDay.sunrise, 'HH:mm', timeZone)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Sunset</p>
                                                <p className="text-center">
                                                    <b>{getFormattedDateTime(eachDay.sunset, 'HH:mm', timeZone)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">Cloudiness</p>
                                                <p className="text-center">
                                                    <b>{eachDay.cloudiness}%</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">
                                                    Feels like (morn)
                                                </p>
                                                <p className="text-center">
                                                    <b>{formatTemperature(eachDay.feelsLike.morning, unit)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">
                                                    Feels like (day)
                                                </p>
                                                <p className="text-center">
                                                    <b>{formatTemperature(eachDay.feelsLike.day, unit)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">
                                                    Feels like (eve)
                                                </p>
                                                <p className="text-center">
                                                    <b>{formatTemperature(eachDay.feelsLike.evening, unit)}</b>
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-center leading-relaxed text-base pt-1">
                                                    Feels like (night)
                                                </p>
                                                <p className="text-center">
                                                    <b>{formatTemperature(eachDay.feelsLike.night, unit)}</b>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SevenDayWeather;
