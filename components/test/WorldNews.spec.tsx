import React from 'react';
import { render, screen } from '@testing-library/react';
import WorldNews from '../WorldNews';
import { newsWithOnlyRequiredFields, worldNews } from './fixtures';

describe('WorldNews', () => {
    it('should show the World News heading', () => {
        render(<WorldNews items={[]} />);

        expect(screen.getByText('World News')).toBeInTheDocument();
    });

    it('should show no news items when there are none', () => {
        const { container } = render(<WorldNews items={[]} />);

        expect(container.querySelectorAll('img')).toHaveLength(0);
    });

    it('should show the title, description, byline and published date of a news item', () => {
        const [firstNews] = worldNews;

        render(<WorldNews items={[firstNews]} />);

        expect(screen.getByText(firstNews.title)).toBeInTheDocument();
        expect(screen.getByText(firstNews.newsDescription as string)).toBeInTheDocument();
        expect(screen.getByText('By Vivian Nereim')).toBeInTheDocument();
        expect(screen.getByText('Sun Mar 12 2023')).toBeInTheDocument();
    });

    it('should show the news image with the copyright as its alt text', () => {
        const [firstNews] = worldNews;

        render(<WorldNews items={[firstNews]} />);

        const image = screen.getByAltText('China Daily/via Reuters');
        expect(image).toHaveAttribute('src', firstNews.imageSource);
        expect(image).toHaveAttribute('loading', 'lazy');
    });

    it('should show the section, the subsection and every facet', () => {
        const [firstNews] = worldNews;

        render(<WorldNews items={[firstNews]} />);

        expect(screen.getByText('world')).toBeInTheDocument();
        expect(screen.getByText('middleeast')).toBeInTheDocument();
        (firstNews.facets as string[]).forEach((facet) => expect(screen.getByText(facet)).toBeInTheDocument());
    });

    it('should show one entry for each news item', () => {
        render(<WorldNews items={worldNews} />);

        worldNews.forEach((news) => expect(screen.getByText(news.title)).toBeInTheDocument());
    });

    it('should only show what is available when a news item has just the required fields', () => {
        render(<WorldNews items={[newsWithOnlyRequiredFields]} />);

        const card = screen.getByText(newsWithOnlyRequiredFields.title).parentElement?.parentElement;

        expect(card).toHaveTextContent(/^A very short news itemPublished on : Mon Mar 13 2023$/);
    });

    it('should skip facets that are empty', () => {
        render(<WorldNews items={[{ ...newsWithOnlyRequiredFields, facets: ['Angola', '', 'Luanda (Angola)'] }]} />);

        expect(screen.getByText('Angola')).toBeInTheDocument();
        expect(screen.getByText('Luanda (Angola)')).toBeInTheDocument();
        expect(screen.getAllByText(/Angola/)).toHaveLength(2);
    });
});
