import React from 'react';
import Icons from '../../pages/icons';
import { renderPage } from './helpers';

jest.mock('next/head', () => jest.requireActual('./helpers').nextHeadMock);
jest.mock('../../components/CookieModalLoader', () => jest.requireActual('./helpers').cookieModalLoaderMock);
jest.mock('react-bootstrap-typeahead/css/Typeahead.css', () => ({}));

const iconUrl = (code: string): string => `https://openweathermap.org/img/wn/${code}@2x.png`;

describe('Icons page', () => {
    it('should render inside the site layout with a surface background (white in the light theme) and the cookie modal', () => {
        const { container, getByTestId } = renderPage(<Icons />);

        expect(document.title).toEqual('Brishty - search for weather');
        expect(container.firstElementChild).toHaveClass('bg-surface');
        expect(getByTestId('cookie-modal-loader')).toBeInTheDocument();
    });

    it('should explain where the icons come from and link to Open Weather Map', () => {
        const { getByText, getByRole } = renderPage(<Icons />);

        expect(getByText('Icons', { selector: 'span' })).toBeInTheDocument();
        expect(getByText(/these icons are all sourced by Open Weather Map/)).toBeInTheDocument();
        expect(getByRole('link', { name: 'Open Weather Map >' })).toHaveAttribute(
            'href',
            'https://openweathermap.org/weather-conditions',
        );
    });

    it('should show a day and a night icon for each of the nine kinds of weather', () => {
        const { getAllByText } = renderPage(<Icons />);

        expect(getAllByText(/\(day icon\)/)).toHaveLength(9);
        expect(getAllByText(/\(night icon\)/)).toHaveLength(9);
    });

    it.each([
        ['Clear sky (day icon)', '01d'],
        ['Clear sky (night icon)', '01n'],
        ['Few clouds (day icon)', '02d'],
        ['Few clouds (night icon)', '02n'],
        ['Scattered clouds (day icon)', '03d'],
        ['Scattered clouds (night icon)', '03n'],
        ['Broken clouds (day icon)', '04d'],
        ['Broken clouds (night icon)', '04n'],
        ['Shower rain (day icon)', '09d'],
        ['Shower rain (night icon)', '09n'],
        ['Rain (day icon)', '10d'],
        ['Thunderstorm (day icon)', '11d'],
        ['Thunderstorm (night icon)', '11n'],
        ['Snow (day icon)', '13d'],
        ['Mist (day icon)', '50d'],
        ['Mist (night icon)', '50n'],
    ])('should show the "%s" with the Open Weather Map image %s', (description, code) => {
        const { getByText } = renderPage(<Icons />);

        const card = getByText(description).parentElement as HTMLElement;

        expect(card.querySelector('img')).toHaveAttribute('src', iconUrl(code));
    });

    it('should give night icons a darker background than day icons', () => {
        const { getByText } = renderPage(<Icons />);

        expect(getByText('Clear sky (night icon)').parentElement).toHaveClass('bg-gray-300');
        // the tiles are light in both themes, on purpose: the icons are drawn for a light background
        expect(getByText('Clear sky (day icon)').parentElement).toHaveClass('bg-white');
    });

    it('should show the night image for the snow night icon', () => {
        const { getByText } = renderPage(<Icons />);

        const card = getByText('Snow (night icon)').parentElement as HTMLElement;

        expect(card.querySelector('img')).toHaveAttribute('src', iconUrl('13n'));
    });

    it('should label the rain night icon "Rain (night icon)"', () => {
        const { getByText } = renderPage(<Icons />);

        expect(getByText('Rain (night icon)')).toBeInTheDocument();
    });
});
