import React from 'react';
import { render, screen } from '@testing-library/react';
import WeatherLocationDetails from '../WeatherLocationDetails';
import { WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS } from '../../utility/StaticMapPropsFactory';
import { daily, nearbyLocations, weatherDetails as weatherDetailsFixture } from './fixtures';
import { renderWithUnit } from './renderWithUnit';

/*
 * The page parts that need a browser (layout with next/head, the leaflet map and the cookie modal loader)
 * are replaced by stand-ins. The weather sections of the page are rendered for real.
 */
const mockMapLoaderProps = jest.fn();

jest.mock('../Layout', () => ({
    __esModule: true,
    default: ({ title, searchTerm, children }: any) => (
        <div data-testid="layout" data-title={title} data-search-term={searchTerm}>
            {children}
        </div>
    ),
}));
jest.mock('../MapLoader', () => ({
    MapLoader: (props: any) => {
        mockMapLoaderProps(props);
        return <div data-testid="map-loader" />;
    },
}));
jest.mock('../CookieModalLoader', () => ({ CookieModalLoader: () => <div data-testid="cookie-modal-loader" /> }));

describe('WeatherLocationDetails', () => {
    // the weather details stub has London's latitude and longitude the wrong way round, so real ones are used here
    const weatherDetails = { ...weatherDetailsFixture, latitude: '51.5085', longitude: '-0.1257' };

    beforeEach(() => jest.clearAllMocks());

    describe('the page', () => {
        it('should be titled with the location and search by the location', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByTestId('layout')).toHaveAttribute('data-title', 'Brishty - London weather');
            expect(screen.getByTestId('layout')).toHaveAttribute('data-search-term', 'London');
        });

        it('should have a link back to the home page', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
        });

        it('should show the current and hourly weather', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByRole('heading', { level: 1, name: 'London' })).toBeInTheDocument();
            expect(screen.getByText('High : 28°C')).toBeInTheDocument();
            expect(screen.getByText('Now')).toBeInTheDocument();
        });

        it("should describe today's weather", () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByText('Weather forecast in London today')).toBeInTheDocument();
        });

        it('should show the detailed current weather', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByText('SUNRISE')).toBeInTheDocument();
            expect(screen.getByText('UV INDEX')).toBeInTheDocument();
        });

        it('should show the weather for each day of the week', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getAllByText('Chance of rain')).toHaveLength(daily.length);
        });

        it('should include the cookie modal', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByTestId('cookie-modal-loader')).toBeInTheDocument();
        });
    });

    describe('the map', () => {
        it('should show the map of the location', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(screen.getByTestId('map-loader')).toBeInTheDocument();
        });

        it('should centre the map on the location, with its current temperature', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(mockMapLoaderProps).toHaveBeenLastCalledWith(
                expect.objectContaining({
                    mainLocationForMap: {
                        coordinate: { latitude: '51.5085', longitude: '-0.1257' },
                        locationName: 'London',
                        temperature: 27,
                        countryCode: 'GB',
                        weather: weatherDetails.current.weather,
                        feelsLike: weatherDetails.current.feelsLike,
                        maxTemp: weatherDetails.current.maxTemp,
                        minTemp: weatherDetails.current.minTemp,
                    },
                }),
            );
        });

        it('should give the map the temperature in Celsius whatever unit the visitor chose, the map shows it in theirs', () => {
            renderWithUnit(<WeatherLocationDetails weatherDetails={weatherDetails} />, 'F');

            expect(mockMapLoaderProps).toHaveBeenLastCalledWith(
                expect.objectContaining({ mainLocationForMap: expect.objectContaining({ temperature: 27 }) }),
            );
        });

        it('should show the current and hourly weather in Fahrenheit when the visitor chose it', () => {
            renderWithUnit(<WeatherLocationDetails weatherDetails={weatherDetails} />, 'F');

            expect(screen.getByRole('heading', { level: 1, name: '81°' })).toBeInTheDocument();
            expect(screen.getByText('High : 82°F')).toBeInTheDocument();
            expect(screen.queryByText('High : 28°C')).not.toBeInTheDocument();
        });

        it('should use the map props of the weather details page', () => {
            render(<WeatherLocationDetails weatherDetails={weatherDetails} />);

            expect(mockMapLoaderProps).toHaveBeenLastCalledWith(
                expect.objectContaining({ mapProps: WEATHER_DETAILS_PAGE_STATIC_MAP_PROPS }),
            );
        });

        it('should pin the nearby locations on the map', () => {
            render(<WeatherLocationDetails weatherDetails={{ ...weatherDetails, nearbyLocations }} />);

            expect(mockMapLoaderProps).toHaveBeenLastCalledWith(
                expect.objectContaining({
                    nearbyLocationsForMap: nearbyLocations.map((location) => ({
                        coordinate: location.coordinate,
                        locationName: location.name,
                        distance: location.distance,
                        countryCode: location.countryCode,
                    })),
                }),
            );
        });

        it('should pin nothing extra on the map when there are no nearby locations', () => {
            render(<WeatherLocationDetails weatherDetails={{ ...weatherDetails, nearbyLocations: [] }} />);

            expect(mockMapLoaderProps).toHaveBeenLastCalledWith(expect.objectContaining({ nearbyLocationsForMap: [] }));
        });
    });

    describe('the nearby forecasts', () => {
        it('should list the nearby locations', () => {
            render(<WeatherLocationDetails weatherDetails={{ ...weatherDetails, nearbyLocations }} />);

            expect(screen.getByText('Nearby forecasts :')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /Charing Cross/ })).toBeInTheDocument();
        });

        it('should not show the nearby forecasts when there are no nearby locations', () => {
            render(<WeatherLocationDetails weatherDetails={{ ...weatherDetails, nearbyLocations: [] }} />);

            expect(screen.queryByText('Nearby forecasts :')).not.toBeInTheDocument();
        });
    });
});
