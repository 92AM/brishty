import React from 'react';
import { render } from '@testing-library/react';
import Seo from '../Seo';

// next/head moves its children into the document head. Here they are simply rendered in place so they can be queried.
jest.mock('next/head', () => ({
    __esModule: true,
    default: ({ children }: any) => <>{children}</>,
}));

describe('Seo', () => {
    const metaContent = (container: HTMLElement, name: string) =>
        container.querySelector(`meta[name="${name}"]`)?.getAttribute('content');

    it('should set the viewport so the page works on small screens', () => {
        const { container } = render(<Seo searchTerm={'London'} />);

        expect(metaContent(container, 'viewport')).toEqual('initial-scale=1.0, width=device-width');
    });

    it('should credit the author', () => {
        const { container } = render(<Seo searchTerm={'London'} />);

        expect(metaContent(container, 'author')).toEqual('Arka Mitra');
    });

    it('should describe the page using the search term', () => {
        const { container } = render(<Seo searchTerm={'London'} />);

        expect(metaContent(container, 'description')).toEqual(
            'Displaying weather in London - Find weather about any city in the world.',
        );
    });

    it('should add the search term to the keywords', () => {
        const { container } = render(<Seo searchTerm={'London'} />);

        expect(metaContent(container, 'keywords')).toEqual(
            'London weather, weather, brishty, weather website, uk weather, world weather , London',
        );
    });

    it('should use the new search term when it changes', () => {
        const { container, rerender } = render(<Seo searchTerm={'London'} />);

        rerender(<Seo searchTerm={'Leeds'} />);

        expect(metaContent(container, 'description')).toContain('Displaying weather in Leeds');
        expect(metaContent(container, 'keywords')).toContain('Leeds weather');
        expect(metaContent(container, 'keywords')).not.toContain('London');
    });

    describe('without a search term', () => {
        it('should still describe the site and list the general keywords', () => {
            const { container } = render(<Seo />);

            expect(metaContent(container, 'description')).toContain('Find weather about any city in the world.');
            expect(metaContent(container, 'keywords')).toContain('weather, brishty, weather website, uk weather');
        });

        it('should not end the keywords with a dangling comma', () => {
            const { container } = render(<Seo />);

            expect(metaContent(container, 'keywords')?.trim().endsWith(',')).toBe(false);
        });
    });
});
