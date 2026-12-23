import React from 'react';
import { renderToString } from 'react-dom/server.node';
import { hydrateRoot } from 'react-dom/client';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { UnitsContextProvider, useTemperatureUnit } from '../UnitsContext';
import { TEMPERATURE_UNIT_STORAGE_KEY } from '../../utility/constants';

const Probe = ({ name = 'probe' }: { name?: string }) => {
    const { unit, setUnit } = useTemperatureUnit();
    return (
        <div data-testid={name}>
            <span>{`${name} unit: ${unit}`}</span>
            <button onClick={() => setUnit('F')}>{`${name} use F`}</button>
            <button onClick={() => setUnit('C')}>{`${name} use C`}</button>
        </div>
    );
};

describe('UnitsContext', () => {
    const setLanguage = (language: string | undefined) =>
        jest.spyOn(window.navigator, 'language', 'get').mockReturnValue(language as string);

    const blockTheStorage = () =>
        jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new DOMException('The operation is insecure.', 'SecurityError');
        });

    beforeEach(() => {
        window.localStorage.clear();
        setLanguage('en-GB');
    });

    afterEach(() => jest.restoreAllMocks());

    describe('without a provider', () => {
        it('should give Celsius, so components still work on their own', () => {
            render(<Probe />);

            expect(screen.getByText('probe unit: C')).toBeInTheDocument();
        });

        it('should not fail when something tries to change the unit', () => {
            render(<Probe />);

            fireEvent.click(screen.getByText('probe use F'));

            expect(screen.getByText('probe unit: C')).toBeInTheDocument();
        });
    });

    describe('the unit to start with', () => {
        it('should be Celsius when the visitor has not chosen and the language is not from a Fahrenheit region', () => {
            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: C')).toBeInTheDocument();
        });

        it.each([['en-US'], ['en-LR'], ['my-MM'], ['en-BS'], ['en-BZ'], ['en-KY'], ['en-PW']])(
            'should be Fahrenheit when the visitor has not chosen and the language is %s',
            (language) => {
                setLanguage(language);

                render(
                    <UnitsContextProvider>
                        <Probe />
                    </UnitsContextProvider>,
                );

                expect(screen.getByText('probe unit: F')).toBeInTheDocument();
            },
        );

        it('should be what the visitor chose before, even if the language says something else', () => {
            setLanguage('en-US');
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'C');

            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: C')).toBeInTheDocument();
        });

        it('should be Fahrenheit when the visitor chose it before', () => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');

            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: F')).toBeInTheDocument();
        });

        it('should ignore a stored value that is not a unit', () => {
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'kelvin');

            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: C')).toBeInTheDocument();
        });
    });

    describe('server rendering', () => {
        it('should always render Celsius on the server, whatever is stored or the language is', () => {
            setLanguage('en-US');
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');

            const html = renderToString(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(html).toContain('probe unit: C');
            expect(html).not.toContain('probe unit: F');
        });

        it('should hydrate the Celsius page without warnings, and only then switch to the stored unit', async () => {
            const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
            const app = (
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>
            );
            // what the server sends, built before the visitor's choice is known
            const container = document.createElement('div');
            container.innerHTML = renderToString(app);
            document.body.appendChild(container);
            expect(container).toHaveTextContent('probe unit: C');
            window.localStorage.setItem(TEMPERATURE_UNIT_STORAGE_KEY, 'F');

            await act(async () => {
                hydrateRoot(container, app);
            });

            expect(errorSpy).not.toHaveBeenCalled();
            expect(container).toHaveTextContent('probe unit: F');
            container.remove();
        });
    });

    describe('changing the unit', () => {
        it('should change the unit for every component that uses it', () => {
            render(
                <UnitsContextProvider>
                    <Probe name="first" />
                    <Probe name="second" />
                </UnitsContextProvider>,
            );

            fireEvent.click(screen.getByText('first use F'));

            expect(screen.getByText('first unit: F')).toBeInTheDocument();
            expect(screen.getByText('second unit: F')).toBeInTheDocument();

            fireEvent.click(screen.getByText('second use C'));

            expect(screen.getByText('first unit: C')).toBeInTheDocument();
            expect(screen.getByText('second unit: C')).toBeInTheDocument();
        });

        it('should remember the unit in the local storage', () => {
            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            fireEvent.click(screen.getByText('probe use F'));

            expect(window.localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY)).toEqual('F');

            fireEvent.click(screen.getByText('probe use C'));

            expect(window.localStorage.getItem(TEMPERATURE_UNIT_STORAGE_KEY)).toEqual('C');
        });

        it('should start with the remembered unit the next time the site is opened', () => {
            const firstVisit = render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );
            fireEvent.click(screen.getByText('probe use F'));
            firstVisit.unmount();

            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: F')).toBeInTheDocument();
        });

        it('should remember Celsius too, so a visitor from the US is not put back to Fahrenheit', () => {
            setLanguage('en-US');
            const firstVisit = render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );
            expect(screen.getByText('probe unit: F')).toBeInTheDocument();
            fireEvent.click(screen.getByText('probe use C'));
            firstVisit.unmount();

            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: C')).toBeInTheDocument();
        });
    });

    describe('when the local storage is not available', () => {
        it('should still start with the unit that suits the language', () => {
            setLanguage('en-US');
            blockTheStorage();

            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            expect(screen.getByText('probe unit: F')).toBeInTheDocument();
        });

        it('should still change the unit, for as long as the page is open', () => {
            blockTheStorage();
            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            fireEvent.click(screen.getByText('probe use F'));

            expect(screen.getByText('probe unit: F')).toBeInTheDocument();
        });

        it('should still change the unit when only writing fails', () => {
            jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
                throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
            });
            render(
                <UnitsContextProvider>
                    <Probe />
                </UnitsContextProvider>,
            );

            fireEvent.click(screen.getByText('probe use F'));

            expect(screen.getByText('probe unit: F')).toBeInTheDocument();
        });
    });
});
