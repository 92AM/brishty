import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import Header from '../Header';
import { UnitsContextProvider } from '../../contexts/UnitsContext';
import { ThemeContextProvider } from '../../contexts/ThemeContext';
import { mockSystemTheme, removeMatchMedia } from '../../utility/test/systemTheme';
import { fireGoogleAnalyticsEvent } from '../../utility/BrishtyUtility';
import {
    GA_EVENT_INTERACTION_EXPAND_NAV_BAR_SEARCH_BOX_ID,
    GA_EVENT_NAVIGATED_ABOUT_US_ID,
    GA_EVENT_NAVIGATED_CONTACT_US_ID,
    GA_EVENT_NAVIGATED_ICONS_ID,
} from '../../utility/constants';

jest.mock('../../utility/BrishtyUtility');
jest.mock('../NavSearch', () => ({
    __esModule: true,
    default: ({ searchContentNode, setDisplayNavSearch }: any) => (
        <div data-testid="nav-search" ref={searchContentNode}>
            <button onClick={() => setDisplayNavSearch(false)}>close search from inside</button>
        </div>
    ),
}));

describe('Header', () => {
    const fireGoogleAnalyticsEventMock = fireGoogleAnalyticsEvent as jest.Mock;

    const searchToggle = (container: HTMLElement) => container.querySelector('#search-toggle') as HTMLButtonElement;
    const menuToggle = (container: HTMLElement) => container.querySelector('#nav-toggle') as HTMLButtonElement;
    const navContent = (container: HTMLElement) => container.querySelector('#nav-content') as HTMLElement;

    beforeEach(() => jest.clearAllMocks());

    describe('links', () => {
        it('should link the logo and the name to the home page', () => {
            render(<Header />);

            expect(screen.getByRole('link', { name: 'Brishty' })).toHaveAttribute('href', '/');
            expect(screen.getByAltText('Brishty logo').closest('a')).toHaveAttribute('href', '/');
            expect(screen.getByAltText('Brishty logo')).toHaveAttribute(
                'src',
                '/images/brishty-logos/brishty-mark-white.svg',
            );
        });

        it('should link to the about, contact us and icons pages', () => {
            render(<Header />);

            expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
            expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute(
                'href',
                '/about#brishty-contact-form',
            );
            expect(screen.getByRole('link', { name: 'Icons' })).toHaveAttribute('href', '/icons');
        });

        it.each([
            ['About', 'navigated-to-about-us-page', GA_EVENT_NAVIGATED_ABOUT_US_ID],
            ['Contact us', 'navigated-to-contact-us-page', GA_EVENT_NAVIGATED_CONTACT_US_ID],
            ['Icons', 'navigated-to-icons-page', GA_EVENT_NAVIGATED_ICONS_ID],
        ])('should tell google analytics when the %s link is clicked', (linkName, action, value) => {
            render(<Header />);

            fireEvent.click(screen.getByRole('link', { name: linkName }));

            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledTimes(1);
            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith(
                expect.objectContaining({ action, category: 'navigated', value }),
            );
        });
    });

    describe('temperature unit switch', () => {
        afterEach(() => {
            jest.restoreAllMocks();
            window.localStorage.clear();
        });

        it('should have the switch with the other links, so it is in the menu on small screens and in the header on large ones', () => {
            const { container } = render(<Header />);

            const group = within(navContent(container)).getByRole('radiogroup', { name: 'Temperature unit' });

            expect(
                within(group)
                    .getAllByRole('radio')
                    .map((radio) => radio.textContent),
            ).toEqual(['°C', '°F']);
        });

        it('should be hidden with the other links until the menu is opened on small screens', () => {
            const { container } = render(<Header />);
            expect(navContent(container)).toHaveClass('hidden');

            fireEvent.click(menuToggle(container));

            expect(navContent(container)).not.toHaveClass('hidden');
            expect(within(navContent(container)).getByRole('radiogroup')).toBeInTheDocument();
        });

        it('should let the visitor pick the unit from the header', () => {
            jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
            window.localStorage.clear();
            render(
                <UnitsContextProvider>
                    <Header />
                </UnitsContextProvider>,
            );
            expect(screen.getByRole('radio', { name: '°C' })).toHaveAttribute('aria-checked', 'true');

            fireEvent.click(screen.getByRole('radio', { name: '°F' }));

            expect(screen.getByRole('radio', { name: '°F' })).toHaveAttribute('aria-checked', 'true');
            expect(screen.getByRole('radio', { name: '°C' })).toHaveAttribute('aria-checked', 'false');
        });
    });

    describe('dark mode switch', () => {
        afterEach(() => {
            removeMatchMedia();
            document.documentElement.removeAttribute('data-theme');
            window.localStorage.clear();
        });

        it('should be in the nav links, which the burger menu opens on small screens, after the unit switch', () => {
            const { container } = render(<Header />);

            const unitSwitch = within(navContent(container)).getByRole('radiogroup', { name: 'Temperature unit' });
            const themeSwitch = within(navContent(container)).getByRole('switch', { name: 'Dark mode' });

            expect(unitSwitch.compareDocumentPosition(themeSwitch) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        });

        it('should switch the site between light and dark from the header', () => {
            mockSystemTheme(false);
            render(
                <ThemeContextProvider>
                    <Header />
                </ThemeContextProvider>,
            );
            expect(screen.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'false');

            fireEvent.click(screen.getByRole('switch', { name: 'Dark mode' }));

            expect(screen.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true');
            expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
        });
    });

    describe('burger menu', () => {
        it('should hide the nav links on small screens until the menu is opened', () => {
            const { container } = render(<Header />);

            expect(navContent(container)).toHaveClass('hidden');
        });

        it('should show the nav links when the burger menu is clicked', () => {
            const { container } = render(<Header />);

            fireEvent.click(menuToggle(container));

            expect(navContent(container)).not.toHaveClass('hidden');
        });

        it('should hide the nav links again when the burger menu is clicked twice', () => {
            const { container } = render(<Header />);

            fireEvent.click(menuToggle(container));
            fireEvent.click(menuToggle(container));

            expect(navContent(container)).toHaveClass('hidden');
        });

        it('should turn the burger icon into a cross while the menu is open', () => {
            const { container } = render(<Header />);
            const iconPath = () => menuToggle(container).querySelector('path')?.getAttribute('d');
            const closedIconPath = iconPath();

            fireEvent.click(menuToggle(container));

            expect(iconPath()).not.toEqual(closedIconPath);
            fireEvent.click(menuToggle(container));
            expect(iconPath()).toEqual(closedIconPath);
        });
    });

    describe('search', () => {
        it('should not show the nav search at first', () => {
            render(<Header />);

            expect(screen.queryByTestId('nav-search')).not.toBeInTheDocument();
        });

        it('should show the nav search when the search icon is clicked', () => {
            const { container } = render(<Header />);

            fireEvent.click(searchToggle(container));

            expect(screen.getByTestId('nav-search')).toBeInTheDocument();
        });

        it('should hide the nav search when the search icon is clicked again', () => {
            const { container } = render(<Header />);

            fireEvent.click(searchToggle(container));
            fireEvent.click(searchToggle(container));

            expect(screen.queryByTestId('nav-search')).not.toBeInTheDocument();
        });

        it('should swap the search icon for a close icon while the nav search is open', () => {
            const { container } = render(<Header />);

            expect(searchToggle(container).querySelector('svg')).toHaveAttribute('viewBox', '0 0 20 20');

            fireEvent.click(searchToggle(container));
            expect(searchToggle(container).querySelector('svg')).toHaveAttribute('viewBox', '0 0 24 24');

            fireEvent.click(searchToggle(container));
            expect(searchToggle(container).querySelector('svg')).toHaveAttribute('viewBox', '0 0 20 20');
        });

        it('should tell google analytics when the search icon is clicked', () => {
            const { container } = render(<Header />);

            fireEvent.click(searchToggle(container));

            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledTimes(1);
            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith({
                action: 'expand-nav-bar-search-box',
                category: 'interaction',
                label: 'User clicked on nav bar search icon to expand the search box.',
                value: GA_EVENT_INTERACTION_EXPAND_NAV_BAR_SEARCH_BOX_ID,
            });
        });

        it('should hide the nav search when the search icon loses focus', () => {
            const { container } = render(<Header />);
            fireEvent.click(searchToggle(container));

            fireEvent.blur(searchToggle(container));

            expect(screen.queryByTestId('nav-search')).not.toBeInTheDocument();
        });

        it('should keep the nav search when the search icon loses focus because the user clicked inside the search', () => {
            const { container } = render(<Header />);
            fireEvent.click(searchToggle(container));
            fireEvent.mouseDown(screen.getByTestId('nav-search'));

            fireEvent.blur(searchToggle(container));

            expect(screen.getByTestId('nav-search')).toBeInTheDocument();
        });

        it('should hide the nav search when the search icon loses focus because the user clicked elsewhere', () => {
            const { container } = render(<Header />);
            fireEvent.click(searchToggle(container));
            fireEvent.mouseDown(screen.getByTestId('nav-search'));
            fireEvent.mouseDown(document.body);

            fireEvent.blur(searchToggle(container));

            expect(screen.queryByTestId('nav-search')).not.toBeInTheDocument();
        });

        it('should let the nav search close itself', () => {
            const { container } = render(<Header />);
            fireEvent.click(searchToggle(container));

            fireEvent.click(screen.getByText('close search from inside'));

            expect(screen.queryByTestId('nav-search')).not.toBeInTheDocument();
        });

        it('should stop listening for clicks on the page when it is removed', () => {
            const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
            const { unmount } = render(<Header />);

            unmount();

            expect(removeEventListenerSpy).toHaveBeenCalledWith('mousedown', expect.any(Function));
            removeEventListenerSpy.mockRestore();
        });
    });
});
