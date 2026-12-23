/* eslint @typescript-eslint/no-var-requires: "off" */

const nextJest = require('next/jest');

// next/jest compiles the code with the same SWC setup as `next build` (so no .babelrc is needed) and stubs out
// css and image imports.
const createJestConfig = nextJest({ dir: './' });

const customJestConfig = {
    globalSetup: '<rootDir>/jest.global-setup.js',
    setupFiles: ['<rootDir>/jest.env.ts'],
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    testMatch: ['**/?(*.)spec.ts?(x)'],
    testEnvironment: 'jsdom',
};

// react-leaflet 4+ only ships ES modules, which Jest cannot run as is, so they are compiled like the app code.
// next/jest does not let this list be changed from the config above, hence overriding it once it is created.
const esModulePackagesToTransform = ['react-leaflet', '@react-leaflet/core'];

module.exports = async () => {
    const config = await createJestConfig(customJestConfig)();
    return {
        ...config,
        transformIgnorePatterns: [
            `/node_modules/(?!(${esModulePackagesToTransform.join('|')})/)`,
            ...config.transformIgnorePatterns.filter((pattern) => !pattern.startsWith('/node_modules/')),
        ],
    };
};
