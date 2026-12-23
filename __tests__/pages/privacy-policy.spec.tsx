import React from 'react';
import userEvent from '@testing-library/user-event';
import PrivacyPolicy from '../../pages/privacy-policy';
import { onClickAboutUs, onClickReturnToHome } from '../../services/NavigationHandler';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../services/NavigationHandler');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

describe('Privacy policy page', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should render inside the site layout', () => {
        const { getByRole } = renderPage(<PrivacyPolicy />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(getByRole('link', { name: 'Brishty' })).toHaveAttribute('href', '/');
    });

    it('should say that Brishty does not store consumer data', () => {
        const { getByText } = renderPage(<PrivacyPolicy />);

        expect(getByText('Privacy Policy')).toBeInTheDocument();
        expect(getByText(/we do not store any consumer data, period/)).toBeInTheDocument();
        expect(getByText(/own any backend database to store it in/)).toBeInTheDocument();
    });

    it('should be upfront that data may be supplied to Google for targeted adverts', () => {
        const { getByText } = renderPage(<PrivacyPolicy />);

        expect(
            getByText(
                /we may use consumer data and supply to Google in order to display targeted Google advertisements/,
            ),
        ).toBeInTheDocument();
    });

    it('should link to the website and to the contact form', () => {
        const { getByRole } = renderPage(<PrivacyPolicy />);

        expect(getByRole('link', { name: 'www.brishty.net' })).toHaveAttribute('href', 'https://www.brishty.net');
        expect(getByRole('link', { name: 'here' })).toHaveAttribute('href', '/about#brishty-contact-form');
    });

    it('should take the user to the home page from the suggestions', () => {
        const { getByText } = renderPage(<PrivacyPolicy />);

        userEvent.click(getByText('Home page'));

        expect(onClickReturnToHome).toHaveBeenCalledTimes(1);
    });

    it('should take the user to the about us page from the suggestions', () => {
        const { getByText } = renderPage(<PrivacyPolicy />);

        userEvent.click(getByText('About us', { selector: 'p' }));

        expect(onClickAboutUs).toHaveBeenCalledTimes(1);
    });
});
