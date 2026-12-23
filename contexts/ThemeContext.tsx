import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { applyTheme, getChosenTheme, getSystemTheme, storeTheme, watchSystemTheme } from '../services/ThemeService';
import { DEFAULT_THEME, Theme } from '../utility/ThemeUtility';

export interface ThemeContextProps {
    theme: Theme;
    toggleTheme: () => void;
}

// What a component gets when there is no provider above it, e.g. when it is rendered on its own: light.
export const ThemeContext = createContext<ThemeContextProps>({
    theme: DEFAULT_THEME,
    toggleTheme: () => undefined,
});
ThemeContext.displayName = 'ThemeContext';

/**
 * Knows which theme the visitor sees, so that the switch can show it and change it. The colours themselves do not
 * depend on this: the style sheet picks them from the page (`<html data-theme>`) or from the device setting, so the
 * first paint is right whatever this knows.
 */
export function ThemeContextProvider({ children }: { children: ReactNode }) {
    // The pages are built ahead of time, so the server (and the first render in the browser, which has to match it)
    // always says light. The real theme is found right after.
    const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

    useEffect(() => {
        const chosenTheme = getChosenTheme();
        // Normally the page script has done this already. It is done here too, for when that script did not run.
        if (chosenTheme) {
            applyTheme(chosenTheme);
        }
        setTheme(chosenTheme ?? getSystemTheme());

        // Without a choice the page follows the device, also when the device changes its setting while the page is open.
        return watchSystemTheme((systemTheme) => {
            if (!getChosenTheme()) {
                setTheme(systemTheme);
            }
        });
    }, []);

    const toggleTheme = useCallback(() => {
        const newTheme: Theme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        applyTheme(newTheme);
        storeTheme(newTheme);
    }, [theme]);

    const sharedState = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

    return <ThemeContext.Provider value={sharedState}>{children}</ThemeContext.Provider>;
}

/** The theme the visitor sees (light or dark) and a way to switch it. */
export const useTheme = (): ThemeContextProps => useContext(ThemeContext);
