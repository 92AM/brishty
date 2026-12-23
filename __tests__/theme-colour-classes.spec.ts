import fs from 'fs';
import path from 'path';

/**
 * Dark mode only works when the colours of the pages follow the theme. A colour that is written as a plain Tailwind
 * colour (`bg-white`, `text-gray-800`) is the same in both themes: white cards on a dark page, dark text on dark cards.
 * So the pages and components say what they mean with the named colours (`bg-surface`, `text-ink`, ...), which are
 * defined once in theme/tokens.js. See there for the list.
 *
 * Allowed without question: the header, the footer and the search box on the home page, which are dark in both
 * themes; colours with a `hover:`, `focus:` or `dark:` in front, as they are a deliberate pair or a deliberate choice
 * for one theme; and a line (or the line under a comment) with `theme-exempt` in it, with the reason, e.g. the
 * weather icons page, which shows each icon on a light tile on purpose.
 */

const ALWAYS_DARK_FILES = [
    'components/Header.tsx',
    'components/Footer.tsx',
    'components/SearchBox.tsx',
    'components/TemperatureUnitSwitch.tsx',
    'components/ThemeToggle.tsx',
];

// the plain colours that have a named partner, and which one that is
const REPLACEMENTS: Record<string, string> = {
    'bg-white': 'bg-surface',
    'bg-gray-100': 'bg-page',
    'bg-gray-200': 'bg-sunken',
    'text-black': 'text-heading',
    'text-gray-900': 'text-ink-strong',
    'text-gray-800': 'text-ink',
    'text-gray-700': 'text-muted',
    'text-gray-500': 'text-faint',
    'text-gray-400': 'text-subtle',
    'border-gray-300': 'border-line',
    'border-gray-400': 'border-line-strong',
    'divide-gray-500': 'divide-divider',
    'text-blue-900': 'text-link',
    'text-red-700': 'text-danger',
};

/** The plain colours in a piece of source, e.g. 'bg-white (use bg-surface)'. */
const findPlainColours = (source: string): string[] => {
    const plainColour = new RegExp(
        `(?<![\\w-])(?<!hover:)(?<!focus:)(?<!dark:)(${Object.keys(REPLACEMENTS).join('|')})(?![\\w-])`,
        'g',
    );
    return Array.from(source.matchAll(plainColour)).map((match) => `${match[1]} (use ${REPLACEMENTS[match[1]]})`);
};

const sourceFiles = (directory: string): string[] =>
    fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            return entry.name === 'test' || entry.name === 'api' ? [] : sourceFiles(fullPath);
        }
        return entry.name.endsWith('.tsx') ? [fullPath] : [];
    });

describe('findPlainColours', () => {
    it.each([
        ['bg-white p-2', ['bg-white (use bg-surface)']],
        ['p-2 text-gray-800 text-black', ['text-gray-800 (use text-ink)', 'text-black (use text-heading)']],
        ['lg:border-gray-300', ['border-gray-300 (use border-line)']],
        ["background={'bg-white'}", ['bg-white (use bg-surface)']],
        ['bg-white/90', ['bg-white (use bg-surface)']],
    ])('should find the plain colours in "%s"', (source, expected) => {
        expect(findPlainColours(source)).toEqual(expected);
    });

    it.each([
        'bg-surface text-ink border-line',
        'bg-gray-800 text-gray-100 text-white',
        'text-gray-8000 bg-whitespace',
        'bg-surface/90 text-muted',
        'hover:text-black hover:bg-white focus:border-gray-300',
        'bg-surface dark:bg-gray-600 dark:text-white dark:text-gray-800',
    ])('should accept "%s"', (source) => {
        expect(findPlainColours(source)).toEqual([]);
    });
});

describe('weather icons', () => {
    // OpenWeather draws its icons for a light background: the night icons are dark grey. On a dark card they would
    // almost disappear, so they are brightened in the dark theme.
    const root = path.join(__dirname, '..');
    const files = sourceFiles(path.join(root, 'components'));

    it('should be brightened in the dark theme, wherever they are shown', () => {
        const icons = files.flatMap((file) =>
            Array.from(fs.readFileSync(file, 'utf8').matchAll(/<img[^>]*openweathermap\.org\/img\/wn[^>]*>/g)).map(
                (match) => ({ file: path.relative(root, file), tag: match[0] }),
            ),
        );

        expect(icons.length).toBeGreaterThanOrEqual(4);
        expect(icons.filter(({ tag }) => !tag.includes('dark:brightness-')).map(({ file }) => file)).toEqual([]);
    });
});

describe('colours in the components and pages', () => {
    const root = path.join(__dirname, '..');
    const files = [...sourceFiles(path.join(root, 'components')), ...sourceFiles(path.join(root, 'pages'))]
        .map((file) => path.relative(root, file))
        .filter((file) => !ALWAYS_DARK_FILES.includes(file));

    it('should find the source files', () => {
        expect(files.length).toBeGreaterThan(30);
    });

    it('should use the named colours, that follow the theme, and no plain colour that only suits the light theme', () => {
        const found: string[] = [];

        files.forEach((file) => {
            const lines = fs.readFileSync(path.join(root, file), 'utf8').split('\n');
            lines.forEach((line, index) => {
                const isExempt = line.includes('theme-exempt') || (lines[index - 1] ?? '').includes('theme-exempt');
                if (!isExempt) {
                    findPlainColours(line).forEach((problem) => found.push(`${file}:${index + 1} ${problem}`));
                }
            });
        });

        expect(found).toEqual([]);
    });
});
