import { getMainLocationMarkerHtml, getNearbyLocationMarkerHtml } from '../MapMarkerHtml';
import { classesOf, classStartingWith, glowLayers, isUniformLightGlow } from './glow';

const parse = (html: string) => {
    const element = document.createElement('div');
    element.innerHTML = html;
    return element;
};

const darkGlow = (element: Element | null) => glowLayers(classStartingWith(classesOf(element), 'dark:shadow-[') ?? '');

describe('map markers', () => {
    describe('the main location', () => {
        const label = (temperature: string, icon?: string) =>
            parse(getMainLocationMarkerHtml(temperature, icon)).querySelector('[data-testid="marker-label"]');

        it('should be a dark navy label with the temperature and the weather icon', () => {
            const marker = label('7°', '04d');

            expect(marker).toHaveClass('bg-navy', 'text-white');
            expect(marker).toHaveTextContent('7°');
            expect(marker?.querySelector('img')).toHaveAttribute('src', 'https://openweathermap.org/img/wn/04d@2x.png');
        });

        it('should brighten the icon in both themes, as the label is navy in both', () => {
            expect(label('7°', '04n')?.querySelector('img')).toHaveClass('brightness-150', 'dark:brightness-150');
        });

        it('should show the temperature alone when the weather is not known', () => {
            expect(label('7°')?.querySelector('img')).toBeNull();
        });

        it('should point at the place with a navy tip', () => {
            expect(parse(getMainLocationMarkerHtml('7°')).querySelector('[data-testid="marker-tip"]')).toHaveClass(
                'border-t-navy',
            );
        });

        it('should take taps on the label and its tip, which are what can be seen', () => {
            const marker = parse(getMainLocationMarkerHtml('7°'));

            expect(marker.querySelector('[data-testid="marker-label"]')).toHaveClass('pointer-events-auto');
            expect(marker.querySelector('[data-testid="marker-tip"]')).toHaveClass('pointer-events-auto');
        });

        it('should have a light glow all the way round in the dark theme', () => {
            expect(isUniformLightGlow(darkGlow(label('7°')))).toBe(true);
        });
    });

    describe('a nearby location', () => {
        const dot = () => parse(getNearbyLocationMarkerHtml()).querySelector('[data-testid="marker-dot"]');

        it('should be a small navy dot with a white ring, so that close places do not hide each other', () => {
            expect(dot()).toHaveClass('h-3.5', 'w-3.5', 'rounded-full', 'bg-navy', 'border-2', 'border-white');
        });

        it('should have a light glow all the way round in the dark theme', () => {
            expect(isUniformLightGlow(darkGlow(dot()))).toBe(true);
        });
    });
});
