import React from 'react';
import fs from 'fs';
import path from 'path';
import { waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import About from '../../pages/about';
import {
    onClickReturnToHome,
    onClickTopUkWeathers,
    onClickTopWorldWeathers,
    onContactFormSent,
} from '../../services/NavigationHandler';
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
        ['Open-Meteo.com', 'https://open-meteo.com/'],
        ['Open Weather Map', 'https://openweathermap.org/'],
        ['NASA GIBS', 'https://earthdata.nasa.gov/gibs'],
        ['GeoDB Cities', 'https://rapidapi.com/wirefreethought/api/geodb-cities'],
    ])('should credit %s with a link to their website', (name, href) => {
        const { getAllByRole } = renderPage(<About />);

        // the footer repeats the Open-Meteo credit, so more than one link may have the name
        expect(getAllByRole('link', { name }).map((link) => link.getAttribute('href'))).toContain(href);
    });

    describe('contact form', () => {
        it('should keep the fields and the send button visible on the form in the dark theme', () => {
            const { getByPlaceholderText, getByRole } = renderPage(<About />);

            ['Your Name', 'Your Email', 'Write your message here'].forEach((placeholder) => {
                expect(getByPlaceholderText(placeholder)).toHaveClass('dark:bg-sunken', 'dark:border-line');
            });
            expect(getByRole('button', { name: 'Send Message' })).toHaveClass(
                'dark:bg-gray-600',
                'dark:hover:bg-gray-500',
            );
        });

        // Pages rendered by Next.js can't be scanned by Netlify for forms, so the form is declared in a static file
        // (https://opennext.js.org/netlify/forms). Netlify only accepts the form and field names it found in there.
        describe('Netlify form detection (public/__forms.html)', () => {
            const staticForm = () => {
                const html = fs.readFileSync(path.join(__dirname, '../../public/__forms.html'), 'utf8');
                const host = document.createElement('div');
                host.innerHTML = (html.match(/<form[\s\S]*<\/form>/) as RegExpMatchArray)[0];
                return host.querySelector('form') as HTMLFormElement;
            };

            it('should declare the contact form as a Netlify form', () => {
                const form = staticForm();

                expect(form).toHaveAttribute('name', 'brishtyContactForm');
                expect(form).toHaveAttribute('data-netlify', 'true');
                expect(form.querySelector('input[type="hidden"][name="form-name"]')).toHaveValue('brishtyContactForm');
            });

            it('should have exactly the fields of the form on the page, or Netlify would reject the submission', () => {
                const { container } = renderPage(<About />);
                const fieldNames = (form: HTMLFormElement) =>
                    Array.from(form.querySelectorAll('input, textarea, select'))
                        .map((field) => field.getAttribute('name'))
                        .sort();

                expect(fieldNames(staticForm())).toEqual(
                    fieldNames(container.querySelector('form') as HTMLFormElement),
                );
            });
        });

        it('should fall back to a plain form post to that file when JavaScript is off', () => {
            const { container } = renderPage(<About />);

            const form = container.querySelector('form') as HTMLFormElement;
            expect(form).toHaveAttribute('name', 'brishtyContactForm');
            expect(form).toHaveAttribute('method', 'POST');
            expect(form).toHaveAttribute('action', '/__forms.html');
            expect(form.querySelector('input[type="hidden"][name="form-name"]')).toHaveValue('brishtyContactForm');
        });

        describe('sending', () => {
            const fetchMock = jest.fn();

            beforeEach(() => {
                (global as any).fetch = fetchMock;
                fetchMock.mockReset();
            });

            const fillInAndSend = (renderResult: ReturnType<typeof renderPage>) => {
                const { getByPlaceholderText, getByRole } = renderResult;
                userEvent.type(getByPlaceholderText('Your Name'), 'Jane Doe');
                userEvent.type(getByPlaceholderText('Your Email'), 'jane@example.com');
                userEvent.type(getByPlaceholderText('Write your message here'), 'Love the weather map!');
                userEvent.click(getByRole('button', { name: 'Send Message' }));
            };

            it('should post the fields to the static forms file and then show the thank you page', async () => {
                fetchMock.mockResolvedValue({ ok: true });

                fillInAndSend(renderPage(<About />));

                await waitFor(() => expect(onContactFormSent).toHaveBeenCalledTimes(1));
                expect(fetchMock).toHaveBeenCalledTimes(1);
                const [url, init] = fetchMock.mock.calls[0];
                expect(url).toEqual('/__forms.html');
                expect(init.method).toEqual('POST');
                expect(init.headers).toEqual({ 'Content-Type': 'application/x-www-form-urlencoded' });
                expect(new URLSearchParams(init.body).get('form-name')).toEqual('brishtyContactForm');
                expect(Object.fromEntries(new URLSearchParams(init.body))).toEqual({
                    'form-name': 'brishtyContactForm',
                    name: 'Jane Doe',
                    email: 'jane@example.com',
                    message: 'Love the weather map!',
                });
            });

            it('should not leave the page, and say so, when the message could not be sent', async () => {
                fetchMock.mockResolvedValue({ ok: false, status: 500 });

                const result = renderPage(<About />);
                fillInAndSend(result);

                expect(await result.findByRole('alert')).toHaveTextContent(/could not be sent/);
                expect(onContactFormSent).not.toHaveBeenCalled();
                expect(result.getByRole('button', { name: 'Send Message' })).toBeEnabled();
            });

            it('should say so when the request itself fails, for example when offline', async () => {
                fetchMock.mockRejectedValue(new Error('Failed to fetch'));

                const result = renderPage(<About />);
                fillInAndSend(result);

                expect(await result.findByRole('alert')).toHaveTextContent(/could not be sent/);
                expect(onContactFormSent).not.toHaveBeenCalled();
            });

            it('should stop a second click while the message is being sent', async () => {
                let finish: (value: unknown) => void = () => undefined;
                fetchMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));

                const result = renderPage(<About />);
                fillInAndSend(result);

                expect(await result.findByRole('button', { name: 'Sending...' })).toBeDisabled();
                finish({ ok: true });
                await waitFor(() => expect(onContactFormSent).toHaveBeenCalledTimes(1));
            });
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

    it('should not put the list of weather providers inside a paragraph', () => {
        const { container } = renderPage(<About />);

        expect(container.querySelector('p ul')).toBeNull();
    });
});
