import React, { useState } from 'react';
import { Hour } from '../interfaces';
import { CloseSvg } from './SvgFactory';
import { fireGoogleAnalyticsEvent, getFormattedDateTime } from '../utility/BrishtyUtility';
import { GA_EVENT_INTERACTION_DISPLAY_HOURLY_WEATHER_MODAL_ID } from '../utility/constants';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { formatTemperature } from '../utility/TemperatureUtility';

type HourlyWeatherProps = {
    item: Hour[];
    // Time zone of the weather location (e.g. 'Asia/Tokyo'), the viewer's own time zone is used when missing.
    timeZone?: string;
};

const HourlyWeather = ({ item: hourly, timeZone }: HourlyWeatherProps) => {
    const { unit } = useTemperatureUnit();
    const [showModal, setShowModal] = useState(false);
    const [hourToRenderOnModal, setHourToRenderOnModal] = useState<Hour | undefined>(undefined);
    const [displayableTime, setDisplayableTime] = useState<string | undefined>(undefined);

    const onClickDisplayModal: (hour: Hour, time: string) => void = (hour: Hour, time: string) => {
        setShowModal(true);
        setHourToRenderOnModal(hour);
        setDisplayableTime(time);
        fireGoogleAnalyticsEvent({
            action: 'display-hourly-weather-modal',
            category: 'interaction',
            label: `User clicked on hourly weather carousel to display the weather in modal.`,
            value: GA_EVENT_INTERACTION_DISPLAY_HOURLY_WEATHER_MODAL_ID,
        });
    };

    const slideComponents: React.JSX.Element[] = [];

    hourly.forEach((hour, index) => {
        const time = index === 0 ? 'Now' : getFormattedDateTime(String(hour.dateTime), 'HH', timeZone) + ':00';

        if (index <= 11) {
            slideComponents.push(
                <button
                    key={time + '_' + index}
                    className="inline-block px-3"
                    onClick={() => onClickDisplayModal(hour, time)}
                >
                    <div
                        className="w-32 h-44 md:w-44 md:h-64 max-w-xs
                    overflow-hidden rounded-3xl shadow-md bg-surface
                    hover:shadow-xl transition-shadow
                    duration-300 ease-in-out"
                    >
                        <h1 className="text-xl md:text-2xl pt-5 md:pt-10 text-center">{time}</h1>
                        <img
                            className="object-contain object-center w-full h-20 md:h-28 dark:brightness-150"
                            src={` https://openweathermap.org/img/wn/${hour.weather.icon}@4x.png`}
                            alt={hour.weather.description}
                            loading={'lazy'}
                        />
                        <h1 className="text-xl md:text-2xl pb-8 md:pb-10 text-center">
                            {formatTemperature(hour.temperature, unit)}
                        </h1>
                    </div>
                </button>,
            );
        }
    });

    const HourlyWeatherModal = () => {
        return showModal ? (
            <>
                <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
                    <div className="relative w-auto my-6 mx-auto max-w-3xl">
                        <div className="border-0 rounded-lg shadow-lg relative flex flex-col w-full bg-page dark:bg-surface">
                            <div className="flex items-start justify-between p-7 border-b border-solid border-line rounded-t">
                                <span className="text-xl font-semibold pr-4">
                                    {displayableTime === 'Now'
                                        ? 'Weather ' + displayableTime.toLowerCase()
                                        : 'Weather at ' + displayableTime}
                                </span>
                                <button onClick={() => setShowModal(false)}>
                                    <CloseSvg
                                        viewBox={'0 0 24 24'}
                                        className={'fill-current pointer-events-none text-ink-strong w-5 h-5 inline'}
                                    />
                                </button>
                            </div>
                            <div className="relative p-6 flex-auto">
                                <p className="my-4 text-ink-strong text-lg leading-relaxed">
                                    Expect{' '}
                                    <span className="font-semibold">{hourToRenderOnModal?.weather.description}</span>{' '}
                                    {displayableTime === 'Now'
                                        ? 'right ' + displayableTime.toLowerCase()
                                        : ' at ' + displayableTime}
                                    ; with{' '}
                                    <span className="font-semibold">{`${Math.round(
                                        Number(hourToRenderOnModal?.probabilityOfPrecipitation) * 100,
                                    )}%`}</span>{' '}
                                    chance of rain.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="opacity-50 fixed inset-0 z-40 bg-gray-900" />
            </>
        ) : null;
    };

    return (
        <div
            className="flex overflow-x-scroll pt-10 pb-10 hide-scroll-bar mb-2
            md:ml-5 md:mb-0 md:max-w-lg lg:max-w-xl xl:max-w-3xl 2xl:max-w-5xl"
        >
            <div className="flex flex-nowrap py-4">{slideComponents}</div>
            <HourlyWeatherModal />
        </div>
    );
};

export default HourlyWeather;
