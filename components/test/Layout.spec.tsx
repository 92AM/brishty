import React from 'react';
import { render } from '@testing-library/react';
import Layout from '../Layout';

// next/head moves its children into the document head. Here they are simply rendered in place so they can be queried.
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
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        // Layout renders a <body>. Inside the <div> that testing library renders into, React warns about that.
        const originalConsoleError = console.error;
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation((message, ...args) => {
            if (typeof message === 'string' && message.includes('validateDOMNesting')) {
                return;
            }
            originalConsoleError(message, ...args);
        });
    });

    afterEach(() => consoleErrorSpy.mockRestore());

    it('should set the page title', () => {
        const { container } = render(<Layout title={'Brishty - London weather'} />);

        expect(container.querySelector('title')).toHaveTextContent('Brishty - London weather');
    });

    it('should add the favicon and the typeahead stylesheet', () => {
        const { container } = render(<Layout />);

        expect(container.querySelector('link[rel="icon"]')).toHaveAttribute(
            'href',
            '/images/brishty-logos/B-logos_white.png',
        );
        expect(container.querySelector('link[rel="stylesheet"]')).toHaveAttribute(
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
        const { container } = render(
            <Layout>
                <main>Page content</main>
            </Layout>,
        );

        const body = container.querySelector('body') as HTMLElement;
        const parts = Array.from(body.children).map((part) => part.getAttribute('data-testid') ?? part.tagName);

        expect(parts).toEqual(['header', 'MAIN', 'footer']);
        expect(body).toHaveTextContent('Page content');
    });

    it('should use a light grey background by default', () => {
        const { container } = render(<Layout />);

        expect(container.querySelector('body')).toHaveClass('bg-gray-100');
    });

    it('should use the background it is given', () => {
        const { container } = render(<Layout background={'bg-gray-800'} />);

        expect(container.querySelector('body')).toHaveClass('bg-gray-800');
        expect(container.querySelector('body')).not.toHaveClass('bg-gray-100');
    });

    it('should work without children', () => {
        const { getByTestId } = render(<Layout />);

        expect(getByTestId('header')).toBeInTheDocument();
        expect(getByTestId('footer')).toBeInTheDocument();
    });
});
