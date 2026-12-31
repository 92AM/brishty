import React, { act } from 'react';
import { hydrateRoot, Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server.node';
import { fireEvent, render, screen } from '@testing-library/react';
import Footer from '../Footer';
import { fireGoogleAnalyticsEvent } from '../../utility/BrishtyUtility';
import {
    GA_EVENT_NAVIGATED_ABOUT_US_ID,
    GA_EVENT_NAVIGATED_ARKA_MITRA_WEBSITE_ID,
    GA_EVENT_NAVIGATED_CONTACT_US_ID,
    GA_EVENT_NAVIGATED_ICONS_ID,
    GA_EVENT_NAVIGATED_PRIVACY_POLICY_ID,
    GA_EVENT_OPENED_TIP_JAR_ID,
} from '../../utility/constants';

jest.mock('../../utility/BrishtyUtility');

describe('Footer', () => {
    const fireGoogleAnalyticsEventMock = fireGoogleAnalyticsEvent as jest.Mock;

    beforeEach(() => jest.clearAllMocks());

    afterEach(() => jest.useRealTimers());

    // Pages like About are built ahead of time, so the server's year is the year of the last deploy.
    it('should not clash with a page that was built last year, and should show the new year', async () => {
        jest.useFakeTimers().setSystemTime(new Date('2026-12-31T12:00:00Z'));
        const container = document.createElement('div');
        container.innerHTML = renderToString(<Footer />);
        document.body.appendChild(container);
        jest.setSystemTime(new Date('2027-01-01T12:00:00Z'));
        const onRecoverableError = jest.fn();

        let root: Root;
        await act(async () => {
            root = hydrateRoot(container, <Footer />, { onRecoverableError });
        });

        try {
            expect(onRecoverableError).not.toHaveBeenCalled();
            expect(container).toHaveTextContent('Brishty © 2027');
        } finally {
            act(() => root.unmount());
            container.remove();
        }
    });

    it('should credit Geoapify and OpenStreetMap for the location search, as the free plan requires', () => {
        render(<Footer />);

        const geoapify = screen.getByRole('link', { name: 'Geoapify' });
        expect(geoapify).toHaveAttribute('href', 'https://www.geoapify.com/');
        // Geoapify asks for a link that search engines follow
        expect(geoapify.getAttribute('rel')).not.toContain('nofollow');
        expect(screen.getByRole('link', { name: 'OpenStreetMap contributors' })).toHaveAttribute(
            'href',
            'https://www.openstreetmap.org/copyright',
        );
    });

    describe('the tip jar', () => {
        const tipJar = () => screen.queryByRole('link', { name: 'Buy me a coffee' });

        it('should lead to the Ko-fi page of the creator', () => {
            render(<Footer />);

            expect(tipJar()).toHaveAttribute('href', 'https://ko-fi.com/arkamitra');
        });

        it('should not be shown while there is no link for it', () => {
            render(<Footer tipJarUrl="" />);

            expect(tipJar()).not.toBeInTheDocument();
        });

        it('should open in a new tab when there is a link', () => {
            render(<Footer tipJarUrl="https://ko-fi.com/example" />);

            expect(tipJar()).toHaveAttribute('href', 'https://ko-fi.com/example');
            expect(tipJar()).toHaveAttribute('target', '_blank');
            expect(tipJar()).toHaveAttribute('rel', 'noopener noreferrer');
        });

        it('should tell google analytics when it is clicked', () => {
            render(<Footer tipJarUrl="https://ko-fi.com/example" />);

            fireEvent.click(tipJar() as HTMLElement);

            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith(
                expect.objectContaining({ action: 'opened-tip-jar', value: GA_EVENT_OPENED_TIP_JAR_ID }),
            );
        });
    });

    it('should show the logo and the tagline', () => {
        render(<Footer />);

        expect(screen.getByAltText('Brishty logo')).toHaveAttribute(
            'src',
            '/images/brishty-logos/brishty-mark-white.svg',
        );
        expect(screen.getByRole('heading', { name: 'Find weather today!' })).toBeInTheDocument();
    });

    it('should link to the privacy policy, about us, contact us and icons pages', () => {
        render(<Footer />);

        expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy-policy');
        expect(screen.getByRole('link', { name: 'About us' })).toHaveAttribute('href', '/about');
        expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/about#brishty-contact-form');
        expect(screen.getByRole('link', { name: 'Icons' })).toHaveAttribute('href', '/icons');
    });

    it('should link to the website of the creator', () => {
        render(<Footer />);

        expect(screen.getByRole('link', { name: 'Arka Mitra' })).toHaveAttribute('href', 'https://www.arkamitra.com');
        expect(screen.getByText(/Created by/)).toBeInTheDocument();
    });

    it('should credit Open-Meteo for the weather data, as its licence (CC BY 4.0) requires', () => {
        render(<Footer />);

        expect(screen.getByText(/Weather data by/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Open-Meteo.com' })).toHaveAttribute('href', 'https://open-meteo.com/');
    });

    it('should show the copyright for the current year', () => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2031-06-15T12:00:00Z'));

        render(<Footer />);

        expect(screen.getByText('Brishty © 2031')).toBeInTheDocument();
    });

    it.each([
        ['Privacy policy', 'navigated-to-privacy-policy-page', GA_EVENT_NAVIGATED_PRIVACY_POLICY_ID],
        ['About us', 'navigated-to-about-us-page', GA_EVENT_NAVIGATED_ABOUT_US_ID],
        ['Contact us', 'navigated-to-contact-us-page', GA_EVENT_NAVIGATED_CONTACT_US_ID],
        ['Icons', 'navigated-to-icons-page', GA_EVENT_NAVIGATED_ICONS_ID],
        ['Arka Mitra', 'navigated-to-arka-mitra-website', GA_EVENT_NAVIGATED_ARKA_MITRA_WEBSITE_ID],
    ])('should tell google analytics when the %s link is clicked', (linkName, action, value) => {
        render(<Footer />);

        fireEvent.click(screen.getByRole('link', { name: linkName }));

        expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledTimes(1);
        expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith(
            expect.objectContaining({ action, category: 'navigated', value }),
        );
    });

    it('should not tell google analytics anything until a link is clicked', () => {
        render(<Footer />);

        expect(fireGoogleAnalyticsEventMock).not.toHaveBeenCalled();
    });
});
