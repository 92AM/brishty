import React from 'react';
import { render, screen } from '@testing-library/react';
import Layout from '../Layout';

// next/head moves its children into the document head. Here they are simply rendered in place, and React 19 then
// hoists the <title> and the icon <link> into the document head itself.
jest.mock('next/head', () => ({
    __esModule: true,
    default: ({ children }: any) => <>{children}</>,
}));
jest.mock('../Header', () => ({ __esModule: true, default: () => <div data-testid="header" /> }));
jest.mock('../Footer', () => ({ __esModule: true, default: () => <div data-testid="footer" /> }));
jest.mock('../Seo', () => ({
    __esModule: true,
    default: ({ searchTerm }: any) => <div data-testid="seo" data-search-term={searchTerm} />,
}));

describe('Layout', () => {
    // The header is the first thing inside the element that Layout puts the page in.
    const getPageElement = () => screen.getByTestId('header').parentElement as HTMLElement;

    it('should set the page title', () => {
        render(<Layout title={'Brishty - London weather'} />);

        expect(document.querySelector('title')).toHaveTextContent('Brishty - London weather');
    });

    it('should add the favicons, the Apple touch icon and the browser colour', () => {
        render(<Layout />);

        expect(document.querySelector('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
            'href',
            '/favicon.svg',
        );
        expect(document.querySelector('link[rel="icon"][sizes="48x48"]')).toHaveAttribute('href', '/favicon.ico');
        expect(document.querySelector('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
        expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#1f2937');
    });

    it('should add the typeahead stylesheet', () => {
        render(<Layout />);

        expect(document.querySelector('link[rel="stylesheet"]')).toHaveAttribute(
            'href',
            'https://unpkg.com/react-bootstrap-typeahead/css/Typeahead.css',
        );
    });

    it('should ask users without javascript to enable it', () => {
        const { container } = render(<Layout />);

        expect(container.querySelector('noscript')).toBeInTheDocument();
    });

    it('should pass the search term on to the SEO tags', () => {
        const { getByTestId } = render(<Layout searchTerm={'Leeds'} />);

        expect(getByTestId('seo')).toHaveAttribute('data-search-term', 'Leeds');
    });

    it('should show the header, then the page content, then the footer', () => {
        render(
            <Layout>
                <main>Page content</main>
            </Layout>,
        );

        const page = getPageElement();
        const parts = Array.from(page.children).map((part) => part.getAttribute('data-testid') ?? part.tagName);

        expect(parts).toEqual(['header', 'MAIN', 'footer']);
        expect(page).toHaveTextContent('Page content');
    });

    it('should use the page background colour by default, light grey in the light theme', () => {
        render(<Layout />);

        expect(getPageElement()).toHaveClass('bg-page');
    });

    it('should use the background it is given', () => {
        render(<Layout background={'bg-gray-800'} />);

        expect(getPageElement()).toHaveClass('bg-gray-800');
        expect(getPageElement()).not.toHaveClass('bg-page');
    });

    it('should work without children', () => {
        const { getByTestId } = render(<Layout />);

        expect(getByTestId('header')).toBeInTheDocument();
        expect(getByTestId('footer')).toBeInTheDocument();
    });
});
