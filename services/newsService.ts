import { NewsArticle, NewsResponse, WeatherData } from '../types';

// API Configuration
// Using SauravKanchan's NewsAPI wrapper which hosts static JSON files (No Auth Required)
const NEWS_API_BASE = 'https://saurav.tech/NewsAPI/top-headlines/category';

// Using Open-Meteo for Weather (No Auth Required)
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.0060&current_weather=true'; 

const GRADIENTS = [
  "from-blue-500 to-cyan-400",
  "from-indigo-500 to-purple-500",
  "from-emerald-500 to-teal-400",
  "from-rose-500 to-pink-500",
  "from-amber-500 to-orange-400",
  "from-violet-600 to-indigo-600",
  "from-fuchsia-600 to-pink-600",
  "from-cyan-500 to-blue-500"
];

// Map our display categories to the API's category slugs
const CATEGORY_MAP: Record<string, string> = {
  'Top Stories': 'general',
  'Technology': 'technology',
  'Business': 'business',
  'Science': 'science',
  'Health': 'health',
  'Sports': 'sports',
  'Entertainment': 'entertainment'
};

const formatDate = (isoString: string): string => {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    // Relative time for recent articles
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch (e) {
    return 'Recent';
  }
};

const estimateReadTime = (content: string): string => {
  const words = content ? content.split(/\s+/).length : 0;
  const minutes = Math.ceil(words / 200);
  return `${Math.max(1, minutes)} min read`;
};

// Helper to clean up NewsAPI content artifacts
const cleanContent = (content: string, summary: string): string => {
  if (!content) return summary || "";
  
  // Remove the common "[+1234 chars]" suffix from NewsAPI
  // Also common: "Read more..." or char counts
  let cleaned = content
    .replace(/\[\+\d+ chars\]$/, '')
    .replace(/\[\+\d+ characters\]$/, '')
    .trim();
  
  // If the content is very short or identical to description, try to combine them meaningfully
  if (cleaned.length < 50 && summary && summary.length > cleaned.length) {
     return summary;
  }

  // Remove trailing ellipsis if it exists after cleaning
  if (cleaned.endsWith('...')) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  
  return cleaned;
};

export const fetchNewsByCategory = async (category: string, searchTerm?: string): Promise<NewsResponse> => {
  try {
    // Determine API Category
    const apiCategory = CATEGORY_MAP[category] || 'general';
    
    // Fetch from multiple regions to ensure "Working" content and variety
    // SauravTech API supports: us, in (India), gb (UK), fr (France), etc.
    // We combine US, GB, and IN for a robust English dataset.
    const regions = ['us', 'gb', 'in'];
    const urls = regions.map(region => `${NEWS_API_BASE}/${apiCategory}/${region}.json`);

    const responses = await Promise.all(urls.map(url => fetch(url).catch(e => null)));
    
    let allRawArticles: any[] = [];

    for (const response of responses) {
      if (response && response.ok) {
        const data = await response.json();
        if (data.articles && Array.isArray(data.articles)) {
          allRawArticles = [...allRawArticles, ...data.articles];
        }
      }
    }

    // Sort by Date (Newest First)
    allRawArticles.sort((a, b) => {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

    // Deduplicate based on Title
    const seenTitles = new Set();
    
    // Transform API data to our NewsArticle interface
    let articles: NewsArticle[] = allRawArticles.map((item: any, index: number) => {
      // Filter out removed articles or duplicates
      if (!item.title || item.title === '[Removed]') return null;
      
      const normalizedTitle = item.title.toLowerCase().trim();
      if (seenTitles.has(normalizedTitle)) return null;
      seenTitles.add(normalizedTitle);

      const rawContent = item.content || item.description || "";
      const summary = item.description || item.title;
      
      return {
        id: item.url || `news-${index}-${Date.now()}`,
        headline: item.title,
        summary: summary,
        content: cleanContent(rawContent, summary),
        category: category,
        timestamp: formatDate(item.publishedAt),
        author: item.author || item.source?.name || "Unknown Author",
        readTime: estimateReadTime(rawContent || summary),
        imageUrl: item.urlToImage,
        gradient: GRADIENTS[index % GRADIENTS.length],
        url: item.url,
        source: item.source?.name || "News Source"
      };
    }).filter((article: NewsArticle | null): article is NewsArticle => article !== null);

    // Client-side search filtering
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      articles = articles.filter(a => 
        a.headline.toLowerCase().includes(lowerTerm) || 
        a.summary.toLowerCase().includes(lowerTerm)
      );
    }

    return {
      articles,
      sources: []
    };

  } catch (error) {
    console.error("Error fetching news:", error);
    return { articles: [], sources: [] };
  }
};

export const fetchWeather = async (): Promise<WeatherData> => {
  try {
    const response = await fetch(WEATHER_API);
    const data = await response.json();
    
    if (!data.current_weather) throw new Error("Invalid weather data");

    const code = data.current_weather.weathercode;
    let condition = 'Sunny';
    
    // Simple WMO code mapping
    if (code >= 1 && code <= 3) condition = 'Partly Cloudy';
    else if (code >= 45 && code <= 48) condition = 'Foggy';
    else if (code >= 51 && code <= 67) condition = 'Rainy';
    else if (code >= 71) condition = 'Snowy';
    else if (code >= 95) condition = 'Stormy';

    return {
      temp: Math.round(data.current_weather.temperature),
      condition: condition,
      location: 'New York' 
    };
  } catch (error) {
    console.error("Weather fetch failed", error);
    return {
      temp: 22,
      condition: 'Sunny',
      location: 'New York'
    };
  }
};