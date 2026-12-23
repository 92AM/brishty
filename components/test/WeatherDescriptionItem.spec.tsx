import React from 'react';
import { render } from '@testing-library/react';
import WeatherDescriptionItem from '../WeatherDescriptionItem';

describe('WeatherDescriptionItem', () => {
    it('should show the description and its value', () => {
        const { getByText } = render(<WeatherDescriptionItem description={'HUMIDITY'} value={'79%'} />);

        expect(getByText('HUMIDITY')).toBeInTheDocument();
        expect(getByText('79%')).toBeInTheDocument();
    });

    it('should show the value directly after the description', () => {
        const { getByText } = render(<WeatherDescriptionItem description={'PRESSURE'} value={'1009 hPa'} />);

        expect(getByText('PRESSURE').nextElementSibling).toHaveTextContent('1009 hPa');
    });
});
