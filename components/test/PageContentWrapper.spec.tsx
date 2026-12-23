import React from 'react';
import { render } from '@testing-library/react';
import PageContentWrapper from '../PageContentWrapper';

describe('PageContentWrapper', () => {
    it('should render its children', () => {
        const { getByText } = render(
            <PageContentWrapper>
                <p>Some page content</p>
            </PageContentWrapper>,
        );

        expect(getByText('Some page content')).toBeInTheDocument();
    });

    it('should use the default layout classes when no custom classes are given', () => {
        const { container } = render(<PageContentWrapper>content</PageContentWrapper>);

        expect(container.firstChild).toHaveAttribute('class', 'md:container md:mx-auto px-4 pt-20 pb-4');
    });

    it('should replace the default padding with the custom classes but keep the container classes', () => {
        const { container } = render(
            <PageContentWrapper classNameCustomAttributes={'py-10 px-2'}>content</PageContentWrapper>,
        );

        expect(container.firstChild).toHaveAttribute('class', 'md:container md:mx-auto py-10 px-2');
    });

    it('should not add any classes when default attributes are switched off and there are no custom classes', () => {
        const { container } = render(<PageContentWrapper addDefaultAttributes={false}>content</PageContentWrapper>);

        expect(container.firstChild).toHaveAttribute('class', '');
    });

    it('should only use the custom classes when default attributes are switched off', () => {
        const { container } = render(
            <PageContentWrapper addDefaultAttributes={false} classNameCustomAttributes={'my-custom-class'}>
                content
            </PageContentWrapper>,
        );

        expect(container.firstChild).toHaveClass('my-custom-class');
        expect(container.firstChild).not.toHaveClass('md:container');
        expect(container.firstChild).not.toHaveClass('px-4');
    });

    it('should add the default attributes when addDefaultAttributes is explicitly true', () => {
        const { container } = render(<PageContentWrapper addDefaultAttributes={true}>content</PageContentWrapper>);

        expect(container.firstChild).toHaveClass('md:container', 'md:mx-auto', 'px-4', 'pt-20', 'pb-4');
    });
});
