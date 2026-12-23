import React from 'react';
import userEvent from '@testing-library/user-event';
import Thanks from '../../pages/thanks';
import { onClickAboutUs, onClickReturnToHome } from '../../services/NavigationHandler';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../services/NavigationHandler');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

describe('Thanks page', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should render inside the site layout with the cookie modal', () => {
        const { getByTestId } = renderPage(<Thanks />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
    });

    it('should thank the user for their message and say that we will reply', () => {
        const { getByText } = renderPage(<Thanks />);

        expect(getByText('Thanks for dropping us a message!')).toBeInTheDocument();
        expect(getByText('We will respond back to you as soon as possible.')).toBeInTheDocument();
    });

    it('should take the user to the home page from the suggestions', () => {
        const { getByText } = renderPage(<Thanks />);

        userEvent.click(getByText('Home page'));

        expect(onClickReturnToHome).toHaveBeenCalledTimes(1);
        expect(onClickAboutUs).not.toHaveBeenCalled();
    });

    it('should take the user to the about us page from the suggestions', () => {
        const { getByText } = renderPage(<Thanks />);

        userEvent.click(getByText('About us', { selector: 'p' }));

        expect(onClickAboutUs).toHaveBeenCalledTimes(1);
        expect(onClickReturnToHome).not.toHaveBeenCalled();
    });
});
