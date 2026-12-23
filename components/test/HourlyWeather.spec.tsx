import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import HourlyWeather from '../HourlyWeather';
import { fireGoogleAnalyticsEvent } from '../../utility/BrishtyUtility';
import { GA_EVENT_INTERACTION_DISPLAY_HOURLY_WEATHER_MODAL_ID } from '../../utility/constants';
import { formatLocal, hourly } from './fixtures';
import { Hour } from '../../interfaces';
import { renderWithUnit } from './renderWithUnit';

// Only the Google Analytics call is replaced, the time formatting is real.
jest.mock('../../utility/BrishtyUtility', () => ({
    ...jest.requireActual('../../utility/BrishtyUtility'),
    fireGoogleAnalyticsEvent: jest.fn(),
}));

describe('HourlyWeather', () => {
    const fireGoogleAnalyticsEventMock = fireGoogleAnalyticsEvent as jest.Mock;

    const threeHours: Hour[] = [
        {
            dateTime: hourly[0].dateTime,
            temperature: 27,
            probabilityOfPrecipitation: '0.04',
            weather: { main: 'Clouds', description: 'broken clouds', icon: '04d' },
        },
        {
            dateTime: hourly[1].dateTime,
            temperature: 25,
            probabilityOfPrecipitation: '0.46',
            weather: { main: 'Rain', description: 'light rain', icon: '10d' },
        },
        {
            dateTime: hourly[2].dateTime,
            temperature: 24,
            probabilityOfPrecipitation: '0.8',
            weather: { main: 'Rain', description: 'heavy rain', icon: '11d' },
        },
    ];

    const hourButtons = () => screen.getAllByRole('button');

    beforeEach(() => jest.clearAllMocks());

    describe('the hourly carousel', () => {
        it('should show nothing when there are no hours', () => {
            render(<HourlyWeather item={[]} />);

            expect(screen.queryAllByRole('button')).toHaveLength(0);
        });

        it('should show only the next twelve hours however many hours it is given', () => {
            expect(hourly.length).toBeGreaterThan(12);

            render(<HourlyWeather item={hourly} />);

            expect(hourButtons()).toHaveLength(12);
        });

        it('should show all hours when there are fewer than twelve', () => {
            render(<HourlyWeather item={threeHours} />);

            expect(hourButtons()).toHaveLength(3);
        });

        it('should label the first hour "Now" and the others with the hour of the day', () => {
            render(<HourlyWeather item={threeHours} />);

            const labels = hourButtons().map((button) => button.querySelector('h1')?.textContent);

            expect(labels).toEqual([
                'Now',
                `${formatLocal(threeHours[1].dateTime, 'HH')}:00`,
                `${formatLocal(threeHours[2].dateTime, 'HH')}:00`,
            ]);
        });

        it('should show the temperature of each hour', () => {
            render(<HourlyWeather item={threeHours} />);

            expect(hourButtons().map((button) => button.querySelectorAll('h1')[1].textContent)).toEqual([
                '27°C',
                '25°C',
                '24°C',
            ]);
        });

        it('should show the weather icon of each hour', () => {
            render(<HourlyWeather item={threeHours} />);

            const images = screen.getAllByRole('img');

            expect(images.map((image) => image.getAttribute('alt'))).toEqual([
                'broken clouds',
                'light rain',
                'heavy rain',
            ]);
            expect(images[1].getAttribute('src')).toMatch(/https:\/\/openweathermap\.org\/img\/wn\/10d@4x\.png$/);
        });

        it('should not show the details modal at first', () => {
            render(<HourlyWeather item={threeHours} />);

            expect(screen.queryByText(/chance of rain/)).not.toBeInTheDocument();
        });
    });

    describe('the details modal', () => {
        it('should be a raised panel in the dark theme', () => {
            render(<HourlyWeather item={threeHours} />);

            fireEvent.click(hourButtons()[0]);

            expect(screen.getByText('Weather now').closest('.shadow-lg')).toHaveClass('bg-page', 'dark:bg-surface');
        });

        it('should describe the weather right now when the first hour is clicked', () => {
            render(<HourlyWeather item={threeHours} />);

            fireEvent.click(hourButtons()[0]);

            expect(screen.getByText('Weather now')).toBeInTheDocument();
            expect(screen.getByText(/chance of rain/).closest('p')).toHaveTextContent(
                'Expect broken clouds right now; with 4% chance of rain.',
            );
        });

        it('should describe the weather at the time of any other hour that is clicked', () => {
            render(<HourlyWeather item={threeHours} />);
            const time = `${formatLocal(threeHours[1].dateTime, 'HH')}:00`;

            fireEvent.click(hourButtons()[1]);

            expect(screen.getByText(`Weather at ${time}`)).toBeInTheDocument();
            expect(screen.getByText(/chance of rain/).closest('p')).toHaveTextContent(
                `Expect light rain at ${time}; with 46% chance of rain.`,
            );
        });

        it('should show the details of the hour that was clicked, not another hour', () => {
            render(<HourlyWeather item={threeHours} />);

            fireEvent.click(hourButtons()[2]);

            expect(screen.getByText(/chance of rain/).closest('p')).toHaveTextContent('heavy rain');
            expect(screen.getByText(/chance of rain/).closest('p')).toHaveTextContent('80% chance of rain');
        });

        it('should tell google analytics when an hour is clicked', () => {
            render(<HourlyWeather item={threeHours} />);

            fireEvent.click(hourButtons()[1]);

            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledTimes(1);
            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith({
                action: 'display-hourly-weather-modal',
                category: 'interaction',
                label: 'User clicked on hourly weather carousel to display the weather in modal.',
                value: GA_EVENT_INTERACTION_DISPLAY_HOURLY_WEATHER_MODAL_ID,
            });
        });

        it('should close when the close button is clicked', () => {
            render(<HourlyWeather item={threeHours} />);
            fireEvent.click(hourButtons()[0]);

            const closeButton = screen.getByText('Weather now').parentElement?.querySelector('button') as HTMLElement;
            fireEvent.click(closeButton);

            expect(screen.queryByText('Weather now')).not.toBeInTheDocument();
            expect(screen.queryByText(/chance of rain/)).not.toBeInTheDocument();
        });

        it('should switch to another hour when another hour is clicked while it is open', () => {
            render(<HourlyWeather item={threeHours} />);
            fireEvent.click(hourButtons()[0]);

            // the first button in the page is still the first hour; the modal close button comes after the hours
            fireEvent.click(hourButtons()[2]);

            expect(screen.queryByText('Weather now')).not.toBeInTheDocument();
            expect(screen.getByText(/chance of rain/).closest('p')).toHaveTextContent('heavy rain');
        });
    });

    it('should label the hours in the time zone of the location', () => {
        // 22:13 UTC, which is 07:13 in Tokyo and 17:13 in New York
        const hours = [threeHours[0], { ...threeHours[1], dateTime: '1700000000' }];

        const { unmount } = render(<HourlyWeather item={hours} timeZone="Asia/Tokyo" />);
        expect(screen.getByText('07:00')).toBeInTheDocument();
        unmount();

        render(<HourlyWeather item={hours} timeZone="America/New_York" />);
        expect(screen.getByText('17:00')).toBeInTheDocument();
    });

    describe('in Fahrenheit', () => {
        it('should show the temperature of each hour in Fahrenheit', () => {
            renderWithUnit(<HourlyWeather item={threeHours} />, 'F');

            expect(hourButtons().map((button) => button.querySelectorAll('h1')[1].textContent)).toEqual([
                '81°F',
                '77°F',
                '75°F',
            ]);
        });

        it('should round each temperature after converting it', () => {
            // 10.4°C is 50.72°F, 0°C is 32°F and -0.4°C is 31.28°F
            const hours = [10.4, 0, -0.4, -40].map((temperature) => ({ ...threeHours[0], temperature }));

            renderWithUnit(<HourlyWeather item={hours} />, 'F');

            expect(hourButtons().map((button) => button.querySelectorAll('h1')[1].textContent)).toEqual([
                '51°F',
                '32°F',
                '31°F',
                '-40°F',
            ]);
        });

        it('should show a placeholder for an hour without a temperature', () => {
            renderWithUnit(<HourlyWeather item={[{ ...threeHours[0], temperature: null }]} />, 'F');

            expect(hourButtons()[0].querySelectorAll('h1')[1]).toHaveTextContent('--°F');
        });
    });
});
