import React from 'react';
import CSS from 'csstype';
import { PRECIPITATION_RAIN_COLOURS, PRECIPITATION_SCALE, PRECIPITATION_SNOW_COLOURS } from '../utility/MapOverlays';

const gradientStyle = (colours: string[]): CSS.Properties => ({
    background: `linear-gradient(to right, ${colours.join(', ')})`,
});

/**
 * The key to the colours of the rain layer. It is shown on the map itself, see MapLegendControl, so it is kept small.
 * It has the colour, corners and lift of the buttons on the map. The age of the data is in the credit line.
 */
const MapLegend = () => (
    <div
        role="group"
        aria-label="Key for the rain layer, in mm per hour"
        className="w-44 rounded-[10px] bg-navy px-2 py-1.5 text-xs text-white shadow-[0_2px_7px_rgba(0,0,0,0.3)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.4),0_0_7px_rgba(255,255,255,0.22)]"
    >
        <div className="grid grid-cols-[2rem_1fr] items-center gap-x-1.5">
            <span>Rain</span>
            <span
                data-testid="rain-scale"
                style={gradientStyle(PRECIPITATION_RAIN_COLOURS)}
                className="h-1.5 rounded-full"
            />
            <span className="text-gray-300">mm/h</span>
            <span data-testid="scale" className="flex justify-between text-gray-300">
                {PRECIPITATION_SCALE.map((value) => (
                    <span key={value}>{value}</span>
                ))}
            </span>
            <span>Snow</span>
            <span
                data-testid="snow-scale"
                style={gradientStyle(PRECIPITATION_SNOW_COLOURS)}
                className="h-1.5 rounded-full"
            />
        </div>
    </div>
);

export default MapLegend;
