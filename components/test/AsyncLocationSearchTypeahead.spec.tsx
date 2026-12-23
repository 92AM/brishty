import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AsyncLocationSearchTypeahead from '../AsyncLocationSearchTypeahead';
import { geoApiFyAutoCompleteClient } from '../../apis/GeoapifyAutoCompleteClient';
import { searchWeatherByGeoLocation } from '../../services/SearchService';
import { fireGoogleAnalyticsEvent } from '../../utility/BrishtyUtility';
import { GA_EVENT_SEARCH_TYPE_LOCATION_SEARCH_USING_TYPEAHEAD_AUTOCOMPLETE_ID } from '../../utility/constants';
import { AUTO_COMPLETE_CLIENT_RESPONSE_MOCK } from '../../test-support/Stubs';

/*
 * react-bootstrap-typeahead is a heavy third party widget, so it is replaced by a light stand-in that:
 *  - records every set of props AsyncLocationSearchTypeahead passes in (to check how it is configured), and
 *  - lets the tests drive the same callbacks the real widget calls (onSearch when typing, onChange when picking).
 */
const mockAsyncTypeaheadProps = jest.fn();

jest.mock('react-bootstrap-typeahead', () => ({
    AsyncTypeahead: (props: any) => {
        mockAsyncTypeaheadProps(props);
        return (
            <div data-testid="typeahead" data-loading={String(props.isLoading)}>
                <input
                    placeholder={props.placeholder}
                    className={props.inputProps.className}
                    onChange={(event) => props.onSearch(event.target.value)}
                />
                <ul>
                    {props.options.map((option: any, index: number) => (
                        <li key={index} onClick={() => props.onChange([option])}>
                            {option[props.labelKey]}
                        </li>
                    ))}
                </ul>
            </div>
        );
    },
    Highlighter: ({ search, children }: any) => <mark data-search={search}>{children}</mark>,
}));
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));
jest.mock('../../apis/GeoapifyAutoCompleteClient');
jest.mock('../../services/SearchService');
jest.mock('../../utility/BrishtyUtility');

