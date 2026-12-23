import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { CookieModalLoader } from '../CookieModalLoader';
import { CookieContext } from '../../contexts/CookieContext';

jest.mock('../../services/CookieService');

const renderLoader = (displayCookieConsentModal: boolean) =>
    render(
        <CookieContext.Provider value={{ displayCookieConsentModal }}>
            <CookieModalLoader />
        </CookieContext.Provider>,
    );

describe('CookieModalLoader', () => {
    it('should show nothing while the cookie modal is loading', async () => {
        const { container } = renderLoader(true);

        expect(container).toBeEmptyDOMElement();

        // let the lazy load finish before the test ends
        await screen.findByRole('button', { name: 'Ok cool!' });
    });

    it('should load the cookie modal and show it when consent is needed', async () => {
        renderLoader(true);

        expect(await screen.findByRole('button', { name: 'Ok cool!' })).toBeInTheDocument();
        expect(screen.getByText(/To make Brishty work, we log user data\./)).toBeInTheDocument();
    });

    it('should show nothing, even once loaded, when consent was already given', async () => {
        const { container } = renderLoader(false);

        await act(async () => {
            await Promise.resolve();
        });

        expect(container).toBeEmptyDOMElement();
    });
});
