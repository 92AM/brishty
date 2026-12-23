module.exports = {
    // Do not merge in config files from parent folders (e.g. when this repo is checked out as a nested git worktree).
    root: true,
    env: {
        browser: true,
        node: true,
        es2021: true,
        'jest/globals': true,
    },
    globals: {
        React: true,
        google: true,
        mount: true,
        mountWithRouter: true,
        shallow: true,
        shallowWithRouter: true,
        context: true,
        expect: true,
        jsdom: true,
        JSX: true,
    },
    extends: [
        'eslint:recommended',
        'plugin:react/recommended',
        'plugin:@typescript-eslint/recommended',
        'prettier',
        'plugin:prettier/recommended',
        'plugin:jest/recommended',
    ],
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaFeatures: {
            jsx: true,
        },
        ecmaVersion: 12,
        sourceType: 'module',
    },
    plugins: ['react', '@typescript-eslint'],
    rules: {
        'react/react-in-jsx-scope': 'off',
        'react/display-name': 'off',
        'no-var': 2,
        'no-undef': 2,
        'no-param-reassign': 2,
        // typescript-eslint 8 made these two stricter in its recommended config. They are set back to how they behaved
        // with typescript-eslint 4: expressions such as `cond ? a() : b();` are allowed, and so is an unused `err` in a
        // catch clause.
        '@typescript-eslint/no-unused-expressions': 'off',
        '@typescript-eslint/no-unused-vars': ['warn', { caughtErrors: 'none' }],
    },
    settings: {
        react: {
            version: 'detect',
        },
    },
    overrides: [
        {
            files: ['*.tsx'],
            rules: {
                '@typescript-eslint/explicit-function-return-type': 'off',
                '@typescript-eslint/explicit-module-boundary-types': 'off',
                '@typescript-eslint/no-empty-function': 'off',
                '@typescript-eslint/no-explicit-any': 'off',
            },
        },
        {
            files: ['*.ts'],
            rules: {
                '@typescript-eslint/no-empty-function': 'off',
                '@typescript-eslint/no-explicit-any': 'off',
            },
        },
        {
            files: ['*.js'],
            rules: {
                '@typescript-eslint/explicit-function-return-type': 'off',
                // Config files such as jest.config.js are CommonJS.
                '@typescript-eslint/no-require-imports': 'off',
            },
        },
    ],
};
