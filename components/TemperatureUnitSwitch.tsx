import React, { KeyboardEvent, useRef } from 'react';
import { useTemperatureUnit } from '../contexts/UnitsContext';
import { TemperatureUnit } from '../utility/TemperatureUtility';

const OPTIONS: { unit: TemperatureUnit; label: string; name: string }[] = [
    { unit: 'C', label: '°C', name: 'Celsius' },
    { unit: 'F', label: '°F', name: 'Fahrenheit' },
];

const cxOption =
    'rounded-full px-3 py-1 text-sm leading-none font-medium cursor-pointer ' +
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300';
const cxSelectedOption = `${cxOption} bg-white text-gray-800`;
const cxOtherOption = `${cxOption} text-gray-300 hover:text-white`;

/**
 * A small "°C | °F" switch for the whole site. It is a group of radio buttons: the arrow keys move between the
 * units (and select them, as with any radio group), Home and End jump to the first and the last one.
 */
const TemperatureUnitSwitch = () => {
    const { unit, setUnit } = useTemperatureUnit();
    const optionNodes = useRef<(HTMLButtonElement | null)[]>([]);

    const select = (index: number) => {
        setUnit(OPTIONS[index].unit);
        optionNodes.current[index]?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const lastIndex = OPTIONS.length - 1;

        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowDown':
                event.preventDefault();
                return select(index === lastIndex ? 0 : index + 1);
            case 'ArrowLeft':
            case 'ArrowUp':
                event.preventDefault();
                return select(index === 0 ? lastIndex : index - 1);
            case 'Home':
                event.preventDefault();
                return select(0);
            case 'End':
                event.preventDefault();
                return select(lastIndex);
        }
    };

    return (
        <div
            role="radiogroup"
            aria-label="Temperature unit"
            className="inline-flex items-center rounded-full border border-gray-500 p-0.5"
        >
            {OPTIONS.map((option, index) => {
                const isSelected = option.unit === unit;
                return (
                    <button
                        key={option.unit}
                        ref={(node) => {
                            optionNodes.current[index] = node;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        title={option.name}
                        // Only the selected unit is in the tab order, the arrow keys move between the units.
                        tabIndex={isSelected ? 0 : -1}
                        className={isSelected ? cxSelectedOption : cxOtherOption}
                        onClick={() => setUnit(option.unit)}
                        onKeyDown={(event) => handleKeyDown(event, index)}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
};

export default TemperatureUnitSwitch;
