import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = [];
  // Logic to show a smart range of page numbers
  for (let i = 1; i <= totalPages; i++) {
     if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
         pages.push(i);
     } else if (pages[pages.length-1] !== '...') {
         pages.push('...');
     }
  }

  return (
    <div className="flex justify-center items-center space-x-2 mt-12 mb-8 animate-[fadeIn_0.5s_ease-out]">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm font-medium"
      >
        Previous
      </button>

      <div className="flex space-x-1">
          {pages.map((page, index) => (
             typeof page === 'number' ? (
                <button
                    key={index}
                    onClick={() => onPageChange(page)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-medium transition-all duration-200 ${
                        currentPage === page
                            ? 'bg-blue-600 text-white shadow-md scale-105'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 hover:border-blue-300'
                    }`}
                >
                    {page}
                </button>
             ) : (
                 <span key={index} className="w-10 h-10 flex items-center justify-center text-slate-400 font-bold tracking-widest">...</span>
             )
          ))}
      </div>

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm font-medium"
      >
        Next
      </button>
    </div>
  );
};