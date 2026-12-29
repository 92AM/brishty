import React from 'react';
import { render, screen } from '@testing-library/react';
import MapLegend from '../MapLegend';
import { classesOf } from './glow';

// The numbers shown under a legend title, in display order.
const scaleFor = (title: string) =>
    Array.from(screen.getByText(title).nextElementSibling?.querySelectorAll('span') ?? []).map(
        (value) => value.textContent,
    );

describe('MapLegend', () => {
    describe('the colour of the index', () => {
        const card = (container: HTMLElement) => container.firstElementChild as HTMLElement;

        it('should be dark navy blue with light text, in the light theme and in the dark theme', () => {
            const { container } = render(<MapLegend />);

            expect(card(container)).toHaveClass('bg-navy/95', 'text-white');
        });

        it('should never be white or follow the theme: no colour for the dark theme, and no theme colours', () => {
            const { container } = render(<MapLegend />);

            expect(
                classesOf(card(container)).filter((c) => /^dark:/.test(c) || /^(bg|text)-(surface|ink|page)/.test(c)),
            ).toEqual([]);
        });

        it('should write the small print in light grey, which is readable on navy', () => {
            render(<MapLegend />);

            expect(screen.getByText('Satellite data, a few hours old')).toHaveClass('text-gray-300');
        });
    });

    it('should only show the legend of the one weather layer there is, precipitation', () => {
        const { container } = render(<MapLegend />);

        const titles = Array.from(container.querySelectorAll('span.text-sm')).map((title) => title.textContent);

        expect(titles).toEqual(['Precipitation, mm per hour']);
    });

    it('should show the rain scale, which is not even: it goes up by steps of about five times', () => {
        render(<MapLegend />);

        expect(scaleFor('Precipitation, mm per hour')).toEqual(['0.1', '0.7', '3', '15', '53+']);
    });

    it('should draw a colour bar for rain and one for snow, as the satellite data separates the two', () => {
        const { container } = render(<MapLegend />);

        expect(container.querySelector('[data-testid="rain-scale"]')).toBeInTheDocument();
        expect(screen.getByText('Snow')).toBeInTheDocument();
        expect(container.querySelector('[data-testid="snow-scale"]')).toBeInTheDocument();
    });

    it('should say that this is satellite data that is a few hours old, not a forecast', () => {
        render(<MapLegend />);

        expect(screen.getByText('Satellite data, a few hours old')).toBeInTheDocument();
    });
});
