import fs from 'fs';
import path from 'path';

/**
 * When two Tailwind classes on one element set the same CSS property (e.g. `text-2xl text-base`), which one wins is
 * decided by their order in the generated stylesheet, not by their order in the markup. Tailwind 2 and 3 order some
 * of them differently, so the look of the site changed silently when it was upgraded. This test fails when an element
 * has classes of the same kind that fight each other, so say what you mean with one class.
 */

const TEXT_SIZE = /^text-(xs|sm|base|lg|xl|[2-9]xl)$/;
const MAX_WIDTH = /^max-w-/;
const CORNERS_BY_ROUNDED_SIDE: Record<string, string[]> = {
    '': ['tl', 'tr', 'br', 'bl'],
    t: ['tl', 'tr'],
    r: ['tr', 'br'],
    b: ['br', 'bl'],
    l: ['tl', 'bl'],
    tl: ['tl'],
    tr: ['tr'],
    br: ['br'],
    bl: ['bl'],
};
const ROUNDED = /^rounded(?:-(t|r|b|l|tl|tr|br|bl))?(?:-(?:none|sm|md|lg|xl|2xl|3xl|full))?$/;

/** The problems found in the classes of one element, e.g. 'text size: text-2xl text-base'. */
const findConflicts = (className: string): string[] => {
    // classes only compete with others that have the same prefix, e.g. `lg:` or `hover:`
    const byPrefix = new Map<string, string[]>();
    className
        .split(/\s+/)
        .filter(Boolean)
        .forEach((token) => {
            const parts = token.split(':');
            const utility = parts.pop() as string;
            const prefix = parts.join(':');
            byPrefix.set(prefix, [...(byPrefix.get(prefix) ?? []), utility]);
        });

    const problems: string[] = [];
    byPrefix.forEach((utilities, prefix) => {
        const label = (text: string) => (prefix ? `${prefix}: ${text}` : text);
        const unique = (list: string[]) => Array.from(new Set(list));

        const textSizes = unique(utilities.filter((utility) => TEXT_SIZE.test(utility)));
        if (textSizes.length > 1) problems.push(label(`text size ${textSizes.join(' ')}`));

        const maxWidths = unique(utilities.filter((utility) => MAX_WIDTH.test(utility)));
        if (maxWidths.length > 1) problems.push(label(`max width ${maxWidths.join(' ')}`));

        const rounded = unique(utilities.filter((utility) => ROUNDED.test(utility)));
        const byCorner = new Map<string, string[]>();
        rounded.forEach((utility) => {
            const side = (utility.match(ROUNDED) as RegExpMatchArray)[1] ?? '';
            CORNERS_BY_ROUNDED_SIDE[side].forEach((corner) =>
                byCorner.set(corner, [...(byCorner.get(corner) ?? []), utility]),
            );
        });
        const fighting = unique(
            Array.from(byCorner.values())
                .filter((list) => list.length > 1)
                .reduce((all, list) => [...all, ...list], [] as string[]),
        );
        if (fighting.length) problems.push(label(`rounded corners ${fighting.join(' ')}`));
    });
    return problems;
};

const sourceFiles = (directory: string): string[] =>
    fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            return entry.name === 'test' || entry.name === 'api' ? [] : sourceFiles(fullPath);
        }
        return entry.name.endsWith('.tsx') ? [fullPath] : [];
    });

describe('findConflicts', () => {
    it.each([
        ['text-2xl text-base', ['text size text-2xl text-base']],
        ['md:text-lg md:text-xl', ['md: text size text-lg text-xl']],
        ['max-w-xl mx-auto max-w-screen-xl', ['max width max-w-xl max-w-screen-xl']],
        ['lg:rounded-t-none lg:rounded-l-3xl', ['lg: rounded corners rounded-t-none rounded-l-3xl']],
        ['rounded-3xl rounded-l-none', ['rounded corners rounded-3xl rounded-l-none']],
    ])('should find the conflict in "%s"', (className, expected) => {
        expect(findConflicts(className)).toEqual(expected);
    });

    it.each([
        'text-2xl text-gray-700',
        'text-base lg:text-2xl',
        'max-w-xl lg:max-w-screen-xl',
        'rounded-t lg:rounded-r-none lg:rounded-l-3xl',
        'rounded-tl-none rounded-r',
        'rounded-lg shadow-md',
    ])('should accept "%s"', (className) => {
        expect(findConflicts(className)).toEqual([]);
    });
});

describe('Tailwind classes in the components and pages', () => {
    const root = path.join(__dirname, '..');
    const files = [...sourceFiles(path.join(root, 'components')), ...sourceFiles(path.join(root, 'pages'))];

    it('should find the source files', () => {
        expect(files.length).toBeGreaterThan(30);
    });

    it('should not put classes that set the same thing on one element', () => {
        const found: string[] = [];

        files.forEach((file) => {
            const source = fs.readFileSync(file, 'utf8');
            const classNames = /className=(?:"([^"]*)"|\{`([^`]*)`\}|\{'([^']*)'\})/g;
            let match: RegExpExecArray | null;
            while ((match = classNames.exec(source))) {
                const line = source.slice(0, match.index).split('\n').length;
                findConflicts(match[1] ?? match[2] ?? match[3] ?? '').forEach((problem) =>
                    found.push(`${path.relative(root, file)}:${line} ${problem}`),
                );
            }
        });

        expect(found).toEqual([]);
    });
});
