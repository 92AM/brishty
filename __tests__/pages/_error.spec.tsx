import React from 'react';
import userEvent from '@testing-library/user-event';
import ErrorPage from '../../pages/_error';
import { onClickAboutUs, onClickReturnToHome } from '../../services/NavigationHandler';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('../../services/NavigationHandler');
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

describe('Error page', () => {
    describe('getInitialProps', () => {
        it('should use the status code of the server response', () => {
            expect(ErrorPage.getInitialProps({ res: { statusCode: 503 }, err: { statusCode: 500 } })).toEqual({
                statusCode: 503,
            });
        });

        it('should use the status code of the error when there is no server response', () => {
            expect(ErrorPage.getInitialProps({ res: undefined, err: { statusCode: 500 } })).toEqual({
                statusCode: 500,
            });
        });

        it('should default to 404 when there is neither a response nor an error', () => {
            expect(ErrorPage.getInitialProps({ res: undefined, err: undefined })).toEqual({ statusCode: 404 });
        });

        it('should leave the status code undefined for a client side error without a status code', () => {
            expect(ErrorPage.getInitialProps({ res: undefined, err: {} })).toEqual({ statusCode: undefined });
        });
    });

    describe('component', () => {
        beforeEach(() => jest.clearAllMocks());

        it('should render inside the site layout with the cookie modal', () => {
            const { getByTestId } = renderPage(<ErrorPage statusCode={500} />);

            expect(document.title).toEqual('Brishty - search for weather');
            expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
        });

        it('should show the status code of an error that happened on the server', () => {
            const { getByText } = renderPage(<ErrorPage statusCode={502} />);

            expect(getByText('Seems like an error 502 occurred on server.')).toBeInTheDocument();
            expect(getByText(/We deeply apologies for any inconvenience this may cause/)).toBeInTheDocument();
        });

        it('should offer suggestions after a server error', () => {
            const { getByText } = renderPage(<ErrorPage statusCode={500} />);

            expect(getByText('Meanwhile, here are few suggestion(s) for you.')).toBeInTheDocument();
            expect(getByText('Back to home')).toBeInTheDocument();
            expect(getByText('About us', { selector: 'p' })).toBeInTheDocument();
        });

        it('should take the user to the home page from the suggestions', () => {
            const { getByText } = renderPage(<ErrorPage statusCode={500} />);

            userEvent.click(getByText('Back to home'));

            expect(onClickReturnToHome).toHaveBeenCalledTimes(1);
            expect(onClickAboutUs).not.toHaveBeenCalled();
        });

        it('should take the user to the about us page from the suggestions', () => {
            const { getByText } = renderPage(<ErrorPage statusCode={500} />);

            userEvent.click(getByText('About us', { selector: 'p' }));

            expect(onClickAboutUs).toHaveBeenCalledTimes(1);
            expect(onClickReturnToHome).not.toHaveBeenCalled();
        });

        it('should say the error happened on the client, without suggestions, when there is no status code', () => {
            const { getByText, queryByText } = renderPage(<ErrorPage statusCode={undefined} />);

            expect(getByText('Brishty is currently down, seems like an error occurred on client.')).toBeInTheDocument();
            expect(queryByText('Meanwhile, here are few suggestion(s) for you.')).not.toBeInTheDocument();
            expect(queryByText('Back to home')).not.toBeInTheDocument();
        });
    });
});
