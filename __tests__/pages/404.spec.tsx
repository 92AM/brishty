import React from 'react';
import userEvent from '@testing-library/user-event';
import Custom404 from '../../pages/404';
import {
    onClickAboutUs,
    onClickReturnToHome,
    onClickTopUkWeathers,
    onClickTopWorldWeathers,
} from '../../services/NavigationHandler';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../services/NavigationHandler');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

describe('404 page', () => {
    beforeEach(() => jest.clearAllMocks());

    it('should render inside the site layout with the cookie modal', () => {
        const { getByTestId } = renderPage(<Custom404 />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
    });

    it('should tell the user that the page could not be found and offer suggestions', () => {
        const { getByText } = renderPage(<Custom404 />);

        expect(
            getByText("Sorry, something went wrong! We couldn't find what you were looking for."),
        ).toBeInTheDocument();
        expect(getByText('Here are few suggestions for you.')).toBeInTheDocument();
    });

    it.each([
        ['Back to home', onClickReturnToHome],
        ['UK cities weather', onClickTopUkWeathers],
        ['World cities weather', onClickTopWorldWeathers],
        ['About us', onClickAboutUs],
    ])('should send the user on when they pick the "%s" suggestion', (suggestion, expectedHandler) => {
        const { getByText } = renderPage(<Custom404 />);

        userEvent.click(getByText(suggestion, { selector: 'p' }));

        expect(expectedHandler).toHaveBeenCalledTimes(1);
        [onClickReturnToHome, onClickTopUkWeathers, onClickTopWorldWeathers, onClickAboutUs]
            .filter((handler) => handler !== expectedHandler)
            .forEach((otherHandler) => expect(otherHandler).not.toHaveBeenCalled());
    });
});
