import React from 'react';
import { render } from '@testing-library/react';
import BasicCurrentWeather from '../BasicCurrentWeather';
import { weatherDetails } from './fixtures';
import { renderWithUnit } from './renderWithUnit';

describe('BasicCurrentWeather', () => {
    it('should show the location, the weather description and the current temperature', () => {
        const { getByText, getByRole } = render(<BasicCurrentWeather item={weatherDetails} />);

        expect(getByRole('heading', { level: 1, name: 'London' })).toBeInTheDocument();
        expect(getByText('broken clouds')).toBeInTheDocument();
        expect(getByRole('heading', { level: 1, name: '27°' })).toBeInTheDocument();
    });

    it('should show the high and low temperature for the day', () => {
        const { getByText } = render(<BasicCurrentWeather item={weatherDetails} />);

        expect(getByText('High : 28°C')).toBeInTheDocument();
        expect(getByText('Low : 27°C')).toBeInTheDocument();
    });

    it('should show the details of the location it is given', () => {
        const parisWeather = {
            ...weatherDetails,
            locationName: 'Paris',
            current: {
                ...weatherDetails.current,
                currentTemp: 14,
                maxTemp: 16,
                minTemp: 9,
                weather: { main: 'Rain', description: 'light rain', icon: '10d' },
            },
        };

        const { getByText, queryByText } = render(<BasicCurrentWeather item={parisWeather} />);

        expect(getByText('Paris')).toBeInTheDocument();
        expect(getByText('light rain')).toBeInTheDocument();
        expect(getByText('14°')).toBeInTheDocument();
        expect(getByText('High : 16°C')).toBeInTheDocument();
        expect(getByText('Low : 9°C')).toBeInTheDocument();
        expect(queryByText('London')).not.toBeInTheDocument();
    });

    describe('in Fahrenheit', () => {
        it('should show the current temperature, high and low in Fahrenheit', () => {
            const { getByText, getByRole } = renderWithUnit(<BasicCurrentWeather item={weatherDetails} />, 'F');

            expect(getByRole('heading', { level: 1, name: '81°' })).toBeInTheDocument();
            expect(getByText('High : 82°F')).toBeInTheDocument();
            expect(getByText('Low : 81°F')).toBeInTheDocument();
        });

        it('should show negative temperatures and a missing temperature', () => {
            const cold = {
                ...weatherDetails,
                current: { ...weatherDetails.current, currentTemp: -40, maxTemp: -0.4, minTemp: null },
            };

            const { getByText, getByRole } = renderWithUnit(<BasicCurrentWeather item={cold} />, 'F');

            expect(getByRole('heading', { level: 1, name: '-40°' })).toBeInTheDocument();
            expect(getByText('High : 31°F')).toBeInTheDocument();
            expect(getByText('Low : --°F')).toBeInTheDocument();
        });
    });
});
