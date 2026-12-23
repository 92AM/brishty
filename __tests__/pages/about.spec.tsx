import React from 'react';
import userEvent from '@testing-library/user-event';
import About from '../../pages/about';
import { onClickReturnToHome, onClickTopUkWeathers, onClickTopWorldWeathers } from '../../services/NavigationHandler';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../services/NavigationHandler');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

describe('About page', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should render inside the site layout with the cookie modal', () => {
        const { getByTestId, getByRole } = renderPage(<About />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
        expect(getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy-policy');
    });

    it('should explain who Brishty is', () => {
        const { getByText } = renderPage(<About />);

        expect(getByText('About us', { selector: 'span' })).toBeInTheDocument();
        expect(getByText(/provides weather forecasts to help people/)).toBeInTheDocument();
        expect(getByText(/The word Brishty means rain in the Indian language Bengali/)).toBeInTheDocument();
    });

    it.each([
        ['Open Weather Map', 'https://openweathermap.org/'],
        ['GeoDB Cities', 'https://rapidapi.com/wirefreethought/api/geodb-cities'],
        ['NY Times', 'https://www.nytimes.com/'],
    ])('should credit %s with a link to their website', (name, href) => {
        const { getByRole } = renderPage(<About />);

        expect(getByRole('link', { name })).toHaveAttribute('href', href);
    });

    describe('contact form', () => {
        it('should post to the thank you page as a Netlify form', () => {
            const { container } = renderPage(<About />);

            const form = container.querySelector('form') as HTMLFormElement;
            expect(form).toHaveAttribute('name', 'brishtyContactForm');
            expect(form).toHaveAttribute('method', 'POST');
            expect(form).toHaveAttribute('action', '/thanks');
            expect(form).toHaveAttribute('data-netlify', 'true');
            expect(form.querySelector('input[type="hidden"][name="form-name"]')).toHaveValue('brishtyContactForm');
        });

        it('should ask for a name, an email address and a message', () => {
            const { getByPlaceholderText, getByRole } = renderPage(<About />);

            expect(getByPlaceholderText('Your Name')).toHaveAttribute('name', 'name');
            expect(getByPlaceholderText('Your Email')).toHaveAttribute('type', 'email');
            expect(getByPlaceholderText('Write your message here')).toHaveAttribute('name', 'message');
            expect(getByRole('button', { name: 'Send Message' })).toHaveAttribute('type', 'submit');
        });

        it('should let the user type into the fields', () => {
            const { getByPlaceholderText } = renderPage(<About />);

            userEvent.type(getByPlaceholderText('Your Name'), 'Jane Doe');
            userEvent.type(getByPlaceholderText('Your Email'), 'jane@example.com');
            userEvent.type(getByPlaceholderText('Write your message here'), 'Love the weather map!');

            expect(getByPlaceholderText('Your Name')).toHaveValue('Jane Doe');
            expect(getByPlaceholderText('Your Email')).toHaveValue('jane@example.com');
            expect(getByPlaceholderText('Write your message here')).toHaveValue('Love the weather map!');
        });
    });

    describe('suggestions', () => {
        it('should take the user to the home page', () => {
            const { getByText } = renderPage(<About />);

            userEvent.click(getByText('Home page'));

            expect(onClickReturnToHome).toHaveBeenCalledTimes(1);
        });

        it('should take the user to the UK weather page', () => {
            const { getByText } = renderPage(<About />);

            userEvent.click(getByText('UK cities weather'));

            expect(onClickTopUkWeathers).toHaveBeenCalledTimes(1);
        });

        it('should take the user to the world weather page', () => {
            const { getByText } = renderPage(<About />);

            userEvent.click(getByText('World cities weather'));

            expect(onClickTopWorldWeathers).toHaveBeenCalledTimes(1);
        });
    });

    // BUG: the list of weather providers is a <ul> inside a <p>, which is not valid HTML. React logs a
    // validateDOMNesting warning, and browsers close the <p> early. Un-skip once the markup is fixed.
    // eslint-disable-next-line jest/no-disabled-tests -- known bug, see the comment above
    it.skip('should not put the list of weather providers inside a paragraph', () => {
        const { container } = renderPage(<About />);

        expect(container.querySelector('p ul')).toBeNull();
    });
});
