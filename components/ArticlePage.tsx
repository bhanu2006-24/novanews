import React, { useEffect, useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { NewsArticle } from '../types';

interface ArticlePageProps {
  article: NewsArticle;
  onBack: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  relatedArticles: NewsArticle[];
  onArticleClick: (article: NewsArticle) => void;
  showToast: (msg: string) => void;
}

export const ArticlePage: React.FC<ArticlePageProps> = ({ 
  article, 
  onBack, 
  isBookmarked, 
  onToggleBookmark, 
  relatedArticles,
  onArticleClick,
  showToast
}) => {
  const [readingProgress, setReadingProgress] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setReadingProgress(Math.min(100, Math.max(0, progress)));
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
        window.removeEventListener('scroll', handleScroll);
        window.speechSynthesis.cancel(); // Stop speech when leaving page
    };
  }, [article]);

  const handleCopyLink = () => {
      const url = article.url || window.location.href;
      navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard!');
  };

  const getShareUrl = () => article.url || window.location.href;
  const getShareText = () => encodeURIComponent(article.headline);

  const shareToTwitter = () => {
      window.open(`https://twitter.com/intent/tweet?text=${getShareText()}&url=${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareToLinkedIn = () => {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareToFacebook = () => {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareToReddit = () => {
      window.open(`https://reddit.com/submit?url=${encodeURIComponent(getShareUrl())}&title=${getShareText()}`, '_blank');
  };

  const shareToWhatsApp = () => {
      window.open(`https://wa.me/?text=${getShareText()}%20${encodeURIComponent(getShareUrl())}`, '_blank');
  };

  const shareViaEmail = () => {
      window.open(`mailto:?subject=${getShareText()}&body=Check out this article: ${getShareUrl()}`, '_blank');
  };

  const toggleSpeech = () => {
      if (isPlaying) {
          window.speechSynthesis.cancel();
          setIsPlaying(false);
      } else {
          const textToRead = `${article.headline}. ${article.summary}. ${article.content}`;
          const utterance = new SpeechSynthesisUtterance(textToRead);
          utterance.rate = 0.9;
          utterance.pitch = 1;
          utterance.onend = () => setIsPlaying(false);
          
          // Try to select a nice voice
          const voices = window.speechSynthesis.getVoices();
          const preferredVoice = voices.find(v => v.lang === 'en-US' && v.name.includes('Google')) || voices[0];
          if (preferredVoice) utterance.voice = preferredVoice;

          speechRef.current = utterance;
          window.speechSynthesis.speak(utterance);
          setIsPlaying(true);
      }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 pb-20 animate-[fadeIn_0.3s_ease-out] transition-colors duration-300">
      
      {/* Reading Progress Bar */}
      <div className="fixed top-16 left-0 h-1 bg-blue-600 z-40 transition-all duration-100" style={{ width: `${readingProgress}%` }} />

      {/* Hero Header */}
      <div className="relative w-full bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 pb-12 pt-8 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="max-w-4xl mx-auto">
          <button 
            onClick={onBack}
            className="group flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 mb-8 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mr-2 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 transition-colors">
              <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </div>
            Back to Headlines
          </button>
          
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-bold uppercase tracking-wide">
              {article.category}
            </span>
            <span className="text-slate-400 text-sm font-medium flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {article.readTime}
            </span>
            <span className="text-slate-400 text-sm font-medium">
               {article.timestamp}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-8 font-serif tracking-tight">
            {article.headline}
          </h1>

          <div className="flex flex-col md:flex-row md:items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6 gap-6">
             {/* Author Info */}
             <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${article.gradient} flex items-center justify-center text-white font-bold text-xl shadow-lg shrink-0`}>
                  {article.author.charAt(0)}
                </div>
                <div className="truncate">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{article.author}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide truncate">{article.source}</p>
                </div>
             </div>
             
             {/* Actions */}
             <div className="flex flex-wrap items-center gap-2">
               {/* Read Aloud */}
               <button
                  onClick={toggleSpeech}
                  className={`p-2 rounded-full transition-colors ${isPlaying ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  title={isPlaying ? "Stop Reading" : "Read Aloud"}
               >
                 {isPlaying ? (
                    <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                    </svg>
                 ) : (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                 )}
               </button>

               {/* Bookmark */}
               <button 
                 onClick={onToggleBookmark}
                 className={`p-2 rounded-full transition-colors ${isBookmarked ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                 title={isBookmarked ? "Remove from saved" : "Save for later"}
               >
                 <svg className="w-6 h-6" fill={isBookmarked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                 </svg>
               </button>
               
               {/* Share Buttons Group */}
               <div className="flex items-center space-x-1 border-l border-slate-200 dark:border-slate-700 pl-2">
                   {/* Twitter */}
                   <button onClick={shareToTwitter} className="p-2 text-slate-400 hover:text-[#1DA1F2] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Share on Twitter">
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
                   </button>
                   {/* Facebook */}
                   <button onClick={shareToFacebook} className="p-2 text-slate-400 hover:text-[#1877F2] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Share on Facebook">
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                   </button>
                   {/* LinkedIn */}
                   <button onClick={shareToLinkedIn} className="p-2 text-slate-400 hover:text-[#0A66C2] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Share on LinkedIn">
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                   </button>
                   {/* WhatsApp */}
                   <button onClick={shareToWhatsApp} className="p-2 text-slate-400 hover:text-[#25D366] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Share on WhatsApp">
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                   </button>
                   {/* Reddit */}
                   <button onClick={shareToReddit} className="p-2 text-slate-400 hover:text-[#FF4500] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Share on Reddit">
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/></svg>
                   </button>
                   {/* Email */}
                   <button onClick={shareViaEmail} className="p-2 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Share via Email">
                       <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                   </button>
                   {/* Copy Link */}
                   <button onClick={handleCopyLink} className="p-2 text-slate-400 hover:text-green-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" title="Copy Link">
                       <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                   </button>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Featured Image (If available) */}
      {article.imageUrl && !imageError && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-12 relative z-10">
          <div className="rounded-xl overflow-hidden shadow-2xl">
            <img 
                src={article.imageUrl} 
                alt={article.headline} 
                className="w-full h-auto max-h-[600px] object-cover"
                onError={() => setImageError(true)}
            />
          </div>
          {article.source && (
              <div className="text-right mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Image Source: {article.source}
              </div>
          )}
        </div>
      )}


      {/* Article Body */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <article className="article-body prose prose-slate dark:prose-invert max-w-none prose-lg">
           {/* Summary displayed as lead paragraph */}
           <div className="text-xl leading-relaxed text-slate-700 dark:text-slate-300 font-medium mb-8 p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="text-6xl float-left mr-3 -mt-2 text-blue-500 dark:text-blue-400 font-serif">“</span>
              {article.summary}
           </div>
           
           {/* Content with markdown support */}
           <div className="text-slate-600 dark:text-slate-300 relative">
              <ReactMarkdown>{article.content}</ReactMarkdown>
              
              {/* Visual Fade Out for "Read More" effect */}
              <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-white dark:from-slate-950 to-transparent pointer-events-none"></div>
           </div>
        </article>

        {/* Read Full Story Link (Enhanced) */}
        {article.url && (
            <div className="mt-8 bg-blue-50 dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-2xl p-8 text-center shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-xl"></div>
               <div className="relative z-10">
                   <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Continue Reading the Full Story</h4>
                   <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-lg mx-auto">
                     We've summarized the key points, but the full in-depth article is available on <strong>{article.source || 'the source website'}</strong>.
                   </p>
                   <a 
                      href={article.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-bold rounded-full shadow-lg text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:-translate-y-1 transition-all duration-200"
                   >
                      Read Full Article
                      <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                   </a>
               </div>
            </div>
        )}

        <div className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-10">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Related Stories</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedArticles.slice(0, 2).map((related) => (
                    <div 
                        key={related.id} 
                        className="group cursor-pointer bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-900 transition-all shadow-sm hover:shadow-md"
                        onClick={() => onArticleClick(related)}
                    >
                        <div className={`h-40 w-full rounded-lg bg-slate-200 dark:bg-slate-800 mb-3 relative overflow-hidden`}>
                             {related.imageUrl ? (
                                 <img src={related.imageUrl} alt={related.headline} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }}/>
                             ) : (
                                <div className={`w-full h-full bg-gradient-to-br ${related.gradient}`}></div>
                             )}
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">{related.headline}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{related.source} • {related.readTime}</p>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};