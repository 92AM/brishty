import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NavSearch from '../NavSearch';
import { validateAndExecuteSearch } from '../../services/SearchService';

jest.mock('../../services/SearchService');
jest.mock('../AsyncLocationSearchTypeahead', () => ({
    __esModule: true,
    default: (props: any) => (
        <div
            data-testid="location-typeahead"
            data-input-class-name={props.inputClassName}
            data-menu-item-class-name={props.menuItemClassName}
            data-type-ahead-class-name={props.typeAheadClassName}
        />
    ),
}));

describe('NavSearch', () => {
    const validateAndExecuteSearchMock = validateAndExecuteSearch as jest.Mock;
    const setDisplayNavSearchMock = jest.fn();

    const renderNavSearch = (displayNavSearch = true) =>
        render(<NavSearch displayNavSearch={displayNavSearch} setDisplayNavSearch={setDisplayNavSearchMock} />);

    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.useTypeaheadLocationSearch;
    });

    afterEach(() => {
        delete process.env.useTypeaheadLocationSearch;
    });

    it('should show nothing when the nav search is not displayed', () => {
        const { container } = renderNavSearch(false);

        expect(container).toBeEmptyDOMElement();
    });

    describe('with the plain city name search', () => {
        it('should show a required search box', () => {
            renderNavSearch();

            const searchBox = screen.getByPlaceholderText('Search by city name ...');
            expect(searchBox).toBeRequired();
            expect(searchBox).toHaveAttribute('type', 'search');
            expect(screen.queryByTestId('location-typeahead')).not.toBeInTheDocument();
        });

        it('should show what the user types', () => {
            renderNavSearch();

            userEvent.type(screen.getByPlaceholderText('Search by city name ...'), 'Bath');

            expect(screen.getByPlaceholderText('Search by city name ...')).toHaveValue('Bath');
        });

        it('should search for the typed city when the user presses enter', () => {
            renderNavSearch();

            userEvent.type(screen.getByPlaceholderText('Search by city name ...'), 'Bath{enter}');

            expect(validateAndExecuteSearchMock).toHaveBeenCalledTimes(1);
            expect(validateAndExecuteSearchMock).toHaveBeenCalledWith('Bath');
        });

        it('should not search when the user types other keys', () => {
            renderNavSearch();

            userEvent.type(screen.getByPlaceholderText('Search by city name ...'), 'Bath{backspace}');

            expect(validateAndExecuteSearchMock).not.toHaveBeenCalled();
        });

        it('should search for the typed city and close the search when the box loses focus', () => {
            renderNavSearch();
            const searchBox = screen.getByPlaceholderText('Search by city name ...');

            userEvent.type(searchBox, 'Bath');
            fireEvent.blur(searchBox);

            expect(validateAndExecuteSearchMock).toHaveBeenCalledWith('Bath');
            expect(setDisplayNavSearchMock).toHaveBeenCalledWith(false);
        });

        it('should only close the search, without searching, when the box is empty and loses focus', () => {
            renderNavSearch();

            fireEvent.blur(screen.getByPlaceholderText('Search by city name ...'));

            expect(validateAndExecuteSearchMock).not.toHaveBeenCalled();
            expect(setDisplayNavSearchMock).toHaveBeenCalledWith(false);
        });

        it('should stop the browser from submitting the form itself', () => {
            const { container } = renderNavSearch();

            const wasNotCancelled = fireEvent.submit(container.querySelector('form') as HTMLFormElement);

            expect(wasNotCancelled).toBe(false);
            expect(validateAndExecuteSearchMock).not.toHaveBeenCalled();
        });

        it('should hand the search form to the parent so it can tell when the user clicks inside it', () => {
            const searchContentNode = React.createRef<HTMLFormElement>();

            render(
                <NavSearch
                    searchContentNode={searchContentNode}
                    displayNavSearch={true}
                    setDisplayNavSearch={setDisplayNavSearchMock}
                />,
            );

            expect(searchContentNode.current).toBeInstanceOf(HTMLFormElement);
            expect(searchContentNode.current).toHaveAttribute('id', 'search-content');
        });
    });

    describe('with the typeahead location search switched on', () => {
        beforeEach(() => {
            process.env.useTypeaheadLocationSearch = 'true';
        });

        it('should show the location typeahead instead of the plain search box', () => {
            renderNavSearch();

            expect(screen.getByTestId('location-typeahead')).toBeInTheDocument();
            expect(screen.queryByPlaceholderText('Search by city name ...')).not.toBeInTheDocument();
        });

        it('should style the typeahead for the nav bar', () => {
            renderNavSearch();

            const typeahead = screen.getByTestId('location-typeahead');
            expect(typeahead).toHaveAttribute('data-type-ahead-class-name', 'bg-gray-900');
            expect(typeahead.getAttribute('data-input-class-name')).toContain('h-12');
            expect(typeahead.getAttribute('data-menu-item-class-name')).toContain('truncate');
        });

        it('should show nothing when the nav search is not displayed', () => {
            const { container } = renderNavSearch(false);

            expect(container).toBeEmptyDOMElement();
        });
    });
});
