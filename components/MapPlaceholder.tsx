import React from 'react';
import { WEATHER_DETAILS_PAGE_MAP_HEIGHT, WEATHER_DETAILS_PAGE_MAP_WIDTH } from '../utility/constants';
import { MapSize } from '../interfaces';
import { useWindowSize } from '../custom-hooks/useWindowSize';

type Props = {
    useFullViewport?: boolean;
};

const MapPlaceholder = ({ useFullViewport: useFullViewport }: Props) => {
    const size: MapSize = useWindowSize();

    return (
        <div
            style={{
                height: useFullViewport && size.height ? size.height : WEATHER_DETAILS_PAGE_MAP_HEIGHT,
                width: WEATHER_DETAILS_PAGE_MAP_WIDTH,
            }}
            className="z-0 bg-sunken border-t border-b border-line"
        />
    );
};

export default MapPlaceholder;
