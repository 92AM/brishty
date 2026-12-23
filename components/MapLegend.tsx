import React from 'react';
import CSS from 'csstype';
import { PRECIPITATION_RAIN_COLOURS, PRECIPITATION_SCALE, PRECIPITATION_SNOW_COLOURS } from '../utility/MapOverlays';

const gradientStyle = (colours: string[]): CSS.Properties => ({
    background: `linear-gradient(to right, ${colours.join(', ')})`,
});

/** The key to the colours of the rain layer. It is shown on the map itself, see MapLegendControl. */
const MapLegend = () => (
    <div className="w-52 rounded-xl bg-white/90 p-2 text-gray-800 shadow-md">
        <span className="block text-sm font-medium">Precipitation, mm per hour</span>
        <div className="flex justify-between pt-1 text-xs">
            {PRECIPITATION_SCALE.map((value) => (
                <span key={value}>{value}</span>
            ))}
        </div>
        <span
            data-testid="rain-scale"
            style={gradientStyle(PRECIPITATION_RAIN_COLOURS)}
            className="block h-2 rounded-full"
        />
        <div className="pt-1 text-xs">Snow</div>
        <span
            data-testid="snow-scale"
            style={gradientStyle(PRECIPITATION_SNOW_COLOURS)}
            className="block h-2 rounded-full"
        />
        <div className="pt-1 text-xs text-gray-500">Satellite data, a few hours old</div>
    </div>
);

export default MapLegend;
