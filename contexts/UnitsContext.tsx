import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getInitialTemperatureUnit, storeTemperatureUnit } from '../services/TemperatureUnitService';
import { DEFAULT_TEMPERATURE_UNIT, TemperatureUnit } from '../utility/TemperatureUtility';

export interface UnitsContextProps {
    unit: TemperatureUnit;
    setUnit: (unit: TemperatureUnit) => void;
}

// What a component gets when there is no provider above it, e.g. when it is rendered on its own: Celsius.
export const UnitsContext = createContext<UnitsContextProps>({
    unit: DEFAULT_TEMPERATURE_UNIT,
    setUnit: () => undefined,
});
UnitsContext.displayName = 'UnitsContext';

export function UnitsContextProvider({ children }: { children: ReactNode }) {
    // The pages are built ahead of time, so the server (and the first render in the browser, which has to match it)
    // always uses Celsius. What the visitor chose, or the unit that suits their language, is applied right after.
    const [unit, setUnitState] = useState<TemperatureUnit>(DEFAULT_TEMPERATURE_UNIT);

    useEffect(() => {
        setUnitState(getInitialTemperatureUnit());
    }, []);

    const setUnit = useCallback((newUnit: TemperatureUnit) => {
        setUnitState(newUnit);
        storeTemperatureUnit(newUnit);
    }, []);

    const sharedState = useMemo(() => ({ unit, setUnit }), [unit, setUnit]);

    return <UnitsContext.Provider value={sharedState}>{children}</UnitsContext.Provider>;
}

/** The temperature unit the visitor wants (C or F) and a way to change it. */
export const useTemperatureUnit = (): UnitsContextProps => useContext(UnitsContext);
