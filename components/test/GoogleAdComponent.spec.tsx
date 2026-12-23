import React from 'react';
import { render } from '@testing-library/react';
import { GoogleAdComponent } from '../GoogleAdComponent';
import { getDocument, getWindow } from '../../services/BrowserService';

jest.mock('../../services/BrowserService');

describe('GoogleAdComponent', () => {
    const getWindowMock = getWindow as jest.Mock;
    const getDocumentMock = getDocument as jest.Mock;
    const getElementsByClassNameMock = jest.fn();

    let windowMock: { adsbygoogle?: unknown[] };

    beforeEach(() => {
        jest.resetAllMocks();
        windowMock = {};
        getWindowMock.mockReturnValue(windowMock);
        getDocumentMock.mockReturnValue({ getElementsByClassName: getElementsByClassNameMock });
    });

    it('should ask google to fill the ad slot', () => {
        getElementsByClassNameMock.mockReturnValue({ length: 2 });

        render(<GoogleAdComponent />);

        expect(windowMock.adsbygoogle).toEqual([{}]);
    });

    it('should add to the ad slots google already knows about', () => {
        windowMock.adsbygoogle = [{ existing: 'slot' }];
        getElementsByClassNameMock.mockReturnValue({ length: 2 });

        render(<GoogleAdComponent />);

        expect(windowMock.adsbygoogle).toEqual([{ existing: 'slot' }, {}]);
    });

    it('should count the adsbygoogle elements on the page', () => {
        getElementsByClassNameMock.mockReturnValue({ length: 2 });

        render(<GoogleAdComponent />);

        expect(getElementsByClassNameMock).toHaveBeenCalledWith('adsbygoogle');
    });

    it('should show the ad when google has put more than one ad element on the page', () => {
        getElementsByClassNameMock.mockReturnValue({ length: 2 });

        const { container } = render(<GoogleAdComponent />);

        const ad = container.querySelector('ins.adsbygoogle');
        expect(ad).toBeInTheDocument();
        expect(ad).toHaveAttribute('data-ad-client', 'ca-pub-5329664133778287');
        expect(ad).toHaveAttribute('data-ad-slot', '5523921350');
        expect(ad).toHaveAttribute('data-ad-format', 'auto');
        expect(ad).toHaveAttribute('data-full-width-responsive', 'true');
    });

    it('should collapse the ad when there is only one ad element on the page', () => {
        getElementsByClassNameMock.mockReturnValue({ length: 1 });

        const { container } = render(<GoogleAdComponent />);

        expect(container).toBeEmptyDOMElement();
    });

    it('should collapse the ad when there are no ad elements on the page', () => {
        getElementsByClassNameMock.mockReturnValue({ length: 0 });

        const { container } = render(<GoogleAdComponent />);

        expect(container).toBeEmptyDOMElement();
    });
});
