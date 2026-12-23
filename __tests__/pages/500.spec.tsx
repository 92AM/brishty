import React from 'react';
import Custom500 from '../../pages/500';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

describe('500 page', () => {
    it('should render inside the site layout with the cookie modal', () => {
        const { getByTestId } = renderPage(<Custom500 />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
    });

    it('should tell the user that the server responded with a 500', () => {
        const { getByText } = renderPage(<Custom500 />);

        expect(getByText(/Brishty is down, seems like server responded back with with code 500/)).toBeInTheDocument();
    });

    it('should apologise to the user', () => {
        const { getByText } = renderPage(<Custom500 />);

        expect(getByText(/We deeply apologies for any inconvenience this may cause/)).toBeInTheDocument();
    });
});
