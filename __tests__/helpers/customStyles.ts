import fs from 'fs';
import path from 'path';
import postcss, { Declaration, Root, Rule } from 'postcss';
import tailwindcss from 'tailwindcss';
import tailwindConfig from '../../tailwind.config';

/**
 * styles/customStyles.css has rules for parts of the page that other libraries draw (the map, the search box). Its
 * rules are written with Tailwind's `dark:`, so they only apply in dark mode. CSS is not applied in Jest, so the style
 * sheet is compiled the way the build does it, and the rules that come out are checked.
 */

// What Tailwind adds to the selector of a rule for each of the two ways of being in dark mode
export const IF_DEVICE_IS_DARK = ':not([data-theme="light"] *)';
export const IF_DARK_WAS_CHOSEN = ':is([data-theme="dark"] *)';

export const compileCustomStyles = async (): Promise<Root> => {
    const css = fs.readFileSync(path.join(__dirname, '../../styles/customStyles.css'), 'utf8');
    // there are no class names to find in these tests, so there is nothing for Tailwind to scan
    const config = { ...tailwindConfig, content: [{ raw: '', extension: 'html' }] };
    const result = await postcss([tailwindcss(config as any)]).process(css, { from: undefined });
    return postcss.parse(result.css);
};

export const selectorsOf = (rule: Rule): string[] => rule.selectors.map((selector) => selector.trim());

export interface CompiledDeclaration {
    value: string;
    important: boolean;
}

/** What the rules for this selector set in both themes: the ones with no condition for dark mode. */
export const declarationsInBothThemes = (root: Root, selector: string) => darkDeclarations(root, selector, '');

/** What the rules that apply to this selector set, in dark mode, in the given way of being dark. */
export const darkDeclarations = (root: Root, selector: string, suffix: string): Record<string, CompiledDeclaration> => {
    const declarations: Record<string, CompiledDeclaration> = {};
    root.walkRules((rule) => {
        if (selectorsOf(rule).includes(`${selector}${suffix}`)) {
            rule.walkDecls((declaration: Declaration) => {
                declarations[declaration.prop] = {
                    value: declaration.value,
                    important: declaration.important === true,
                };
            });
        }
    });
    return declarations;
};
