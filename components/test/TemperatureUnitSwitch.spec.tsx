import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TemperatureUnitSwitch from '../TemperatureUnitSwitch';
import { UnitsContextProvider } from '../../contexts/UnitsContext';
import { storeTemperatureUnit } from '../../services/TemperatureUnitService';
import { TEMPERATURE_UNIT_STORAGE_KEY } from '../../utility/constants';

jest.mock('../../services/TemperatureUnitService', () => {
    const actual = jest.requireActual('../../services/TemperatureUnitService');
    return { ...actual, storeTemperatureUnit: jest.fn(actual.storeTemperatureUnit) };
});

const storeTemperatureUnitMock = storeTemperatureUnit as jest.Mock;

const renderSwitch = () =>
    render(
        <UnitsContextProvider>
            <TemperatureUnitSwitch />
        </UnitsContextProvider>,
    );

const celsius = () => screen.getByRole('radio', { name: '°C' });
const fahrenheit = () => screen.getByRole('radio', { name: '°F' });

describe('TemperatureUnitSwitch', () => {
    beforeEach(() => {
        window.localStorage.clear();
        jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
        storeTemperatureUnitMock.mockClear();
    });

    afterEach(() => jest.restoreAllMocks());

    describe('what it shows', () => {
        it('should be a group of radio buttons with a name, so screen readers can say what it is for', () => {
            renderSwitch();

            expect(screen.getByRole('radiogroup', { name: 'Temperature unit' })).toBeInTheDocument();
            expect(screen.getAllByRole('radio')).toHaveLength(2);
        });

        it('should offer °C first and then °F', () => {
            renderSwitch();

            expect(screen.getAllByRole('radio').map((radio) => radio.textContent)).toEqual(['°C', '°F']);
        });

        it('should spell the units out for people who hover over them', () => {
            renderSwitch();

            expect(celsius()).toHaveAttribute('title', 'Celsius');
            expect(fahrenheit()).toHaveAttribute('title', 'Fahrenheit');
        });

        it('should announce °C as the selected one to start with', () => {
            renderSwitch();

            expect(celsius()).toHaveAttribute('aria-checked', 'true');
            expect(fahrenheit()).toHaveAttribute('aria-checked', 'false');
        });

        it('should announce °F as the selected one when that is what the visitor chose before', () => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');

            renderSwitch();

            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
            expect(celsius()).toHaveAttribute('aria-checked', 'false');
        });

        it('should announce °F as the selected one when the language is from the US', () => {
            jest.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US');

            renderSwitch();

            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
        });

        it('should not be a submit button, in case it ends up inside a form', () => {
            renderSwitch();

            screen.getAllByRole('radio').forEach((radio) => expect(radio).toHaveAttribute('type', 'button'));
        });

        it('should only have the selected unit in the tab order', () => {
            renderSwitch();

            expect(celsius()).toHaveAttribute('tabindex', '0');
            expect(fahrenheit()).toHaveAttribute('tabindex', '-1');

            userEvent.click(fahrenheit());

            expect(celsius()).toHaveAttribute('tabindex', '-1');
            expect(fahrenheit()).toHaveAttribute('tabindex', '0');
        });

        it('should look different when it is selected', () => {
            renderSwitch();
            const classOfCelsius = celsius().className;
            const classOfFahrenheit = fahrenheit().className;

            expect(classOfCelsius).not.toEqual(classOfFahrenheit);
            expect(classOfCelsius).toContain('bg-white');
            expect(classOfFahrenheit).not.toContain('bg-white');
        });
    });

    describe('clicking', () => {
        it('should select °F when it is clicked', () => {
            renderSwitch();

            userEvent.click(fahrenheit());

            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
            expect(celsius()).toHaveAttribute('aria-checked', 'false');
        });

        it('should select °C again when it is clicked after °F', () => {
            renderSwitch();

            userEvent.click(fahrenheit());
            userEvent.click(celsius());

            expect(celsius()).toHaveAttribute('aria-checked', 'true');
            expect(fahrenheit()).toHaveAttribute('aria-checked', 'false');
        });

        it('should keep the selection when the selected unit is clicked again', () => {
            renderSwitch();

            userEvent.click(celsius());

            expect(celsius()).toHaveAttribute('aria-checked', 'true');
        });

        it('should remember the choice', () => {
            renderSwitch();

            userEvent.click(fahrenheit());

            expect(storeTemperatureUnitMock).toHaveBeenCalledTimes(1);
            expect(storeTemperatureUnitMock).toHaveBeenCalledWith('F');
            expect(window.localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY)).toEqual('F');

            userEvent.click(celsius());

            expect(storeTemperatureUnitMock).toHaveBeenLastCalledWith('C');
            expect(window.localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY)).toEqual('C');
        });
    });

    describe('using the keyboard', () => {
        it('should be reached with the tab key, on the selected unit', () => {
            renderSwitch();

            userEvent.tab();

            expect(celsius()).toHaveFocus();
        });

        it.each([['{arrowright}'], ['{arrowdown}']])('should select the next unit and focus it on %s', (key) => {
            renderSwitch();
            userEvent.tab();

            userEvent.keyboard(key);

            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
            expect(fahrenheit()).toHaveFocus();
            expect(storeTemperatureUnitMock).toHaveBeenCalledWith('F');
        });

        it.each([['{arrowleft}'], ['{arrowup}']])('should select the previous unit and focus it on %s', (key) => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');
            renderSwitch();
            userEvent.tab();

            userEvent.keyboard(key);

            expect(celsius()).toHaveAttribute('aria-checked', 'true');
            expect(celsius()).toHaveFocus();
            expect(storeTemperatureUnitMock).toHaveBeenCalledWith('C');
        });

        it('should go round to the other end after the last and before the first unit', () => {
            renderSwitch();
            userEvent.tab();

            userEvent.keyboard('{arrowleft}');
            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
            expect(fahrenheit()).toHaveFocus();

            userEvent.keyboard('{arrowright}');
            expect(celsius()).toHaveAttribute('aria-checked', 'true');
            expect(celsius()).toHaveFocus();
        });

        it('should select the last unit on the End key and the first on the Home key', () => {
            renderSwitch();
            userEvent.tab();

            userEvent.keyboard('{end}');
            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
            expect(fahrenheit()).toHaveFocus();

            userEvent.keyboard('{home}');
            expect(celsius()).toHaveAttribute('aria-checked', 'true');
            expect(celsius()).toHaveFocus();
        });

        it.each([['{enter}'], [' ']])('should select a unit that has focus with the %j key', (key) => {
            renderSwitch();
            fahrenheit().focus();

            userEvent.keyboard(key);

            expect(fahrenheit()).toHaveAttribute('aria-checked', 'true');
            expect(storeTemperatureUnitMock).toHaveBeenCalledWith('F');
        });

        it('should leave the other keys alone', () => {
            renderSwitch();
            userEvent.tab();

            userEvent.keyboard('a');
            userEvent.keyboard('{escape}');

            expect(celsius()).toHaveAttribute('aria-checked', 'true');
            expect(celsius()).toHaveFocus();
            expect(storeTemperatureUnitMock).not.toHaveBeenCalled();
        });

        it('should not scroll the page when an arrow key is used', () => {
            renderSwitch();
            celsius().focus();

            const notPrevented = fireEvent.keyDown(celsius(), { key: 'ArrowRight' });

            expect(notPrevented).toBe(false);
        });

        it('should not stop other keys, such as Tab, from doing their job', () => {
            renderSwitch();
            celsius().focus();

            const notPrevented = fireEvent.keyDown(celsius(), { key: 'Tab' });

            expect(notPrevented).toBe(true);
        });
    });

    describe('without a provider', () => {
        it('should show °C and not fail when it is clicked', () => {
            render(<TemperatureUnitSwitch />);

            userEvent.click(fahrenheit());

            expect(celsius()).toHaveAttribute('aria-checked', 'true');
        });
    });
});