describe('AsyncLocationSearchTypeahead', () => {
    const geoApiFyAutoCompleteClientMock = geoApiFyAutoCompleteClient as jest.Mock;
    const searchWeatherByGeoLocationMock = searchWeatherByGeoLocation as jest.Mock;
    const fireGoogleAnalyticsEventMock = fireGoogleAnalyticsEvent as jest.Mock;

    const latestTypeaheadProps = () =>
        mockAsyncTypeaheadProps.mock.calls[mockAsyncTypeaheadProps.mock.calls.length - 1][0];

    const renderTypeahead = () =>
        render(
            <AsyncLocationSearchTypeahead
                inputClassName={'test-input-class'}
                menuItemClassName={'test-menu-item-class'}
                typeAheadClassName={'test-typeahead-class'}
            />,
        );

    const typeInSearchBox = (text: string) =>
        fireEvent.change(screen.getByPlaceholderText('Search for a location...'), { target: { value: text } });

    const searchFor = async (text: string) => {
        typeInSearchBox(text);
        await waitFor(() => expect(screen.getByTestId('typeahead')).toHaveAttribute('data-loading', 'false'));
    };

    beforeEach(() => {
        jest.clearAllMocks();
        geoApiFyAutoCompleteClientMock.mockResolvedValue({
            json: () => Promise.resolve(AUTO_COMPLETE_CLIENT_RESPONSE_MOCK),
        });
    });

    describe('configuration of the typeahead', () => {
        it('should ask for a location with the right placeholder', () => {
            renderTypeahead();

            expect(screen.getByPlaceholderText('Search for a location...')).toBeInTheDocument();
        });

        it('should only search after three characters, with a short delay and using the cache', () => {
            renderTypeahead();

            expect(latestTypeaheadProps()).toEqual(
                expect.objectContaining({ minLength: 3, delay: 250, useCache: true }),
            );
        });

        it('should apply the class names it is given', () => {
            renderTypeahead();

            expect(latestTypeaheadProps().className).toEqual('test-typeahead-class');
            expect(latestTypeaheadProps().inputProps).toEqual({ className: 'test-input-class' });
            expect(screen.getByPlaceholderText('Search for a location...')).toHaveClass('test-input-class');
        });

        it('should show the formatted location in the input and have no prompt or search text', () => {
            renderTypeahead();

            expect(latestTypeaheadProps()).toEqual(
                expect.objectContaining({
                    id: 'async-typeahead-location-search',
                    labelKey: 'displayableLocation',
                    promptText: '',
                    searchText: '',
                }),
            );
        });

        it('should ignore the menu being opened or closed', () => {
            renderTypeahead();

            expect(() => latestTypeaheadProps().onMenuToggle(true)).not.toThrow();
            expect(searchWeatherByGeoLocationMock).not.toHaveBeenCalled();
        });

        it('should not filter the options on the client because the server already did', () => {
            renderTypeahead();

            expect(latestTypeaheadProps().filterBy()).toBe(true);
            expect(latestTypeaheadProps().filterBy({ displayableLocation: 'anything' }, { text: 'zzz' })).toBe(true);
        });
    });

    describe('searching', () => {
        it('should start with no options and not loading', () => {
            renderTypeahead();

            expect(screen.getByTestId('typeahead')).toHaveAttribute('data-loading', 'false');
            expect(screen.queryAllByRole('listitem')).toHaveLength(0);
        });

        it('should search for the text that was typed', async () => {
            renderTypeahead();

            await searchFor('Lon');

            expect(geoApiFyAutoCompleteClientMock).toHaveBeenCalledTimes(1);
            expect(geoApiFyAutoCompleteClientMock).toHaveBeenCalledWith('Lon');
        });

        it('should show it is loading until the results arrive', async () => {
            renderTypeahead();

            typeInSearchBox('London');

            expect(screen.getByTestId('typeahead')).toHaveAttribute('data-loading', 'true');
            await waitFor(() => expect(screen.getByTestId('typeahead')).toHaveAttribute('data-loading', 'false'));
        });

        it('should offer the formatted location of every result as an option', async () => {
            renderTypeahead();

            await searchFor('London');

            expect(screen.getAllByRole('listitem').map((option) => option.textContent)).toEqual(
                AUTO_COMPLETE_CLIENT_RESPONSE_MOCK.results.map((result) => result.formatted),
            );
            expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('London, ENG, United Kingdom');
        });

        it('should replace the old options with the options for the latest search', async () => {
            renderTypeahead();
            await searchFor('London');
            geoApiFyAutoCompleteClientMock.mockResolvedValue({
                json: () =>
                    Promise.resolve({
                        results: [
                            {
                                formatted: 'Londonderry, Northern Ireland, United Kingdom',
                                name: 'Londonderry',
                                lat: 55,
                                lon: -7.3,
                                country_code: 'gb',
                            },
                        ],
                    }),
            });

            typeInSearchBox('Londond');
            await waitFor(() =>
                expect(screen.getAllByRole('listitem').map((option) => option.textContent)).toEqual([
                    'Londonderry, Northern Ireland, United Kingdom',
                ]),
            );
        });
    });

    describe('menu items', () => {
        const [firstResult] = AUTO_COMPLETE_CLIENT_RESPONSE_MOCK.results;
        const option = { displayableLocation: firstResult.formatted };

        const renderMenuItem = (text: string | undefined) => {
            renderTypeahead();
            const menuItem = latestTypeaheadProps().renderMenuItemChildren(option, {
                text,
                labelKey: 'displayableLocation',
            });
            return render(menuItem);
        };

        it('should show the location in a menu item with the menu item class name', () => {
            const { container } = renderMenuItem('lon');

            expect(container.firstChild).toHaveClass('test-menu-item-class');
            expect(container.firstChild).toHaveTextContent('London, ENG, United Kingdom');
        });

        it('should highlight the text that was searched for', () => {
            const { getByText } = renderMenuItem('lon');

            expect(getByText('London, ENG, United Kingdom')).toHaveAttribute('data-search', 'lon');
        });

        it('should not highlight anything when there is no search text', () => {
            const { getByText } = renderMenuItem(undefined);

            expect(getByText('London, ENG, United Kingdom')).toHaveAttribute('data-search', '');
        });
    });

    describe('choosing a location', () => {
        it('should load the weather of the chosen location', async () => {
            renderTypeahead();
            await searchFor('London');

            fireEvent.click(screen.getByText('London, ENG, United Kingdom'));

            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledTimes(1);
            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('London', 51.5073219, -0.1276474, 'gb');
        });

        it('should fall back to the first address line when the result has no name', async () => {
            renderTypeahead();
            await searchFor('London');

            fireEvent.click(screen.getByText('City of London, London, ENG, United Kingdom'));

            expect(searchWeatherByGeoLocationMock).toHaveBeenCalledWith('City of London', 51.5156177, -0.0919983, 'gb');
        });

        it('should tell google analytics which location was chosen', async () => {
            renderTypeahead();
            await searchFor('London');

            fireEvent.click(screen.getByText('London, ENG, United Kingdom'));

            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledTimes(1);
            expect(fireGoogleAnalyticsEventMock).toHaveBeenCalledWith({
                action: 'location-search-using-typeahead-autocomplete',
                category: 'search-type',
                label: 'Location details - locationName : London | latitude : 51.5073219 | longitude : -0.1276474 | countryCode : gb',
                value: GA_EVENT_SEARCH_TYPE_LOCATION_SEARCH_USING_TYPEAHEAD_AUTOCOMPLETE_ID,
            });
        });

        it('should do nothing when the selection is cleared', () => {
            renderTypeahead();

            latestTypeaheadProps().onChange([]);

            expect(searchWeatherByGeoLocationMock).not.toHaveBeenCalled();
            expect(fireGoogleAnalyticsEventMock).not.toHaveBeenCalled();
        });

        it('should do nothing when the selected option has no displayable location', () => {
            renderTypeahead();

            latestTypeaheadProps().onChange([{ displayableLocation: '' }]);

            expect(searchWeatherByGeoLocationMock).not.toHaveBeenCalled();
            expect(fireGoogleAnalyticsEventMock).not.toHaveBeenCalled();
        });

        it('should do nothing when more than one option is selected', () => {
            renderTypeahead();
            const location = { displayableLocation: 'London', searchLocation: 'London' };

            latestTypeaheadProps().onChange([location, location]);

            expect(searchWeatherByGeoLocationMock).not.toHaveBeenCalled();
        });
    });
});
