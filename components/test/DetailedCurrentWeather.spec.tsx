import React from 'react';
import { render, screen } from '@testing-library/react';
import DetailedCurrentWeather from '../DetailedCurrentWeather';
import { weatherDetails } from './fixtures';
import { renderWithUnit } from './renderWithUnit';

const valueOf = (label: string) => screen.getByText(label).nextElementSibling;

describe('DetailedCurrentWeather', () => {
    it('should show every detail label', () => {
        render(<DetailedCurrentWeather item={weatherDetails} />);

        [
            'SUNRISE',
            'SUNSET',
            'CHANCE OF RAIN',
            'HUMIDITY',
            'WIND',
            'FEELS LIKE',
            'CLOUDINESS',
            'PRESSURE',
            'VISIBILITY',
            'UV INDEX',
        ].forEach((label) => expect(screen.getByText(label)).toBeInTheDocument());
    });

    it('should show sunrise and sunset as hours and minutes', () => {
        render(<DetailedCurrentWeather item={weatherDetails} />);

        expect(valueOf('SUNRISE')).toHaveTextContent(/^\d{2}:\d{2}$/);
        expect(valueOf('SUNSET')).toHaveTextContent(/^\d{2}:\d{2}$/);
    });

    it.each([
        { timezone: 'Asia/Tokyo', sunrise: '07:13', sunset: '18:20' },
        { timezone: 'America/New_York', sunrise: '17:13', sunset: '04:20' },
    ])(
        'should show sunrise and sunset in the time zone of the location: $timezone',
        ({ timezone, sunrise, sunset }) => {
            // 22:13:20 and 09:20:00 UTC
            const item = {
                ...weatherDetails,
                timezone,
                current: { ...weatherDetails.current, sunrise: '1700000000', sunset: '1700040000' },
            };

            render(<DetailedCurrentWeather item={item} />);

            expect(valueOf('SUNRISE')).toHaveTextContent(sunrise);
            expect(valueOf('SUNSET')).toHaveTextContent(sunset);
        },
    );

    it('should use the chance of rain for the current hour as a rounded percentage', () => {
        // first hour of the stub has a 0.04 probability of precipitation
        render(<DetailedCurrentWeather item={weatherDetails} />);

        expect(valueOf('CHANCE OF RAIN')).toHaveTextContent('4%');
    });

    it('should show humidity, cloudiness and pressure with their units', () => {
        render(<DetailedCurrentWeather item={weatherDetails} />);

        expect(valueOf('HUMIDITY')).toHaveTextContent('79%');
        expect(valueOf('CLOUDINESS')).toHaveTextContent('81%');
        expect(valueOf('PRESSURE')).toHaveTextContent('1009 hPa');
    });

    it('should show the wind direction as text and the speed rounded to a whole number', () => {
        render(<DetailedCurrentWeather item={weatherDetails} />);

        expect(valueOf('WIND')).toHaveTextContent('e 4 km/hr');
    });

    it('should show the feels like temperature in celsius', () => {
        render(<DetailedCurrentWeather item={weatherDetails} />);

        expect(valueOf('FEELS LIKE')).toHaveTextContent('30°C');
    });

    it('should convert the visibility from metres to rounded kilometres', () => {
        render(
            <DetailedCurrentWeather
                item={{ ...weatherDetails, current: { ...weatherDetails.current, visibility: '4600' } }}
            />,
        );

        expect(valueOf('VISIBILITY')).toHaveTextContent('5 km');
    });

    it('should show the UV index as it is', () => {
        render(<DetailedCurrentWeather item={weatherDetails} />);

        expect(valueOf('UV INDEX')).toHaveTextContent('11.45');
    });

    it('should use the weather it is given rather than fixed values', () => {
        const calmDay = {
            ...weatherDetails,
            hourly: [{ ...weatherDetails.hourly[0], probabilityOfPrecipitation: '0.5' }],
            current: {
                ...weatherDetails.current,
                humidity: '40',
                windDegree: '270',
                windSpeed: '12.6',
            },
        };

        render(<DetailedCurrentWeather item={calmDay} />);

        expect(valueOf('CHANCE OF RAIN')).toHaveTextContent('50%');
        expect(valueOf('HUMIDITY')).toHaveTextContent('40%');
        expect(valueOf('WIND')).toHaveTextContent('w 13 km/hr');
    });

    it('should show the feels like temperature in Fahrenheit when the visitor chose it', () => {
        renderWithUnit(<DetailedCurrentWeather item={weatherDetails} />, 'F');

        expect(valueOf('FEELS LIKE')).toHaveTextContent('86°F');
    });

    it('should not change the units of anything but the temperature', () => {
        renderWithUnit(<DetailedCurrentWeather item={weatherDetails} />, 'F');

        expect(valueOf('PRESSURE')).toHaveTextContent('1009 hPa');
        expect(valueOf('WIND')).toHaveTextContent('e 4 km/hr');
        expect(valueOf('VISIBILITY')).toHaveTextContent('10 km');
    });
});
