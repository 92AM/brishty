import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import WeatherPopupCard from '../WeatherPopupCard';
import { renderWithUnit } from './renderWithUnit';

const overcast = { main: 'Clouds', description: 'overcast', icon: '04d' };
const full = { temperature: 7, feelsLike: 4, maxTemp: 7, minTemp: 4, weather: overcast };

describe('WeatherPopupCard', () => {
    it('should show the name, temperature, condition and weather icon of the place', () => {
        const { container } = renderWithUnit(<WeatherPopupCard name="London, GB" {...full} />, 'C');

        expect(screen.getByText('London, GB')).toBeInTheDocument();
        expect(screen.getByText('7°C')).toBeInTheDocument();
        expect(screen.getByText('overcast')).toBeInTheDocument();
        expect(container.querySelector('img')).toHaveAttribute('src', 'https://openweathermap.org/img/wn/04d@2x.png');
        // the card is navy in both themes, so dark icons need brightening in both
        expect(container.querySelector('img')).toHaveClass('brightness-150', 'dark:brightness-150');
    });

    it('should show feels like, high and low only when asked to', () => {
        const { rerender } = renderWithUnit(<WeatherPopupCard name="London, GB" {...full} />, 'C');
        expect(screen.queryByText(/Feels like/)).not.toBeInTheDocument();

        rerender(<WeatherPopupCard name="London, GB" {...full} showRange />);

        expect(screen.getByText('Feels like 4° · High 7° · Low 4°')).toBeInTheDocument();
    });

    it('should use the unit the visitor chose', () => {
        renderWithUnit(<WeatherPopupCard name="London, GB" {...full} showRange />, 'F');

        expect(screen.getByText('45°F')).toBeInTheDocument();
        expect(screen.getByText('Feels like 39° · High 45° · Low 39°')).toBeInTheDocument();
    });

    it('should keep a placeholder while the weather loads', () => {
        renderWithUnit(<WeatherPopupCard name="Blackfriars" loading />, 'C');

        expect(screen.getByText('Loading weather…')).toBeInTheDocument();
    });

    it('should show the temperature it has while the rest is still loading', () => {
        renderWithUnit(<WeatherPopupCard name="London, GB" temperature={7} loading />, 'C');

        expect(screen.getByText('7°C')).toBeInTheDocument();
        expect(screen.queryByText('Loading weather…')).not.toBeInTheDocument();
    });

    it('should leave the weather out when there is none and it is not loading', () => {
        const { container } = renderWithUnit(<WeatherPopupCard name="Blackfriars" detail="0.86 miles away" />, 'C');

        expect(screen.getByText('Blackfriars')).toBeInTheDocument();
        expect(screen.getByText('0.86 miles away')).toBeInTheDocument();
        expect(container.querySelector('img')).toBeNull();
        expect(screen.queryByText(/°/)).not.toBeInTheDocument();
        expect(screen.queryByText('Loading weather…')).not.toBeInTheDocument();
    });

    it('should offer the forecast only when there is somewhere to go', () => {
        const onViewForecast = jest.fn();
        const { rerender } = renderWithUnit(<WeatherPopupCard name="London, GB" {...full} />, 'C');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();

        rerender(<WeatherPopupCard name="Blackfriars" {...full} onViewForecast={onViewForecast} />);
        fireEvent.click(screen.getByRole('button', { name: 'View forecast →' }));

        expect(onViewForecast).toHaveBeenCalledTimes(1);
    });
});
