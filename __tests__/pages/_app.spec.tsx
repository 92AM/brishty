import React, { FC } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import { render } from '@testing-library/react';
import App from '../../pages/_app';
import * as gtag from '../../lib/gtag';
import { useCookieContext } from '../../contexts/CookieContext';
import { COOKIE_CONSENT_NAME } from '../../utility/constants';

// Next.js turns these stylesheets into <link> tags at build time. Jest cannot read CSS.
jest.mock('../../styles/globals.css', () => ({}));
jest.mock('../../styles/customStyles.css', () => ({}));
jest.mock('next/router', () => ({ useRouter: jest.fn() }));
jest.mock('../../lib/gtag');

const useRouterMock = useRouter as jest.Mock;
const pageviewMock = gtag.pageview as jest.Mock;

const SamplePageWithGreeting = ({ greeting }: { greeting?: string }) => {
    const { displayCookieConsentModal } = useCookieContext();
    return (
        <>
            <p>{greeting}</p>
            <p>{`cookie modal requested: ${displayCookieConsentModal}`}</p>
        </>
    );
};

// App takes any page component, whatever props it needs
const SamplePage = SamplePageWithGreeting as FC;

describe('App', () => {
    const routerEvents = { on: jest.fn(), off: jest.fn() };

    beforeEach(() => {
        jest.clearAllMocks();
        Cookies.remove(COOKIE_CONSENT_NAME);
        useRouterMock.mockReturnValue({ events: routerEvents });
    });

    it('should render the page it is given with the props of that page', () => {
        const { getByText } = render(<App Component={SamplePage} pageProps={{ greeting: 'Hello from the page' }} />);

        expect(getByText('Hello from the page')).toBeInTheDocument();
    });

    describe('page views', () => {
        it('should send a page view to Google Analytics when the route changes', () => {
            render(<App Component={SamplePage} pageProps={{}} />);

            expect(routerEvents.on).toHaveBeenCalledTimes(1);
            const [eventName, routeChangeHandler] = routerEvents.on.mock.calls[0];
            expect(eventName).toEqual('routeChangeComplete');

            routeChangeHandler('/weather/London');

            expect(pageviewMock).toHaveBeenCalledWith('/weather/London');
        });

        it('should not send a page view until the route changes', () => {
            render(<App Component={SamplePage} pageProps={{}} />);

            expect(pageviewMock).not.toHaveBeenCalled();
        });

        it('should stop listening to route changes when it unmounts', () => {
            const { unmount } = render(<App Component={SamplePage} pageProps={{}} />);
            const routeChangeHandler = routerEvents.on.mock.calls[0][1];

            unmount();

            expect(routerEvents.off).toHaveBeenCalledWith('routeChangeComplete', routeChangeHandler);
        });
    });

    describe('cookie consent', () => {
        it('should ask the page to display the cookie modal when the user has not consented', () => {
            const { getByText } = render(<App Component={SamplePage} pageProps={{}} />);

            expect(getByText('cookie modal requested: true')).toBeInTheDocument();
        });

        it('should remember that the user has not consented yet', () => {
            render(<App Component={SamplePage} pageProps={{}} />);

            expect(Cookies.get(COOKIE_CONSENT_NAME)).toEqual('false');
        });

        it('should not ask for consent again once the user has consented', () => {
            Cookies.set(COOKIE_CONSENT_NAME, 'true');

            const { getByText } = render(<App Component={SamplePage} pageProps={{}} />);

            expect(getByText('cookie modal requested: false')).toBeInTheDocument();
            expect(Cookies.get(COOKIE_CONSENT_NAME)).toEqual('true');
        });
    });
});
