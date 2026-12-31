/*
 * The markers on the map, as HTML for Leaflet's divIcon. They are dark navy in both themes, lifted off the map by a
 * shadow in the light theme and a light glow in the dark one, like the buttons on the map.
 */

const LABEL_LIFT =
    'shadow-[0_2px_7px_rgba(0,0,0,0.35)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.5),0_0_8px_rgba(255,255,255,0.3)]';

/** The main location: its weather icon and temperature in a label, with a tip that sits on the place. */
export const getMainLocationMarkerHtml = (temperature: string, iconCode?: string) => {
    const icon = iconCode
        ? `<img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="" class="-mx-1 h-8 w-8 brightness-150 dark:brightness-150" />`
        : '';

    return (
        '<div class="flex h-full flex-col items-center justify-end">' +
        `<div data-testid="marker-label" class="pointer-events-auto flex h-8 items-center gap-1 whitespace-nowrap rounded-[10px] bg-navy px-2.5 text-base font-medium text-white ${LABEL_LIFT}">` +
        `${icon}<span>${temperature}</span></div>` +
        '<div data-testid="marker-tip" class="pointer-events-auto h-0 w-0 border-x-[6px] border-t-8 border-x-transparent border-t-navy"></div>' +
        '</div>'
    );
};

/** A nearby location: a small dot, as these can be very close together. The box around it is what gets tapped. */
export const getNearbyLocationMarkerHtml = () =>
    '<div class="flex h-full w-full items-center justify-center">' +
    '<span data-testid="marker-dot" class="block h-3.5 w-3.5 rounded-full border-2 border-white bg-navy shadow-[0_1px_3px_rgba(0,0,0,0.45)] dark:shadow-[0_0_6px_2px_rgba(255,255,255,0.55)]"></span>' +
    '</div>';
