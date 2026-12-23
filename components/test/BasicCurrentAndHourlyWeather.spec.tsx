import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import BasicCurrentAndHourlyWeather from '../BasicCurrentAndHourlyWeather';
import { weatherDetails } from './fixtures';

// Only the Google Analytics call is replaced, the time formatting is real.
jest.mock('../../utility/BrishtyUtility', () => ({
    ...jest.requireActual('../../utility/BrishtyUtility'),
    fireGoogleAnalyticsEvent: jest.fn(),
}));

describe('BasicCurrentAndHourlyWeather', () => {
    it('should show the current weather of the location', () => {
        render(<BasicCurrentAndHourlyWeather item={weatherDetails} />);

        expect(screen.getByRole('heading', { level: 1, name: 'London' })).toBeInTheDocument();
        expect(screen.getByText('broken clouds', { selector: 'h2' })).toBeInTheDocument();
        expect(screen.getByText('High : 28°C')).toBeInTheDocument();
        expect(screen.getByText('Low : 27°C')).toBeInTheDocument();
    });

    it('should show the hourly weather next to it, starting with now', () => {
        render(<BasicCurrentAndHourlyWeather item={weatherDetails} />);

        expect(screen.getAllByRole('button')).toHaveLength(12);
        expect(screen.getByText('Now')).toBeInTheDocument();
    });

    it('should open the hourly weather details when an hour is clicked', () => {
        render(<BasicCurrentAndHourlyWeather item={weatherDetails} />);

        fireEvent.click(screen.getByText('Now'));

        expect(screen.getByText('Weather now')).toBeInTheDocument();
    });

    it('should not show hourly buttons when there is no hourly weather', () => {
        render(<BasicCurrentAndHourlyWeather item={{ ...weatherDetails, hourly: [] }} />);

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 1, name: 'London' })).toBeInTheDocument();
    });
});
