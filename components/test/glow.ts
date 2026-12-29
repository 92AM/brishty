/**
 * Reads a glow out of a Tailwind class, so that tests can check what it looks like. A glow is one or more layers of
 * `x y size [spread] colour`, written with underscores for spaces, either as a drop shadow in a filter
 * (`dark:[filter:drop-shadow(0_0_2px_rgba(255,255,255,0.9))_drop-shadow(...)]`) or as a box shadow
 * (`dark:shadow-[0_0_0_1px_rgba(255,255,255,0.25),0_0_10px_2px_rgba(255,255,255,0.4)]`).
 */
export interface GlowLayer {
    /** The offsets, which are 0 for a glow that is the same on every side */
    x: string;
    y: string;
    /** The blur, and the spread when there is one, as numbers of pixels */
    sizes: number[];
    /** red, green, blue and opacity */
    colour: [number, number, number, number];
}

export const glowLayers = (className: string): GlowLayer[] =>
    Array.from(className.matchAll(/((?:-?[\d.]+(?:px)?_)+)rgba\((\d+),(\d+),(\d+),([\d.]+)\)/g)).map((match) => {
        const [x, y, ...sizes] = match[1].split('_').filter(Boolean);
        return {
            x: parseFloat(x).toString(),
            y: parseFloat(y).toString(),
            sizes: sizes.map(parseFloat),
            colour: [Number(match[2]), Number(match[3]), Number(match[4]), Number(match[5])],
        };
    });

/** The classes of a piece of markup, or of an element */
export const classesOf = (element: Element | null | undefined): string[] =>
    (element?.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);

/** The first class that starts with this text, e.g. the `dark:shadow-[` one */
export const classStartingWith = (classes: string[], start: string): string | undefined =>
    classes.find((name) => name.startsWith(start));

/** A glow in white or light grey, with no offset so that it is the same all the way round, and big enough to see. */
export const isUniformLightGlow = (layers: GlowLayer[]): boolean =>
    layers.length > 0 &&
    layers.every(
        (layer) =>
            layer.x === '0' &&
            layer.y === '0' &&
            layer.sizes.some((size) => size > 0) &&
            layer.colour.slice(0, 3).every((channel) => channel >= 200) &&
            layer.colour[3] >= 0.2,
    );
