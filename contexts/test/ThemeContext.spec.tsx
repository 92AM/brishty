import React from 'react';
import { renderToString } from 'react-dom/server.node';
import { hydrateRoot } from 'react-dom/client';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ThemeContextProvider, useTheme } from '../ThemeContext';
import { THEME_STORAGE_KEY } from '../../utility/constants';
import { mockSystemTheme, removeMatchMedia } from '../../utility/test/systemTheme';

const Probe = ({ name = 'probe' }: { name?: string }) => {
    const { theme, toggleTheme } = useTheme();
    return (
        <div>
            <span>{`${name} theme: ${theme}`}</span>
            <button onClick={toggleTheme}>{`${name} toggle`}</button>
        </div>
    );
};

describe('ThemeContext', () => {
    const page = document.documentElement;

    const blockTheStorage = () =>
        jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new DOMException('The operation is insecure.', 'SecurityError');
        });

    const renderProbe = () =>
        render(
            <ThemeContextProvider>
                <Probe />
            </ThemeContextProvider>,
        );

    beforeEach(() => {
        window.localStorage.clear();
        page.removeAttribute('data-theme');
    });

    afterEach(() => {
        jest.restoreAllMocks();
        removeMatchMedia();
    });

    describe('without a provider', () => {
        it('should give the light theme, so components still work on their own', () => {
            render(<Probe />);

            expect(screen.getByText('probe theme: light')).toBeInTheDocument();
        });

        it('should not fail when something tries to switch the theme', () => {
            render(<Probe />);

            fireEvent.click(screen.getByText('probe toggle'));

            expect(screen.getByText('probe theme: light')).toBeInTheDocument();
            expect(page).not.toHaveAttribute('data-theme');
        });
    });

    describe('the theme to start with', () => {
        it('should be light when the device is light and nobody chose', () => {
            mockSystemTheme(false);

            renderProbe();

            expect(screen.getByText('probe theme: light')).toBeInTheDocument();
        });

        it('should be dark when the device is dark and nobody chose', () => {
            mockSystemTheme(true);

            renderProbe();

            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();
        });

        it('should not put anything on the page when it only follows the device, the style sheet does that', () => {
            mockSystemTheme(true);

            renderProbe();

            expect(page).not.toHaveAttribute('data-theme');
        });

        it("should be the theme the page has, which is the visitor's choice from the page script", () => {
            mockSystemTheme(false);
            page.setAttribute('data-theme', 'dark');

            renderProbe();

            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();
        });

        it('should apply a stored choice that the page script did not apply', () => {
            mockSystemTheme(false);
            window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');

            renderProbe();

            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();
            expect(page).toHaveAttribute('data-theme', 'dark');
        });

        it('should be light when the browser cannot say what the device is set to', () => {
            renderProbe();

            expect(screen.getByText('probe theme: light')).toBeInTheDocument();
        });
    });

    describe('server rendering', () => {
        it('should always render the light theme on the server, as the visitor is not known yet', () => {
            mockSystemTheme(true);
            window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');

            const html = renderToString(
                <ThemeContextProvider>
                    <Probe />
                </ThemeContextProvider>,
            );

            expect(html).toContain('probe theme: light');
        });

        it('should hydrate the light page without warnings, and only then switch to the dark theme', async () => {
            mockSystemTheme(true);
            const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
            const app = (
                <ThemeContextProvider>
                    <Probe />
                </ThemeContextProvider>
            );
            const container = document.createElement('div');
            container.innerHTML = renderToString(app);
            document.body.appendChild(container);
            expect(container).toHaveTextContent('probe theme: light');

            await act(async () => {
                hydrateRoot(container, app);
            });

            expect(errorSpy).not.toHaveBeenCalled();
            expect(container).toHaveTextContent('probe theme: dark');
            container.remove();
        });
    });

    describe('switching the theme', () => {
        beforeEach(() => mockSystemTheme(false));

        it('should go from light to dark and back', () => {
            renderProbe();

            fireEvent.click(screen.getByText('probe toggle'));
            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();

            fireEvent.click(screen.getByText('probe toggle'));
            expect(screen.getByText('probe theme: light')).toBeInTheDocument();
        });

        it('should put the theme on the page, where the style sheet picks it up', () => {
            renderProbe();

            fireEvent.click(screen.getByText('probe toggle'));
            expect(page).toHaveAttribute('data-theme', 'dark');

            fireEvent.click(screen.getByText('probe toggle'));
            expect(page).toHaveAttribute('data-theme', 'light');
        });

        it('should remember the choice for the next visit', () => {
            renderProbe();

            fireEvent.click(screen.getByText('probe toggle'));

            expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toEqual('dark');
        });

        it('should still switch when the choice cannot be remembered', () => {
            renderProbe();
            blockTheStorage();

            fireEvent.click(screen.getByText('probe toggle'));

            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();
            expect(page).toHaveAttribute('data-theme', 'dark');
        });

        it('should switch every component that uses the theme', () => {
            render(
                <ThemeContextProvider>
                    <Probe name="first" />
                    <Probe name="second" />
                </ThemeContextProvider>,
            );

            fireEvent.click(screen.getByText('first toggle'));

            expect(screen.getByText('first theme: dark')).toBeInTheDocument();
            expect(screen.getByText('second theme: dark')).toBeInTheDocument();
        });
    });

    describe('when the device changes its colour setting', () => {
        it('should follow it while the visitor has not chosen', () => {
            const system = mockSystemTheme(false);
            renderProbe();

            act(() => system.change(true));
            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();

            act(() => system.change(false));
            expect(screen.getByText('probe theme: light')).toBeInTheDocument();
        });

        it('should be ignored once the visitor has chosen', () => {
            const system = mockSystemTheme(false);
            renderProbe();
            fireEvent.click(screen.getByText('probe toggle'));

            act(() => system.change(false));
            act(() => system.change(true));

            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();
            expect(page).toHaveAttribute('data-theme', 'dark');
        });

        it('should be ignored when the visitor chose, even if the choice could not be remembered', () => {
            const system = mockSystemTheme(false);
            renderProbe();
            blockTheStorage();
            fireEvent.click(screen.getByText('probe toggle'));

            act(() => system.change(false));

            expect(screen.getByText('probe theme: dark')).toBeInTheDocument();
        });

        it('should stop listening when the page is left', () => {
            const system = mockSystemTheme(false);
            const { unmount } = renderProbe();
            expect(system.listenerCount()).toEqual(1);

            unmount();

            expect(system.listenerCount()).toEqual(0);
        });
    });
});
