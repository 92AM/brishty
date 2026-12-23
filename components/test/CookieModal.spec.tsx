import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import CookieModal from '../CookieModal';
import { CookieContext } from '../../contexts/CookieContext';
import { setConsentCookieValue } from '../../services/CookieService';
import { COOKIE_CONSENT_NAME } from '../../utility/constants';

jest.mock('../../services/CookieService');

describe('CookieModal', () => {
    const setConsentCookieValueMock = setConsentCookieValue as jest.Mock;

    const renderWithConsentModalDisplay = (displayCookieConsentModal: boolean) =>
        render(
            <CookieContext.Provider value={{ displayCookieConsentModal }}>
                <CookieModal />
            </CookieContext.Provider>,
        );

    beforeEach(() => jest.clearAllMocks());

    describe('when the user has not given consent yet', () => {
        it('should ask for consent', () => {
            renderWithConsentModalDisplay(true);

            expect(screen.getByText(/To make Brishty work, we log user data\./)).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Ok cool!' })).toBeInTheDocument();
        });

        it('should show a raised panel and a button that stands out from it in the dark theme', () => {
            renderWithConsentModalDisplay(true);

            const button = screen.getByRole('button', { name: 'Ok cool!' });

            expect(button.closest('.rounded-lg')).toHaveClass('bg-page', 'dark:bg-surface');
            expect(button).toHaveClass('dark:bg-gray-600', 'dark:hover:bg-gray-500');
        });

        it('should link to the privacy policy', () => {
            renderWithConsentModalDisplay(true);

            expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy-policy');
        });

        it('should not store any consent until the user agrees', () => {
            renderWithConsentModalDisplay(true);

            expect(setConsentCookieValueMock).not.toHaveBeenCalled();
        });

        it('should store the consent in the cookie when the user agrees', () => {
            renderWithConsentModalDisplay(true);

            fireEvent.click(screen.getByRole('button', { name: 'Ok cool!' }));

            expect(setConsentCookieValueMock).toHaveBeenCalledTimes(1);
            expect(setConsentCookieValueMock).toHaveBeenCalledWith(COOKIE_CONSENT_NAME, 'true');
        });

        it('should close the modal when the user agrees', () => {
            const { container } = renderWithConsentModalDisplay(true);

            fireEvent.click(screen.getByRole('button', { name: 'Ok cool!' }));

            expect(screen.queryByText(/To make Brishty work/)).not.toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Ok cool!' })).not.toBeInTheDocument();
            expect(container).toBeEmptyDOMElement();
        });
    });

    describe('when the user has already given consent', () => {
        it('should not show anything', () => {
            const { container } = renderWithConsentModalDisplay(false);

            expect(container).toBeEmptyDOMElement();
        });

        it('should not store the consent again', () => {
            renderWithConsentModalDisplay(false);

            expect(setConsentCookieValueMock).not.toHaveBeenCalled();
        });
    });

    it('should not show anything when there is no cookie context', () => {
        const { container } = render(<CookieModal />);

        expect(container).toBeEmptyDOMElement();
    });
});
