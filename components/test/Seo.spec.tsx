import React from 'react';
import { render } from '@testing-library/react';
import Seo from '../Seo';

// next/head moves its children into the document head. Here they are simply rendered in place, and React 19 then
// hoists the <meta> tags into the document head itself.
jest.mock('next/head', () => ({
    __esModule: true,
    default: ({ children }: any) => <>{children}</>,
}));

describe('Seo', () => {
    const metaContent = (name: string) => document.head.querySelector(`meta[name="${name}"]`)?.getAttribute('content');

    it('should set the viewport so the page works on small screens', () => {
        render(<Seo searchTerm={'London'} />);

        expect(metaContent('viewport')).toEqual('initial-scale=1.0, width=device-width');
    });

    it('should credit the author', () => {
        render(<Seo searchTerm={'London'} />);

        expect(metaContent('author')).toEqual('Arka Mitra');
    });

    it('should describe the page using the search term', () => {
        render(<Seo searchTerm={'London'} />);

        expect(metaContent('description')).toEqual(
            'Displaying weather in London - Find weather about any city in the world.',
        );
    });

    it('should add the search term to the keywords', () => {
        render(<Seo searchTerm={'London'} />);

        expect(metaContent('keywords')).toEqual(
            'London weather, weather, brishty, weather website, uk weather, world weather , London',
        );
    });

    it('should use the new search term when it changes', () => {
        const { rerender } = render(<Seo searchTerm={'London'} />);

        rerender(<Seo searchTerm={'Leeds'} />);

        expect(metaContent('description')).toContain('Displaying weather in Leeds');
        expect(metaContent('keywords')).toContain('Leeds weather');
        expect(metaContent('keywords')).not.toContain('London');
    });

    describe('without a search term', () => {
        it('should still describe the site and list the general keywords', () => {
            render(<Seo />);

            expect(metaContent('description')).toContain('Find weather about any city in the world.');
            expect(metaContent('keywords')).toContain('weather, brishty, weather website, uk weather');
        });

        it('should not end the keywords with a dangling comma', () => {
            render(<Seo />);

            expect(metaContent('keywords')?.trim().endsWith(',')).toBe(false);
        });
    });
});
