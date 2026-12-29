import React from 'react';
import { classesOf, classStartingWith, glowLayers, isUniformLightGlow } from './glow';
import { render } from '@testing-library/react';
import {
    AboutSvg,
    BurgerMenuSvg,
    CloseSvg,
    GbSvg,
    getMainLocationPinSvgIcon,
    getNearbyLocationPinSvgIcon,
    HomeSvg,
    LeftArrowSvg,
    RightChevronSvg,
    SearchIconSvg,
    WorldSvg,
} from '../SvgFactory';

describe('SvgFactory', () => {
    describe('map pin icons', () => {
        it('should build the main location pin as an svg string', () => {
            const pin = getMainLocationPinSvgIcon();

            expect(pin.startsWith('<svg')).toBe(true);
            expect(pin.trim().endsWith('</svg>')).toBe(true);
            expect(pin).toContain('viewBox="0 0 512 512"');
        });

        it('should build the nearby location pin as an svg string', () => {
            const pin = getNearbyLocationPinSvgIcon();

            expect(pin.startsWith('<svg')).toBe(true);
            expect(pin.trim().endsWith('</svg>')).toBe(true);
            expect(pin).toContain('viewBox="0 0 512 512"');
        });

        describe.each([
            ['main', getMainLocationPinSvgIcon],
            ['nearby', getNearbyLocationPinSvgIcon],
        ])('the %s location pin', (_name, getPin) => {
            const svg = () => new DOMParser().parseFromString(getPin(), 'image/svg+xml').documentElement;
            const classes = () => classesOf(svg());
            const glowClass = () => classStartingWith(classes(), 'dark:[filter:drop-shadow(') as string;

            it('should be dark navy blue, in the light theme and in the dark theme', () => {
                // The colour is set once on the svg, by class, and the paths inherit it
                expect(classes()).toContain('fill-navy');
                expect(Array.from(svg().querySelectorAll('path')).length).toBeGreaterThan(0);
                // a colour on a path itself would win over the one the svg gives
                expect(Array.from(svg().querySelectorAll('path')).filter((path) => path.hasAttribute('fill'))).toEqual(
                    [],
                );
            });

            it('should never turn white: no other fill for the dark theme, only a glow', () => {
                expect(
                    classes().filter((name) => /^(dark:)?(fill|stroke)-/.test(name) && name !== 'fill-navy'),
                ).toEqual([]);
            });

            it('should have a glow in the dark theme only', () => {
                expect(glowClass()).toBeDefined();
                // every filter or shadow class starts with dark:, so nothing changes in the light theme
                expect(classes().filter((name) => /filter|shadow/.test(name) && !name.startsWith('dark:'))).toEqual([]);
            });

            it('should have a glow that is white or light grey, the same on every side, and big enough to see', () => {
                // The navy pin needs lifting off the dark map. A drop shadow of the shape of the pin with no offset
                // is a halo, so it is the same all the way round.
                expect(glowLayers(glowClass()).length).toBeGreaterThanOrEqual(2);
                expect(isUniformLightGlow(glowLayers(glowClass()))).toBe(true);
            });
        });

        it('should use a different pin for the main location than for nearby locations', () => {
            expect(getMainLocationPinSvgIcon()).not.toEqual(getNearbyLocationPinSvgIcon());
        });

        it('should build pins that are valid svg', () => {
            [getMainLocationPinSvgIcon(), getNearbyLocationPinSvgIcon()].forEach((pin) => {
                const parsed = new DOMParser().parseFromString(pin, 'image/svg+xml');

                expect(parsed.querySelector('parsererror')).toBeNull();
                expect(parsed.querySelectorAll('path').length).toBeGreaterThan(0);
            });
        });
    });

    describe('icon components', () => {
        const icons: [string, (props: { viewBox: string; className: string }) => React.JSX.Element][] = [
            ['CloseSvg', CloseSvg],
            ['LeftArrowSvg', LeftArrowSvg],
            ['SearchIconSvg', SearchIconSvg],
            ['RightChevronSvg', RightChevronSvg],
            ['HomeSvg', HomeSvg],
            ['AboutSvg', AboutSvg],
            ['GbSvg', GbSvg],
            ['WorldSvg', WorldSvg],
        ];

        it.each(icons)('should render %s as an svg with the given view box and class name', (_name, Icon) => {
            const { container } = render(<Icon viewBox={'0 0 24 24'} className={'my-icon-class h-6 w-6'} />);

            const svg = container.querySelector('svg');

            expect(svg).toBeInTheDocument();
            expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
            expect(svg).toHaveClass('my-icon-class', 'h-6', 'w-6');
            expect(svg?.querySelectorAll('path').length).toBeGreaterThan(0);
        });

        it.each([
            ['AboutSvg', AboutSvg],
            ['GbSvg', GbSvg],
        ])(
            'should fill %s with the heading colour, black in the light theme and white in the dark one',
            (_name, Icon) => {
                const { container } = render(<Icon viewBox={'0 0 24 24'} className={'my-icon-class'} />);

                const svg = container.querySelector('svg');

                expect(svg).toHaveClass('my-icon-class', 'fill-heading');
                expect(svg).not.toHaveAttribute('fill');
            },
        );

        it('should draw different shapes for different icons', () => {
            const pathOf = (Icon: typeof icons[number][1]) =>
                render(<Icon viewBox={'0 0 24 24'} className={''} />)
                    .container.querySelector('path')
                    ?.getAttribute('d');

            const shapes = icons.map(([, Icon]) => pathOf(Icon));

            expect(new Set(shapes).size).toBe(icons.length);
        });
    });

    describe('BurgerMenuSvg', () => {
        const pathOfBurgerMenu = (isBurgerMenuOpen: boolean) => {
            const { container } = render(
                <BurgerMenuSvg isBurgerMenuOpen={isBurgerMenuOpen} viewBox={'0 0 22 22'} className={'h-3 w-3'} />,
            );
            return {
                svg: container.querySelector('svg'),
                paths: Array.from(container.querySelectorAll('path')).map((path) => path.getAttribute('d')),
            };
        };

        it('should render the given view box and class name', () => {
            const { svg } = pathOfBurgerMenu(false);

            expect(svg).toHaveAttribute('viewBox', '0 0 22 22');
            expect(svg).toHaveClass('h-3', 'w-3');
        });

        it('should draw the three lines when the menu is closed', () => {
            const { paths } = pathOfBurgerMenu(false);

            expect(paths).toEqual(['M0 3h20v2H0V3zm0 6h20v2H0V9zm0 6h20v2H0v-2z']);
        });

        it('should draw a cross, like the close icon, when the menu is open', () => {
            const { paths } = pathOfBurgerMenu(true);
            const closeIconPath = render(<CloseSvg viewBox={'0 0 22 22'} className={''} />)
                .container.querySelector('path')
                ?.getAttribute('d');

            expect(paths).toEqual([closeIconPath]);
        });
    });
});
