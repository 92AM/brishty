import React from 'react';
import { render, screen } from '@testing-library/react';
import MapLegend from '../MapLegend';
import { renderWithUnit } from './renderWithUnit';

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

    describe('in Fahrenheit', () => {
        it('should name Fahrenheit in the title of the temperature legend', () => {
            renderWithUnit(<MapLegend />, 'F');

            expect(screen.getByText('Temperature, °F')).toBeInTheDocument();
            expect(screen.queryByText('Temperature, °C')).not.toBeInTheDocument();
        });

        it('should show the same points of the temperature scale in Fahrenheit', () => {
            renderWithUnit(<MapLegend />, 'F');

            // -40°C, -20°C, 0°C, 20°C and 40°C
            expect(scaleFor('Temperature, °F')).toEqual(['-40', '-4', '32', '68', '104']);
        });

        it.each([['C'], ['F']] as const)('should keep the labels of the %s scale on one line', (unit) => {
            renderWithUnit(<MapLegend />, unit);

            // otherwise a label such as "-4" can be split after the minus sign when the row is tight
            expect(screen.getByText(`Temperature, °${unit}`).nextElementSibling).toHaveClass('whitespace-nowrap');
        });

        it('should leave the other legends alone', () => {
            renderWithUnit(<MapLegend />, 'F');

            expect(scaleFor('Clouds, %')).toEqual(['0', '25', '50', '75', '100']);
            expect(scaleFor('Pressure, hPa')).toEqual(['950', '980', '1010', '1040', '1070']);
            expect(scaleFor('Wind speed, m/s')).toEqual(['0', '2', '3', '6', '12', '25', '50', '100']);
        });
    });
});
