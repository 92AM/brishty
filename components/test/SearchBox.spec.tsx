import React from 'react';
import { render, screen } from '@testing-library/react';
import SearchBox from '../SearchBox';

jest.mock('../AsyncLocationSearchTypeahead', () => ({
    __esModule: true,
    default: () => <div data-testid="location-typeahead" />,
}));

describe('SearchBox', () => {
    beforeEach(() => {
        delete process.env.useTypeaheadLocationSearch;
    });

    afterEach(() => {
        delete process.env.useTypeaheadLocationSearch;
    });

    it('should invite the user to find the weather', () => {
        render(<SearchBox />);

        expect(screen.getByText('Find weather today!')).toBeInTheDocument();
        expect(screen.getByText('Search for your favourite location!')).toBeInTheDocument();
    });

    it('should contain the search form', () => {
        render(<SearchBox />);

        expect(screen.getByPlaceholderText('City name')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    });

    it('should contain the typeahead search when it is switched on', () => {
        process.env.useTypeaheadLocationSearch = 'true';

        render(<SearchBox />);

        expect(screen.getByTestId('location-typeahead')).toBeInTheDocument();
        expect(screen.queryByPlaceholderText('City name')).not.toBeInTheDocument();
    });
});
