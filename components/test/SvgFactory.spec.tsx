import React from 'react';
import { render } from '@testing-library/react';
import {
    AboutSvg,
    BurgerMenuSvg,
    CloseSvg,
    GbSvg,
    HomeSvg,
    LeftArrowSvg,
    RightChevronSvg,
    SearchIconSvg,
    WorldSvg,
} from '../SvgFactory';

describe('SvgFactory', () => {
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
