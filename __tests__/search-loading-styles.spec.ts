import fs from 'fs';
import path from 'path';

/**
 * The location search library draws its loading spinner with Bootstrap's markup, and the site has no Bootstrap CSS.
 * These rules in styles/customStyles.css draw the spinner and hide the screen reader label. Without them a bare
 * "Loading..." text shows up in the search box. (CSS is not applied in Jest, so the rules themselves are checked.)
 */
describe('search loading spinner styles', () => {
    const css = fs.readFileSync(path.join(__dirname, '../styles/customStyles.css'), 'utf8');
    const rule = (selector: string): string => {
        const start = css.indexOf(selector);
        return start < 0 ? '' : css.slice(start, css.indexOf('}', start));
    };

    it('should draw a spinning ring for the loader', () => {
        const loader = rule('.rbt-loader {');

        expect(loader).toContain('border-radius: 50%');
        expect(loader).toContain('animation: rbt-loader-spin');
        expect(css).toContain('@keyframes rbt-loader-spin');
    });

    it('should hide the "Loading..." label from sight but keep it for screen readers', () => {
        const hidden = rule('.rbt-loader .visually-hidden');

        expect(hidden).toContain('clip: rect(0, 0, 0, 0)');
        expect(hidden).toContain('width: 1px');
        // not display: none, that would hide it from screen readers as well
        expect(hidden).not.toContain('display: none');
        expect(css).toContain('.rbt-loader .sr-only');
    });

    it('should spin more slowly for people who prefer reduced motion', () => {
        expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    });
});
