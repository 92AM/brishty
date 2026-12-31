import React from 'react';
import { render, screen } from '@testing-library/react';
import MapLegend from '../MapLegend';
import { classesOf, classStartingWith, glowLayers, isUniformLightGlow } from './glow';

describe('MapLegend', () => {
    const card = () => screen.getByRole('group', { name: 'Key for the rain layer, in mm per hour' });

    beforeEach(() => {
        render(<MapLegend />);
    });

    it('should be dark navy blue with light text, like the buttons, and never white or themed', () => {
        expect(card()).toHaveClass('bg-navy', 'text-white');
        expect(classesOf(card()).filter((c) => /^dark:(bg|text)-/.test(c))).toEqual([]);
    });

    it('should have the corners and the lift of the buttons: a soft shadow, and a light glow in the dark', () => {
        const glow = classStartingWith(classesOf(card()), 'dark:shadow-[') as string;

        expect(card()).toHaveClass('rounded-[10px]', 'shadow-[0_2px_7px_rgba(0,0,0,0.3)]');
        expect(isUniformLightGlow(glowLayers(glow))).toBe(true);
    });

    it('should be small, so that the map shows around it on a phone', () => {
        expect(card()).toHaveClass('w-44', 'text-xs');
    });

    it('should draw a colour bar for rain and one for snow, as the satellite data separates the two', () => {
        expect(screen.getByText('Rain')).toBeInTheDocument();
        expect(screen.getByTestId('rain-scale')).toBeInTheDocument();
        expect(screen.getByText('Snow')).toBeInTheDocument();
        expect(screen.getByTestId('snow-scale')).toBeInTheDocument();
    });

    it('should label the scale from light to heavy, with its unit', () => {
        const values = Array.from(screen.getByTestId('scale').children).map((value) => value.textContent);

        expect(values).toEqual(['0.1', '3', '53+']);
        expect(screen.getByText('mm/h')).toBeInTheDocument();
    });

    it('should leave the age of the data to the credit line of the map', () => {
        expect(screen.queryByText(/few hours old/)).not.toBeInTheDocument();
    });
});
