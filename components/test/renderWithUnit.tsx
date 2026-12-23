import React, { ReactElement } from 'react';
import { render, RenderResult } from '@testing-library/react';
import { UnitsContext } from '../../contexts/UnitsContext';
import { TemperatureUnit } from '../../utility/TemperatureUtility';

/**
 * Renders a component as if the visitor had picked the given temperature unit, without the local storage or the
 * language of the browser getting involved. Without this the components get Celsius, which is what they show when
 * they are rendered on their own.
 */
export const renderWithUnit = (ui: ReactElement, unit: TemperatureUnit): RenderResult =>
    render(<UnitsContext.Provider value={{ unit, setUnit: jest.fn() }}>{ui}</UnitsContext.Provider>);
