import React from 'react';
import { render, screen } from '@testing-library/react';
import TopLocationsWeatherPreviews from '../TopLocationsWeatherPreviews';
import { locationCurrentWeather, secondLocationCurrentWeather } from './fixtures';

describe('TopLocationsWeatherPreviews', () => {
    it('should show a card with the weather for a location', () => {
        render(<TopLocationsWeatherPreviews items={[locationCurrentWeather]} />);

        expect(screen.getByText('London')).toBeInTheDocument();
        expect(screen.getByText('10°C')).toBeInTheDocument();
        expect(screen.getByText('Feels like : 9°C')).toBeInTheDocument();
        expect(screen.getByText('broken clouds')).toBeInTheDocument();
    });

    it('should show the picture of the location and the weather icon', () => {
        render(<TopLocationsWeatherPreviews items={[locationCurrentWeather]} />);

        const locationImage = screen.getByAltText('London, GB');
        expect(locationImage).toHaveAttribute('src', '/images/london.jpg');
        expect(locationImage).toHaveAttribute('title', 'London, GB');
        expect(screen.getByAltText('weather icon')).toHaveAttribute(
            'src',
            'https://openweathermap.org/img/wn/04d@4x.png',
        );
    });

    it('should link to the weather page for the location', () => {
        render(<TopLocationsWeatherPreviews items={[locationCurrentWeather]} />);

        expect(screen.getByRole('link', { name: 'View Weather' })).toHaveAttribute('href', '/weather/London, GB');
    });

    it('should show a card for each location, in order', () => {
        render(<TopLocationsWeatherPreviews items={[locationCurrentWeather, secondLocationCurrentWeather]} />);

        expect(screen.getAllByRole('link', { name: 'View Weather' }).map((link) => link.getAttribute('href'))).toEqual([
            '/weather/London, GB',
            '/weather/Paris, FR',
        ]);
        expect(screen.getByText('Paris')).toBeInTheDocument();
        expect(screen.getByText('14°C')).toBeInTheDocument();
        expect(screen.getByText('light rain')).toBeInTheDocument();
    });

    it('should show no cards when there are no locations', () => {
        render(<TopLocationsWeatherPreviews items={[]} />);

        expect(screen.queryByRole('link', { name: 'View Weather' })).not.toBeInTheDocument();
    });
});
