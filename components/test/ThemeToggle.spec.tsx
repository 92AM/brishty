import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ThemeToggle from '../ThemeToggle';
import { ThemeContextProvider } from '../../contexts/ThemeContext';
import { THEME_STORAGE_KEY } from '../../utility/constants';
import { mockSystemTheme, removeMatchMedia } from '../../utility/test/systemTheme';

describe('ThemeToggle', () => {
    const page = document.documentElement;

    const renderToggle = () =>
        render(
            <ThemeContextProvider>
                <ThemeToggle />
            </ThemeContextProvider>,
        );

    const toggle = () => screen.getByRole('switch', { name: 'Dark mode' });

    beforeEach(() => {
        window.localStorage.clear();
        page.removeAttribute('data-theme');
        mockSystemTheme(false);
    });

    afterEach(() => {
        jest.restoreAllMocks();
        removeMatchMedia();
    });

    it('should be a switch called "Dark mode" that is off in the light theme', () => {
        renderToggle();

        expect(toggle()).toHaveAttribute('aria-checked', 'false');
    });

    it('should be on when the device is dark', () => {
        mockSystemTheme(true);

        renderToggle();

        expect(toggle()).toHaveAttribute('aria-checked', 'true');
    });

    it('should switch the whole site to dark, and remember it, when it is clicked', () => {
        renderToggle();

        fireEvent.click(toggle());

        expect(toggle()).toHaveAttribute('aria-checked', 'true');
        expect(page).toHaveAttribute('data-theme', 'dark');
        expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toEqual('dark');
    });

    it('should switch back to light when it is clicked again', () => {
        renderToggle();

        fireEvent.click(toggle());
        fireEvent.click(toggle());

        expect(toggle()).toHaveAttribute('aria-checked', 'false');
        expect(page).toHaveAttribute('data-theme', 'light');
    });

    it('should be a real button, so that the keyboard and screen readers work', () => {
        renderToggle();

        expect(toggle().tagName).toEqual('BUTTON');
        expect(toggle()).toHaveAttribute('type', 'button');
    });

    it('should show a moon in the light theme and a sun in the dark theme, picked by the style sheet', () => {
        const { container } = renderToggle();

        // Both icons are always in the page: the style sheet shows the right one, so the icon is right on the
        // first paint, without waiting for the script to know the theme.
        const moon = container.querySelector('svg[data-icon="moon"]');
        const sun = container.querySelector('svg[data-icon="sun"]');
        expect(moon).toHaveClass('dark:hidden');
        expect(sun).toHaveClass('hidden', 'dark:block');
        expect(moon).toHaveAttribute('aria-hidden', 'true');
        expect(sun).toHaveAttribute('aria-hidden', 'true');
    });
});
