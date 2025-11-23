import React, { useState } from 'react';
import { NewsArticle } from '../types';

interface NewsCardProps {
  article: NewsArticle;
  onClick: (article: NewsArticle) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ article, onClick, isBookmarked, onToggleBookmark }) => {
  const [imageError, setImageError] = useState(false);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleBookmark) onToggleBookmark();
  };

  return (
    <div 
      className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 dark:border-slate-700 flex flex-col h-full cursor-pointer hover:-translate-y-1 relative"
      onClick={() => onClick(article)}
    >
      {/* Bookmark Button Overlay */}
      <button
        onClick={handleBookmarkClick}
        className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md transition-all duration-200 ${
          isBookmarked 
            ? 'bg-blue-600 text-white shadow-lg scale-100' 
            : 'bg-white/30 text-white hover:bg-white hover:text-red-500 opacity-0 group-hover:opacity-100 scale-90 hover:scale-100'
        }`}
        title={isBookmarked ? "Remove bookmark" : "Bookmark this"}
      >
        <svg className="w-5 h-5" fill={isBookmarked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>

      {/* Image Container */}
      <div className="h-48 w-full relative overflow-hidden bg-slate-200 dark:bg-slate-700">
        {article.imageUrl && !imageError ? (
          <img 
            src={article.imageUrl} 
            alt={article.headline}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${article.gradient} relative`}>
             <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300" />
          </div>
        )}
        
        <div className="absolute top-3 left-4">
           <span className="inline-block px-2 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-md text-slate-900 dark:text-white text-xs font-bold tracking-wider uppercase shadow-sm">
            {article.source || article.category}
          </span>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center space-x-2 mb-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <span>{article.timestamp}</span>
          <span>•</span>
          <span>{article.readTime}</span>
        </div>
        
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 line-clamp-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight">
          {article.headline}
        </h3>
        
        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6 line-clamp-3 flex-1">
          {article.summary}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center space-x-2 truncate pr-4">
            <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
              {article.author.charAt(0)}
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{article.author}</span>
          </div>
          
          <span className="text-blue-600 dark:text-blue-400 text-sm font-semibold flex items-center group-hover:translate-x-1 transition-transform shrink-0">
            Read
            <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
};