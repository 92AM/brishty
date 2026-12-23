import React from 'react';
import { render } from '@testing-library/react';
import HomePageRegionHeader from '../HomePageRegionHeader';

describe('HomePageRegionHeader', () => {
    it('should say "Rest of the World forecasts" for the world region', () => {
        const { getByText } = render(<HomePageRegionHeader item={'World'} />);

        expect(getByText('Rest of the World forecasts')).toBeInTheDocument();
    });

    it.each(['UK', 'Europe', 'Americas', 'Africa'])('should say "Top %s forecasts" for any other region', (region) => {
        const { getByText } = render(<HomePageRegionHeader item={region} />);

        expect(getByText(`Top ${region} forecasts`)).toBeInTheDocument();
    });

    it('should not treat a region that only contains "World" as the world region', () => {
        const { getByText } = render(<HomePageRegionHeader item={'World Cup'} />);

        expect(getByText('Top World Cup forecasts')).toBeInTheDocument();
    });
});
