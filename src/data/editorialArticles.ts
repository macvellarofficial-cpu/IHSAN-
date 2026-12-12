import { BlogPost, Story } from '../types';
import { ARTICLES_PART_1 } from './articlesPart1';
import { ARTICLES_PART_2 } from './articlesPart2';
import { ARTICLES_PART_3 } from './articlesPart3';

export const EDITORIAL_CATALOG_VERSION = '2026-acf-editorial-15-v1';

export const EDITORIAL_CATEGORIES: string[] = [
  'Stories of Hope',
  'Education',
  'Child Protection',
  'Emergency Relief',
  'Nutrition',
  'Healthcare',
  'Girls Empowerment',
  'Disability Inclusion',
  'Family Strengthening',
  'Community Development',
  'Volunteer Stories',
  'Donor Impact',
  'Mental Health',
  'Safe Homes',
  'Foundation News'
];

export const LEGACY_SAMPLE_POST_IDS: string[] = ['post-1', 'post-2', 'post-3'];
export const LEGACY_SAMPLE_POST_SLUGS: string[] = [
  'spirit-of-albernath-humanitarian-action',
  'strengthening-child-safeguarding-2024',
  'food-relief-logistics-karamoja'
];

export const LEGACY_SAMPLE_STORY_IDS: string[] = ['story-1', 'story-2'];
export const LEGACY_SAMPLE_STORY_SLUGS: string[] = [
  'amina-path-to-classroom',
  'restoring-clean-water-rural-wakiso'
];

export const hydrateArticleContentText = (post: BlogPost): string => {
  if (!post.sections || post.sections.length === 0) {
    return post.content || '';
  }
  const chunks: string[] = [];
  if (post.featuredQuote) {
    chunks.push(`> "${post.featuredQuote}"`);
  }
  post.sections.forEach((sec, idx) => {
    chunks.push(`## ${sec.heading}`);
    if (sec.subheading) {
      chunks.push(`### ${sec.subheading}`);
    }
    sec.paragraphs.forEach((p) => chunks.push(p));
    if (post.pullQuotes && post.pullQuotes[idx]) {
      chunks.push(`> "${post.pullQuotes[idx]}"`);
    }
  });
  if (post.ctaHeadline && post.ctaBody) {
    chunks.push(`## ${post.ctaHeadline}`);
    chunks.push(post.ctaBody);
  }
  return chunks.join('\n\n');
};

const RAW_EDITORIAL_POSTS: BlogPost[] = [
  ...ARTICLES_PART_1,
  ...ARTICLES_PART_2,
  ...ARTICLES_PART_3
];

export const INITIAL_EDITORIAL_POSTS: BlogPost[] = RAW_EDITORIAL_POSTS.map((post) => ({
  ...post,
  content: post.content && post.content.trim().length > 200 ? post.content : hydrateArticleContentText(post),
  isPublished: post.isPublished !== false
}));

const storyIdFromArticleId = (id: string) => id.replace('acf-art-', 'acf-story-');

export const INITIAL_EDITORIAL_STORIES: Story[] = INITIAL_EDITORIAL_POSTS.map((post) => {
  const leadParagraphs: string[] = [];
  if (post.sections && post.sections.length > 0) {
    for (const sec of post.sections) {
      if (sec.paragraphs && sec.paragraphs.length > 0) {
        leadParagraphs.push(sec.paragraphs[0]);
      }
      if (leadParagraphs.length >= 5) break;
    }
  }
  const fullStoryText = post.sections
    ? post.sections.flatMap((sec) => [`## ${sec.heading}`, ...sec.paragraphs]).join('\n\n')
    : post.content;

  return {
    id: storyIdFromArticleId(post.id),
    title: post.title,
    slug: post.slug,
    category: post.category,
    location: post.location || 'Uganda',
    date: post.date,
    author: post.author,
    featuredImage: post.featuredImage,
    imageAltText: post.imageAltText || post.title,
    summary: post.summary,
    content: leadParagraphs.length > 0 ? leadParagraphs : [post.summary],
    fullStory: fullStoryText,
    impactOutcome:
      post.impactOutcome ||
      'Verified community intervention documented under Albernath Children\'s Foundation safeguarding protocols.',
    safeguardingNotice:
      post.safeguardingNotice ||
      'Child Safeguarding Note: Personal identifying details of minors are protected in compliance with our Child Protection Charter.',
    linkedArticleId: post.id,
    isPublished: post.isPublished !== false
  };
});

export const EDITORIAL_POSTS_BY_ID: Record<string, BlogPost> = Object.fromEntries(
  INITIAL_EDITORIAL_POSTS.map((p) => [p.id, p])
);

export const EDITORIAL_POSTS_BY_SLUG: Record<string, BlogPost> = Object.fromEntries(
  INITIAL_EDITORIAL_POSTS.map((p) => [p.slug, p])
);

export const EDITORIAL_STORIES_BY_ID: Record<string, Story> = Object.fromEntries(
  INITIAL_EDITORIAL_STORIES.map((s) => [s.id, s])
);

export const EDITORIAL_STORIES_BY_SLUG: Record<string, Story> = Object.fromEntries(
  INITIAL_EDITORIAL_STORIES.map((s) => [s.slug, s])
);
