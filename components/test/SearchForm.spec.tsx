import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchForm from '../SearchForm';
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

describe('SearchForm', () => {
    const validateAndExecuteSearchMock = validateAndExecuteSearch as jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();
        delete process.env.useTypeaheadLocationSearch;
    });

    afterEach(() => {
        delete process.env.useTypeaheadLocationSearch;
    });

    describe('with the plain city name search', () => {
        it('should show a required city name search box and a search button', () => {
            render(<SearchForm />);

            const searchBox = screen.getByPlaceholderText('City name');
            expect(searchBox).toBeRequired();
            expect(searchBox).toHaveAttribute('type', 'search');
            expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
        });

        it('should keep the search box visible on the dark panels it sits on, in the dark theme', () => {
            render(<SearchForm />);

            const searchBox = screen.getByPlaceholderText('City name');

            // the box is the same dark colour as the panel (the page, or the search bar) around it, so it is lifted
            expect(searchBox.parentElement).toHaveClass('bg-surface', 'dark:bg-sunken');
            expect(searchBox).toHaveClass('dark:bg-transparent');
            // the hover colour is teal, a light colour, so the text on it stays dark
            expect(screen.getByRole('button', { name: 'Search' })).toHaveClass(
                'hover:bg-teal-400',
                'hover:text-on-accent',
            );
        });

        it('should not show the location typeahead', () => {
            render(<SearchForm />);

            expect(screen.queryByTestId('location-typeahead')).not.toBeInTheDocument();
        });

        it('should show what the user types', () => {
            render(<SearchForm />);

            userEvent.type(screen.getByPlaceholderText('City name'), 'Leeds');

            expect(screen.getByPlaceholderText('City name')).toHaveValue('Leeds');
        });

        it('should not search until the user asks for it', () => {
            render(<SearchForm />);

            userEvent.type(screen.getByPlaceholderText('City name'), 'Leeds');

            expect(validateAndExecuteSearchMock).not.toHaveBeenCalled();
        });

        it('should search for the typed city when the search button is clicked', () => {
            render(<SearchForm />);

            userEvent.type(screen.getByPlaceholderText('City name'), 'Leeds');
            userEvent.click(screen.getByRole('button', { name: 'Search' }));

            expect(validateAndExecuteSearchMock).toHaveBeenCalledTimes(1);
            expect(validateAndExecuteSearchMock).toHaveBeenCalledWith('Leeds');
        });

        it('should search for the typed city when the user presses enter', () => {
            render(<SearchForm />);

            userEvent.type(screen.getByPlaceholderText('City name'), 'Leeds{enter}');

            expect(validateAndExecuteSearchMock).toHaveBeenCalledTimes(1);
            expect(validateAndExecuteSearchMock).toHaveBeenCalledWith('Leeds');
        });

        it('should pass an empty search on so the search service can warn the user', () => {
            render(<SearchForm />);

            userEvent.click(screen.getByRole('button', { name: 'Search' }));

            expect(validateAndExecuteSearchMock).toHaveBeenCalledWith('');
        });

        it('should stop the browser from submitting the form itself', () => {
            const { container } = render(<SearchForm />);

            const wasNotCancelled = fireEvent.submit(container.querySelector('form') as HTMLFormElement);

            expect(wasNotCancelled).toBe(false);
        });
    });

    describe('with the typeahead location search switched on', () => {
        beforeEach(() => {
            process.env.useTypeaheadLocationSearch = 'true';
        });

        it('should show the location typeahead instead of the plain search box', () => {
            render(<SearchForm />);

            expect(screen.getByTestId('location-typeahead')).toBeInTheDocument();
            expect(screen.queryByPlaceholderText('City name')).not.toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Search' })).not.toBeInTheDocument();
        });

        it('should style the typeahead for the home page search box', () => {
            render(<SearchForm />);

            const typeahead = screen.getByTestId('location-typeahead');
            expect(typeahead).toHaveAttribute('data-type-ahead-class-name', 'z-20 bg-gray-900');
            expect(typeahead.getAttribute('data-input-class-name')).toContain('h-14');
            // lifted from the dark panel around it in the dark theme
            expect(typeahead.getAttribute('data-input-class-name')).toContain('dark:bg-sunken');
            expect(typeahead.getAttribute('data-menu-item-class-name')).toContain('truncate');
        });
    });
});
