type Listener = (event: { matches: boolean }) => void;

/**
 * Fakes what the browser says about the colour setting of the device (jsdom has no `matchMedia`). Call
 * `removeMatchMedia` after the test to get the plain jsdom window back.
 */
export const mockSystemTheme = (prefersDark: boolean) => {
    const listeners = new Set<Listener>();
    const query = {
        matches: prefersDark,
        media: '(prefers-color-scheme: dark)',
        addEventListener: jest.fn((_type: string, listener: Listener) => listeners.add(listener)),
        removeEventListener: jest.fn((_type: string, listener: Listener) => listeners.delete(listener)),
    };
    Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: jest.fn(() => query) });

    return {
        query,
        listenerCount: () => listeners.size,
        /** The visitor changes the colour setting of their device. */
        change: (matches: boolean) => {
            query.matches = matches;
            listeners.forEach((listener) => listener({ matches }));
        },
    };
};

export const removeMatchMedia = () => {
    delete (window as any).matchMedia;
};
