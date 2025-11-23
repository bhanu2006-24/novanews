import React from 'react';
import { NewsArticle } from '../types';
import { NewsCard } from './NewsCard';

interface BookmarksPageProps {
  bookmarks: NewsArticle[];
  onArticleClick: (article: NewsArticle) => void;
  onNavigateHome: () => void;
}

export const BookmarksPage: React.FC<BookmarksPageProps> = ({ bookmarks, onArticleClick, onNavigateHome }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 animate-[fadeIn_0.3s_ease-out]">
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-2">Saved Stories</h1>
            <p className="text-slate-600 dark:text-slate-400">Your personal collection of articles to read later.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {bookmarks.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="text-6xl mb-4 text-slate-300 dark:text-slate-600">🔖</div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No bookmarks yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8">Save interesting stories to read them here anytime.</p>
            <button 
              onClick={onNavigateHome}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              Browse Headlines
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((article) => (
              <NewsCard key={article.id} article={article} onClick={onArticleClick} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};