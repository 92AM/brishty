import React from 'react';
import { render, screen } from '@testing-library/react';
import SevenDayWeather from '../SevenDayWeather';
import { daily, formatLocal } from './fixtures';
import { renderWithUnit } from './renderWithUnit';

// Values for one label, one entry per day card, in display order.
const valuesFor = (label: string) => screen.getAllByText(label).map((element) => element.nextElementSibling);

describe('SevenDayWeather', () => {
    it('should show one card for each day', () => {
        render(<SevenDayWeather item={daily} />);

        expect(screen.getAllByText('Chance of rain')).toHaveLength(daily.length);
        expect(screen.getAllByRole('img')).toHaveLength(daily.length);
    });

    it('should show nothing when there are no days', () => {
        const { container } = render(<SevenDayWeather item={[]} />);

        expect(screen.queryByText('Chance of rain')).not.toBeInTheDocument();
        expect(container.querySelectorAll('img')).toHaveLength(0);
    });

    it('should show the day of the week for each card, in order', () => {
        render(<SevenDayWeather item={daily} />);

        const dayNames = daily.map((day) => formatLocal(day.dateTime, 'dddd'));
        const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

        expect(headings).toEqual(dayNames);
    });

    it('should show the weather icon and description for each day', () => {
        render(<SevenDayWeather item={daily.slice(0, 2)} />);

        const [overcast, lightRain] = screen.getAllByRole('img');

        expect(overcast).toHaveAttribute('alt', 'overcast clouds');
        expect(overcast).toHaveAttribute('src', 'https://openweathermap.org/img/wn/04d@4x.png');
        expect(lightRain).toHaveAttribute('alt', 'light rain');
        expect(lightRain).toHaveAttribute('src', 'https://openweathermap.org/img/wn/10d@4x.png');
    });

    it('should show the forecast details for the first day', () => {
        render(<SevenDayWeather item={daily.slice(0, 1)} />);

        expect(valuesFor('Chance of rain')[0]).toHaveTextContent('12%');
        expect(valuesFor('Humidity')[0]).toHaveTextContent('79%');
        expect(valuesFor('High')[0]).toHaveTextContent('28°C');
        expect(valuesFor('Low')[0]).toHaveTextContent('27°C');
        expect(valuesFor('Wind speed')[0]).toHaveTextContent('ene 7 km/hr');
        expect(valuesFor('UV index')[0]).toHaveTextContent('13.33');
        expect(valuesFor('Pressure')[0]).toHaveTextContent('1010 hPa');
        expect(valuesFor('Cloudiness')[0]).toHaveTextContent('88%');
    });

    it('should show sunrise and sunset as hours and minutes', () => {
        render(<SevenDayWeather item={daily.slice(0, 1)} />);

        expect(valuesFor('Sunrise')[0]).toHaveTextContent(formatLocal(daily[0].sunrise, 'HH:mm'));
        expect(valuesFor('Sunset')[0]).toHaveTextContent(formatLocal(daily[0].sunset, 'HH:mm'));
    });

    it('should show how it feels at each time of the day', () => {
        render(<SevenDayWeather item={daily.slice(0, 1)} />);

        expect(valuesFor('Feels like (morn)')[0]).toHaveTextContent('30°C');
        expect(valuesFor('Feels like (day)')[0]).toHaveTextContent('30°C');
        expect(valuesFor('Feels like (eve)')[0]).toHaveTextContent('31°C');
        expect(valuesFor('Feels like (night)')[0]).toHaveTextContent('31°C');
    });

    it('should keep each day own values apart', () => {
        render(<SevenDayWeather item={daily.slice(0, 2)} />);

        expect(valuesFor('Chance of rain').map((value) => value?.textContent)).toEqual(['12%', '46%']);
        expect(valuesFor('Humidity').map((value) => value?.textContent)).toEqual(['79%', '78%']);
        expect(valuesFor('Wind speed').map((value) => value?.textContent)).toEqual(['ene 7 km/hr', 'ene 4 km/hr']);
    });

    it('should show the day, sunrise and sunset in the time zone of the location', () => {
        // 22:13:20 UTC on Tuesday 14 November 2023, which is already Wednesday in Tokyo
        const tokyoDay = [{ ...daily[0], dateTime: '1700000000', sunrise: '1700000000', sunset: '1700040000' }];

        render(<SevenDayWeather item={tokyoDay} timeZone="Asia/Tokyo" />);

        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Wednesday');
        expect(valuesFor('Sunrise')[0]).toHaveTextContent('07:13');
        expect(valuesFor('Sunset')[0]).toHaveTextContent('18:20');
    });

    describe('in Fahrenheit', () => {
        it('should show the high and low of the day in Fahrenheit', () => {
            renderWithUnit(<SevenDayWeather item={daily.slice(0, 1)} />, 'F');

            expect(valuesFor('High')[0]).toHaveTextContent('82°F');
            expect(valuesFor('Low')[0]).toHaveTextContent('81°F');
        });

        it('should show how it feels at each time of the day in Fahrenheit', () => {
            renderWithUnit(<SevenDayWeather item={daily.slice(0, 1)} />, 'F');

            expect(valuesFor('Feels like (morn)')[0]).toHaveTextContent('86°F');
            expect(valuesFor('Feels like (day)')[0]).toHaveTextContent('86°F');
            expect(valuesFor('Feels like (eve)')[0]).toHaveTextContent('88°F');
            expect(valuesFor('Feels like (night)')[0]).toHaveTextContent('88°F');
        });

        it('should not change the units of anything but the temperature', () => {
            renderWithUnit(<SevenDayWeather item={daily.slice(0, 1)} />, 'F');

            expect(valuesFor('Wind speed')[0]).toHaveTextContent('ene 7 km/hr');
            expect(valuesFor('Pressure')[0]).toHaveTextContent('1010 hPa');
        });
    });
});
