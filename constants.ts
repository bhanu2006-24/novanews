import { NewsCategory, SocialLink } from './types';

export const CATEGORIES: NewsCategory[] = [
  NewsCategory.TOP_STORIES,
  NewsCategory.TECHNOLOGY,
  NewsCategory.BUSINESS,
  NewsCategory.SCIENCE,
  NewsCategory.HEALTH,
  NewsCategory.SPORTS,
  NewsCategory.ENTERTAINMENT,
];

export const AUTHOR_LINKS: SocialLink[] = [
  {
    label: 'GitHub',
    url: 'https://github.com/Bhanu2006-24',
    icon: 'github'
  },
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/bhanu-saini-3bb251391/',
    icon: 'linkedin'
  }
];

export const APP_NAME = "NovaNews AI";
export const APP_DESCRIPTION = "Global perspective, synthesized by Intelligence.";