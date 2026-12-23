import React from 'react';
import { render } from '@testing-library/react';
import TodaysWeatherDescription from '../TodaysWeatherDescription';
import { weatherDetails } from './fixtures';
import { renderWithUnit } from './renderWithUnit';

describe('TodaysWeatherDescription', () => {
    it('should show the title for the location', () => {
        const { getByText } = render(<TodaysWeatherDescription item={weatherDetails} />);

        expect(getByText('Weather forecast in London today')).toBeInTheDocument();
    });

    it("should describe today's weather using the current, high and low temperatures", () => {
        const { getByText } = render(<TodaysWeatherDescription item={weatherDetails} />);

        expect(getByText(/Expect broken clouds today/)).toHaveTextContent(
            "Expect broken clouds today, currently the temperature in London is 27°C. The high will be 28°C and the low tonight will be 27°C. Check out today's detailed weather and the whole week's weather breakdown below.",
        );
    });

    it('should explain the weather icons and link to the weather icons page', () => {
        const { getByText, getByRole } = render(<TodaysWeatherDescription item={weatherDetails} />);

        expect(getByText('Information about weather icons used')).toBeInTheDocument();
        expect(getByRole('link', { name: 'Weather icons >' })).toHaveAttribute('href', '/icons');
    });

    it('should describe the weather using Fahrenheit when the visitor chose it', () => {
        const { getByText } = renderWithUnit(<TodaysWeatherDescription item={weatherDetails} />, 'F');

        expect(getByText(/Expect broken clouds today/)).toHaveTextContent(
            "Expect broken clouds today, currently the temperature in London is 81°F. The high will be 82°F and the low tonight will be 81°F. Check out today's detailed weather and the whole week's weather breakdown below.",
        );
    });
});
