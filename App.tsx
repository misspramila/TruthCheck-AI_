
import React, { useState, useCallback, useEffect } from 'react';
import { analyzeNewsText } from './services/geminiService';
import { AnalysisResult } from './types';
import { Language, translations } from './utils/translations';

import Header from './components/Header';
import ThemeToggle from './components/ThemeToggle';
import ExamplePrompts from './components/ExamplePrompts';
import LoadingSpinner from './components/LoadingSpinner';
import ResultDisplay from './components/ResultDisplay';
import { ExclamationTriangleIcon } from './components/Icons';

const URLWarning: React.FC<{ url: string; t: typeof translations.en }> = ({
  url,
  t,
}) => (
  <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded-md animate-fade-in my-4">
    <h3 className="font-bold">{t.urlMessageTitle}</h3>
    <p className="text-sm">{t.urlMessageBody}</p>
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-block bg-yellow-200 text-yellow-800 px-3 py-1 rounded text-sm font-semibold"
    >
      {t.urlMessageButton}
    </a>
  </div>
);

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  });
  const [language, setLanguage] = useState<Language>('en');
  const [text, setText] = useState<string>('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [urlWarning, setUrlWarning] = useState<string | null>(null);
  const t = translations[language];

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setText(value);
    try {
      const url = new URL(value.trim());
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        setUrlWarning(url.href);
      } else {
        setUrlWarning(null);
      }
    } catch (_) {
      setUrlWarning(null);
    }
  };

  const handleAnalysis = useCallback(async () => {
    if (!text.trim() || urlWarning) {
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await analyzeNewsText(text, language);
      setResult(response);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [text, language, urlWarning]);

  const handleExampleClick = (exampleText: string) => {
    setText(exampleText);
    setUrlWarning(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      <main className="w-full max-w-3xl mx-auto p-4 md:p-6">
        <Header t={t} />

        <div className="my-4 flex justify-center">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-1.5 focus:ring-2 focus:ring-cyan-500"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="mr">मराठी (Marathi)</option>
          </select>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6">
          <textarea
            value={text}
            onChange={handleTextChange}
            placeholder={t.textareaPlaceholder}
            className="w-full h-40 p-4 text-base bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition resize-y"
            disabled={isLoading}
          />
          {urlWarning && <URLWarning url={urlWarning} t={t} />}
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAnalysis}
              disabled={isLoading || !text.trim() || !!urlWarning}
              className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:from-gray-400 disabled:to-gray-500 dark:disabled:from-gray-600 dark:disabled:to-gray-700 disabled:cursor-not-allowed transition"
            >
              {isLoading ? t.analyzingButton : t.checkButton}
            </button>
          </div>
        </div>

        {!result && !isLoading && !error && (
          <ExamplePrompts onExampleClick={handleExampleClick} t={t} />
        )}

        <div className="mt-6">
          {isLoading && <LoadingSpinner t={t} />}
          {error && (
            <div
              className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 rounded-md animate-fade-in"
              role="alert"
            >
              <div className="flex">
                <div className="flex-shrink-0">
                  <ExclamationTriangleIcon
                    className="h-5 w-5 text-red-400"
                    aria-hidden="true"
                  />
                </div>
                <div className="ml-3">
                  <p className="font-bold text-red-800 dark:text-red-300">
                    {t.errorTitle}
                  </p>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}
          {result && <ResultDisplay result={result} t={t} />}
        </div>

        <footer className="text-center mt-12 text-sm text-gray-500 dark:text-gray-400">
          <p>{t.footerText}</p>
        </footer>
      </main>
    </div>
  );
}
