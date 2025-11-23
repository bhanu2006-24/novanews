import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { NewsGrid } from './components/NewsGrid';
import { Footer } from './components/Footer';
import { ArticlePage } from './components/ArticlePage';
import { AboutPage } from './components/AboutPage';
import { BookmarksPage } from './components/BookmarksPage';
import { Pagination } from './components/Pagination';
import { fetchNewsByCategory } from './services/geminiService';
import { NewsArticle, NewsCategory, ViewType, UserSettings } from './types';

const DEFAULT_SETTINGS: UserSettings = {
  darkMode: true,
};

const ITEMS_PER_PAGE = 12;

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<NewsCategory>(NewsCategory.TOP_STORIES);
  const [currentView, setCurrentView] = useState<ViewType>('HOME');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [customSearch, setCustomSearch] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  
  // Local Storage State
  const [bookmarks, setBookmarks] = useState<NewsArticle[]>(() => {
    try {
        const saved = localStorage.getItem('nova_bookmarks');
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
        const saved = localStorage.getItem('nova_settings');
        return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
        return DEFAULT_SETTINGS;
    }
  });

  // Handle Scroll to Top visibility
  useEffect(() => {
    const checkScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', checkScroll);
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Effects for Settings
  useEffect(() => {
    localStorage.setItem('nova_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('nova_settings', JSON.stringify(settings));
    
    // Apply Dark Mode
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  // Initial check for system preference
  useEffect(() => {
    if (!localStorage.getItem('nova_settings')) {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            setSettings(prev => ({ ...prev, darkMode: true }));
        } else {
            setSettings(prev => ({ ...prev, darkMode: false }));
        }
    }
  }, []);

  useEffect(() => {
    // Only fetch news if we are in Home view
    if (currentView === 'HOME') {
      const loadNews = async () => {
        setLoading(true);
        const categoryToFetch = customSearch ? activeCategory : activeCategory;
        const searchTerm = customSearch || undefined;
        
        const data = await fetchNewsByCategory(categoryToFetch, searchTerm);
        
        setArticles(data.articles);
        setLoading(false);
      };

      // Simple debounce
      const timer = setTimeout(loadNews, 100);
      return () => clearTimeout(timer);
    }
  }, [activeCategory, customSearch, currentView]);

  const handleCategoryChange = (category: NewsCategory) => {
    setCustomSearch(null);
    setActiveCategory(category);
    setCurrentPage(1); // Reset page on category change
    setCurrentView('HOME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (term: string) => {
    setCustomSearch(term);
    setCurrentPage(1); // Reset page on search
    setCurrentView('HOME');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArticleClick = (article: NewsArticle) => {
    setSelectedArticle(article);
    setCurrentView('ARTICLE');
  };

  const handlePageChange = (page: number) => {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to top on page change
  };

  const showToastMessage = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 3000);
  };

  const toggleBookmark = (article: NewsArticle) => {
    if (bookmarks.some(b => b.id === article.id)) {
        setBookmarks(bookmarks.filter(b => b.id !== article.id));
        showToastMessage("Removed from bookmarks");
    } else {
        setBookmarks([...bookmarks, article]);
        showToastMessage("Saved to bookmarks");
    }
  };

  const toggleTheme = () => {
    setSettings(prev => ({ ...prev, darkMode: !prev.darkMode }));
    showToastMessage(settings.darkMode ? "Switched to Light Mode" : "Switched to Dark Mode");
  };

  const renderContent = () => {
    switch (currentView) {
      case 'ARTICLE':
        return selectedArticle ? (
          <ArticlePage 
            article={selectedArticle} 
            onBack={() => setCurrentView('HOME')} 
            isBookmarked={bookmarks.some(b => b.id === selectedArticle.id)}
            onToggleBookmark={() => toggleBookmark(selectedArticle)}
            relatedArticles={articles.filter(a => a.id !== selectedArticle.id)}
            onArticleClick={handleArticleClick}
            showToast={showToastMessage}
          />
        ) : null;
      
      case 'ABOUT':
        return <AboutPage />;

      case 'BOOKMARKS':
        return <BookmarksPage bookmarks={bookmarks} onArticleClick={handleArticleClick} onNavigateHome={() => setCurrentView('HOME')} />;

      case 'HOME':
      default:
        // Pagination Logic
        const totalPages = Math.ceil(articles.length / ITEMS_PER_PAGE);
        const currentArticles = articles.slice(
            (currentPage - 1) * ITEMS_PER_PAGE, 
            currentPage * ITEMS_PER_PAGE
        );

        return (
          <>
            <HeroSection category={customSearch ? `Search Results: ${customSearch}` : activeCategory} />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10 pb-20">
              
              {/* Breaking News Ticker */}
              {!loading && (
                <div className="mb-8 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-800 p-3 flex items-center overflow-hidden">
                  <span className="inline-flex items-center justify-center px-3 py-1 bg-red-600 text-white text-xs font-bold uppercase rounded mr-4 shrink-0 animate-pulse">
                    Breaking
                  </span>
                  <div className="whitespace-nowrap overflow-hidden text-sm text-slate-700 dark:text-slate-300 font-medium w-full">
                     <span className="animate-[marquee_20s_linear_infinite] inline-block">
                        {articles.slice(0, 5).map(a => `${a.headline} • `).join('')}
                     </span>
                  </div>
                </div>
              )}

              <NewsGrid 
                articles={currentArticles} 
                isLoading={loading} 
                onArticleClick={handleArticleClick}
                bookmarks={bookmarks}
                onToggleBookmark={toggleBookmark}
              />

              {!loading && articles.length > ITEMS_PER_PAGE && (
                  <Pagination 
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
              )}
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans">
      <Navbar 
        activeCategory={activeCategory} 
        onSelectCategory={handleCategoryChange} 
        onNavigate={setCurrentView}
        onSearch={handleSearch}
        currentView={currentView}
        darkMode={settings.darkMode}
        toggleTheme={toggleTheme}
      />

      <main className="flex-grow">
        {renderContent()}
      </main>

      {currentView !== 'ARTICLE' && <Footer />}

      {/* Toast Notification */}
      <div className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[60] transition-all duration-300 ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
         <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-2xl font-medium text-sm flex items-center">
            <svg className="w-5 h-5 mr-2 text-green-400 dark:text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {toast.message}
         </div>
      </div>

      {/* Scroll To Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 p-3 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-all duration-300 transform z-50 ${
          showScrollTop ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'
        }`}
        title="Scroll to Top"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
      
      {/* CSS for marquee */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default App;