export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  content: string; // Full article content or extended description
  category: string;
  timestamp: string;
  author: string;
  readTime: string;
  imageUrl?: string; 
  gradient: string; // CSS gradient for visual appeal (fallback)
  url?: string; // Link to original article
  source?: string; // Source publisher name
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface NewsResponse {
  articles: NewsArticle[];
  sources: GroundingSource[];
}

export enum NewsCategory {
  TOP_STORIES = 'Top Stories',
  TECHNOLOGY = 'Technology',
  BUSINESS = 'Business',
  SCIENCE = 'Science',
  HEALTH = 'Health',
  SPORTS = 'Sports',
  ENTERTAINMENT = 'Entertainment',
}

export interface SocialLink {
  label: string;
  url: string;
  icon?: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  location: string;
}

export type ViewType = 'HOME' | 'ARTICLE' | 'ABOUT' | 'BOOKMARKS';

export interface UserSettings {
  darkMode: boolean;
}