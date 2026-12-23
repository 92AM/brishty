import React from 'react';
import { render, screen } from '@testing-library/react';
import MapLegend from '../MapLegend';

// The numbers shown under a legend title, in display order.
const scaleFor = (title: string) =>
    Array.from(screen.getByText(title).nextElementSibling?.querySelectorAll('span') ?? []).map(
        (value) => value.textContent,
    );

describe('MapLegend', () => {
    it('should show a legend for each weather layer, in order', () => {
        const { container } = render(<MapLegend />);

        const titles = Array.from(container.querySelectorAll('span.text-sm')).map((title) => title.textContent);

        expect(titles).toEqual([
            'Temperature, °C',
            'Clouds, %',
            'Precipitation, mm',
            'Pressure, hPa',
            'Wind speed, m/s',
        ]);
    });

    it('should show the temperature scale', () => {
        render(<MapLegend />);

        expect(scaleFor('Temperature, °C')).toEqual(['-40', '-20', '0', '20', '40']);
    });

    it('should show the cloud scale', () => {
        render(<MapLegend />);

        expect(scaleFor('Clouds, %')).toEqual(['0', '25', '50', '75', '100']);
    });

    it('should show the precipitation scale', () => {
        render(<MapLegend />);

        expect(scaleFor('Precipitation, mm')).toEqual(['0', '0.1', '0.2', '0.5', '1', '10', '140']);
    });

    it('should show the pressure scale', () => {
        render(<MapLegend />);

        expect(scaleFor('Pressure, hPa')).toEqual(['950', '980', '1010', '1040', '1070']);
    });

    it('should show the wind speed scale', () => {
        render(<MapLegend />);

        expect(scaleFor('Wind speed, m/s')).toEqual(['0', '2', '3', '6', '12', '25', '50', '100']);
    });
});
