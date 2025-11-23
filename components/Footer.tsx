import React from 'react';
import { AUTHOR_LINKS, APP_NAME } from '../constants';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-12 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center mb-4">
               <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2">
                <span className="text-white font-bold text-xl">N</span>
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-white">{APP_NAME}</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Empowering information with artificial intelligence. 
              Real-time sourcing, intelligent summarization, and zero paywalls.
            </p>
          </div>

          {/* Spacer */}
          <div className="hidden md:block"></div>

          {/* Author Links */}
          <div className="col-span-1 md:text-right">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Connect with Developer
            </h3>
            <ul className="space-y-3">
              {AUTHOR_LINKS.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors flex items-center md:justify-end"
                  >
                    {link.label}
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6 text-xs text-slate-400">
               © {new Date().getFullYear()} {APP_NAME}. Built by Bhanu Saini.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};