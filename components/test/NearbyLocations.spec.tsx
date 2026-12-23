import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import NearbyLocations from '../NearbyLocations';
import { searchWeatherByGeoLocation } from '../../services/SearchService';
import { fireGoogleAnalyticsEvent } from '../../utility/BrishtyUtility';
import { GA_EVENT_SEARCH_TYPE_NEARBY_LOCATION_SEARCH_ID } from '../../utility/constants';
import { nearbyLocations } from './fixtures';

jest.mock('../../services/SearchService');
jest.mock('../../utility/BrishtyUtility');

describe('NearbyLocations', () => {
    const searchWeatherByGeoLocationMock = searchWeatherByGeoLocation as jest.Mock;
    const fireGoogleAnalyticsEventMock = fireGoogleAnalyticsEvent as jest.Mock;

    beforeEach(() => jest.clearAllMocks());

    it('should show the nearby forecasts label', () => {
        render(<NearbyLocations items={nearbyLocations} />);

        expect(screen.getByText('Nearby forecasts :')).toBeInTheDocument();
    });

    it('should show only the label when there are no nearby locations', () => {
        render(<NearbyLocations items={[]} />);

        expect(screen.getByText('Nearby forecasts :')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should show a button for each nearby location with its name and distance', () => {
        render(<NearbyLocations items={nearbyLocations} />);

        expect(screen.getAllByRole('button')).toHaveLength(nearbyLocations.length);
        expect(screen.getByRole('button', { name: /Charing Cross/ })).toHaveTextContent('Charing Cross0 miles away');
        expect(screen.getByRole('button', { name: /^London/ })).toHaveTextContent('London0.14 miles away');
    });

    it('should load the weather for the location that is clicked', () => {
        render(<NearbyLocations items={nearbyLocations} />);

        fireEvent.click(screen.getByRole('button', { name: /^London/ }));

        expect(searchWeatherByGeoLocationMock).toHaveBeenCalledTimes(1);
        expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('London', '51.507222222', '-0.1275', 'GB');
    });

    it('should only load the weather for the location that is clicked', () => {
        render(<NearbyLocations items={nearbyLocations} />);

        fireEvent.click(screen.getByRole('button', { name: /Charing Cross/ }));

        expect(searchWeatherByGeoLocationMock).toHaveBeenCalledTimes(1);
        expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('Charing Cross', '51.50848', '-0.12493', 'GB');
    });

    it('should tell google analytics which nearby location was searched', () => {
        render(<NearbyLocations items={nearbyLocations} />);

        fireEvent.click(screen.getByRole('button', { name: /^London/ }));

        expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith({
            action: 'nearby-location-search',
            category: 'search-type',
            label: 'Location details - locationName : London | latitude : 51.507222222 | longitude : -0.1275 | countryCode : GB',
            value: GA_EVENT_SEARCH_TYPE_NEARBY_LOCATION_SEARCH_ID,
        });
    });

    it('should not search or track anything until a location is clicked', () => {
        render(<NearbyLocations items={nearbyLocations} />);

        expect(searchWeatherByGeoLocationMock).not.toHaveBeenCalled();
        expect(fireGoogleAnalyticsEventMock).not.toHaveBeenCalled();
    });
});
