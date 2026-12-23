import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import TopLocationsWeatherPreviewsCarousel from '../TopLocationsWeatherPreviewsCarousel';
import { getWindow } from '../../services/BrowserService';
import { locationCurrentWeather, secondLocationCurrentWeather } from './fixtures';
import { renderWithUnit } from './renderWithUnit';

jest.mock('../../services/BrowserService');

describe('TopLocationsWeatherPreviewsCarousel', () => {
    const getWindowMock = getWindow as jest.Mock;
    const windowLocationAssignMock = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
        getWindowMock.mockReturnValue({ location: { assign: windowLocationAssignMock } });
    });

    describe('the region header', () => {
        it('should say which region the top forecasts are for', () => {
            render(<TopLocationsWeatherPreviewsCarousel items={[]} mainLocation={'Europe'} />);

            expect(screen.getByText('Top Europe forecasts')).toBeInTheDocument();
        });

        it('should say "Rest of the World forecasts" for the world region', () => {
            render(<TopLocationsWeatherPreviewsCarousel items={[]} mainLocation={'World'} />);

            expect(screen.getByText('Rest of the World forecasts')).toBeInTheDocument();
        });
    });

    describe('the location cards', () => {
        it('should show the weather of a location', () => {
            render(<TopLocationsWeatherPreviewsCarousel items={[locationCurrentWeather]} mainLocation={'UK'} />);

            expect(screen.getByText('London')).toBeInTheDocument();
            expect(screen.getByText('10°C')).toBeInTheDocument();
            expect(screen.getByText('Feels like : 9°C')).toBeInTheDocument();
            expect(screen.getByText('broken clouds')).toBeInTheDocument();
        });

        it('should show the picture of the location and the weather icon, loaded lazily', () => {
            render(<TopLocationsWeatherPreviewsCarousel items={[locationCurrentWeather]} mainLocation={'UK'} />);

            const locationImage = screen.getByAltText('London, GB');
            expect(locationImage).toHaveAttribute('src', '/images/london.jpg');
            expect(locationImage).toHaveAttribute('title', 'London, GB');
            expect(locationImage).toHaveAttribute('loading', 'lazy');
            expect(screen.getByAltText('weather icon')).toHaveAttribute(
                'src',
                'https://openweathermap.org/img/wn/04d@4x.png',
            );
        });

        it('should link each card to the weather page of its location', () => {
            render(
                <TopLocationsWeatherPreviewsCarousel
                    items={[locationCurrentWeather, secondLocationCurrentWeather]}
                    mainLocation={'Europe'}
                />,
            );

            expect(
                screen.getAllByRole('link', { name: 'View Weather' }).map((link) => link.getAttribute('href')),
            ).toEqual(['/weather/London, GB', '/weather/Paris, FR']);
        });
    });

    describe('the "View More" card', () => {
        it.each(['UK', 'Europe', 'World'])('should be shown for the %s region', (region) => {
            render(<TopLocationsWeatherPreviewsCarousel items={[locationCurrentWeather]} mainLocation={region} />);

            expect(screen.getByText('View More')).toBeInTheDocument();
        });

        it.each(['Americas', 'Africa'])('should not be shown for the %s region', (region) => {
            render(<TopLocationsWeatherPreviewsCarousel items={[locationCurrentWeather]} mainLocation={region} />);

            expect(screen.queryByText('View More')).not.toBeInTheDocument();
        });

        it.each([
            ['UK', '/weather/ukweather'],
            ['Europe', '/weather/europeweather'],
            ['World', '/weather/worldweather'],
        ])('should open the full page for the %s region when clicked', (region, expectedUrl) => {
            render(<TopLocationsWeatherPreviewsCarousel items={[locationCurrentWeather]} mainLocation={region} />);

            fireEvent.click(screen.getByText('View More'));

            expect(windowLocationAssignMock).toHaveBeenCalledTimes(1);
            expect(windowLocationAssignMock).toHaveBeenCalledWith(expectedUrl);
        });

        it('should be shown even when there are no locations', () => {
            render(<TopLocationsWeatherPreviewsCarousel items={[]} mainLocation={'UK'} />);

            expect(screen.getByText('View More')).toBeInTheDocument();
            expect(screen.queryByRole('link', { name: 'View Weather' })).not.toBeInTheDocument();
        });

        it('should not open any page until it is clicked', () => {
            render(<TopLocationsWeatherPreviewsCarousel items={[locationCurrentWeather]} mainLocation={'UK'} />);

            expect(windowLocationAssignMock).not.toHaveBeenCalled();
        });
    });

    describe('in Fahrenheit', () => {
        it('should show the temperatures of the location cards in Fahrenheit', () => {
            renderWithUnit(
                <TopLocationsWeatherPreviewsCarousel
                    items={[locationCurrentWeather, secondLocationCurrentWeather]}
                    mainLocation={'UK'}
                />,
                'F',
            );

            expect(screen.getByText('50°F')).toBeInTheDocument();
            expect(screen.getByText('Feels like : 49°F')).toBeInTheDocument();
            expect(screen.getByText('57°F')).toBeInTheDocument();
            expect(screen.getByText('Feels like : 54°F')).toBeInTheDocument();
            expect(screen.queryByText('10°C')).not.toBeInTheDocument();
        });
    });
});
