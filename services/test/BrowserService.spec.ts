import { getDocument, getWindow } from '../BrowserService';

// The SWC compiler used by next/jest defines ES module exports as read-only properties, so unlike with Babel they
// cannot be replaced with jest.spyOn on the module namespace. Replacing the exports with jest.mock does the same.
jest.mock('../BrowserService', () => ({
    ...jest.requireActual('../BrowserService'),
    getWindow: jest.fn(),
    getDocument: jest.fn(),
}));

describe('BrowserService', () => {
    const window = {
        name: 'this is a window',
    } as Window;

    const document = {
        title: 'this is a document',
    } as Document;

    beforeAll(() => {
        jest.mocked(getWindow).mockReturnValue(window);
        jest.mocked(getDocument).mockReturnValue(document);
    });

    it('test get window', () => {
        expect(getWindow()).toEqual({
            name: 'this is a window',
        });
    });

    it('test get document', () => {
        expect(getDocument()).toEqual({
            title: 'this is a document',
        });
    });
});
