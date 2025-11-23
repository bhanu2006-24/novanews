import React from 'react';
import { NewsArticle } from '../types';
import { NewsCard } from './NewsCard';

interface NewsGridProps {
  articles: NewsArticle[];
  isLoading: boolean;
  onArticleClick: (article: NewsArticle) => void;
  bookmarks?: NewsArticle[];
  onToggleBookmark?: (article: NewsArticle) => void;
}

export const NewsGrid: React.FC<NewsGridProps> = ({ articles, isLoading, onArticleClick, bookmarks = [], onToggleBookmark }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-xl h-80 animate-pulse border border-slate-200 dark:border-slate-700 p-6 flex flex-col">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-6"></div>
            <div className="flex-1 space-y-2">
               <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
               <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
               <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🗞️</div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No stories found</h3>
        <p className="text-slate-500 dark:text-slate-400">Try selecting a different category or refreshing the page.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map((article) => {
        const isBookmarked = bookmarks.some(b => b.id === article.id);
        return (
          <NewsCard 
            key={article.id} 
            article={article} 
            onClick={onArticleClick} 
            isBookmarked={isBookmarked}
            onToggleBookmark={() => onToggleBookmark && onToggleBookmark(article)}
          />
        );
      })}
    </div>
  );
};