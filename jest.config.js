module.exports = {
    globalSetup: '<rootDir>/jest.global-setup.js',
    setupFiles: ['<rootDir>/jest.env.ts'],
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
    testMatch: ['**/?(*.)spec.ts?(x)'],
    testEnvironment: 'jsdom',
};
