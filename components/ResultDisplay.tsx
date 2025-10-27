import React, { useState } from 'react';
import { AnalysisResult, Classification } from '../types';
import { translations } from '../utils/translations';
import {
  CheckCircleIcon,
  XCircleIcon,
  QuestionMarkCircleIcon,
  ShareIcon,
  LinkIcon,
  ExternalLinkIcon,
} from './Icons';

interface ResultDisplayProps {
  result: AnalysisResult;
  t: typeof translations.en;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, t }) => {
  const resultConfig = {
    [Classification.REAL]: {
      label: t.resultReal,
      icon: <CheckCircleIcon className="w-8 h-8" />,
      bgColor: 'dark:bg-gradient-to-br dark:from-green-800/60 dark:to-gray-900 bg-gradient-to-br from-green-100 to-white',
      textColor: 'text-green-600 dark:text-green-400',
      borderColor: 'border-green-400 dark:border-green-500',
    },
    [Classification.FAKE]: {
      label: t.resultFake,
      icon: <XCircleIcon className="w-8 h-8" />,
      bgColor: 'dark:bg-gradient-to-br dark:from-red-900/70 dark:to-gray-900 bg-gradient-to-br from-red-100 to-white',
      textColor: 'text-red-600 dark:text-red-400',
      borderColor: 'border-red-400 dark:border-red-500/50',
    },
    [Classification.UNCERTAIN]: {
      label: t.resultUncertain,
      icon: <QuestionMarkCircleIcon className="w-8 h-8" />,
      bgColor: 'dark:bg-gradient-to-br dark:from-yellow-900/70 dark:to-gray-900 bg-gradient-to-br from-yellow-100 to-white',
      textColor: 'text-yellow-600 dark:text-yellow-400',
      borderColor: 'border-yellow-500 dark:border-yellow-500/50',
    },
  };

  const config = resultConfig[result.classification];
  const [shareStatus, setShareStatus] = useState<'idle' | 'shared' | 'copied'>('idle');

  const handleShare = async () => {
    const classificationLabel = resultConfig[result.classification].label;
    const shareText = `TruthCheck AI classified this as "${classificationLabel}": ${result.reasoning}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TruthCheck AI Analysis',
          text: shareText,
        });
        setShareStatus('shared');
      } catch (error) {
        console.error('Share API error:', error);
        await navigator.clipboard.writeText(shareText);
        setShareStatus('copied');
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareStatus('copied');
      } catch (err) {
        console.error('Failed to copy text:', err);
      }
    }

    setTimeout(() => setShareStatus('idle'), 2500);
  };
  
  const getShareButtonText = () => {
    switch(shareStatus) {
      case 'copied': return 'Copied to Clipboard!';
      case 'shared': return 'Shared!';
      default: return 'Share Result';
    }
  };


  return (
    <>
      <style>
        {`
          @keyframes slide-fade-in {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-slide-fade-in {
            animation: slide-fade-in 0.4s ease-out forwards;
          }
          .animation-delay-150 { animation-delay: 150ms; }
          .animation-delay-300 { animation-delay: 300ms; }
          .animation-delay-450 { animation-delay: 450ms; }

          @keyframes pulse-icon {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.15);
            }
          }
          .animate-pulse-icon {
            animation: pulse-icon 2.5s ease-in-out infinite;
          }
        `}
      </style>
      <div className={`mt-6 p-4 md:p-6 border rounded-lg shadow-lg transition-all duration-300 ease-in-out ${config.bgColor} ${config.borderColor}`}>
        <div className="flex items-center gap-4">
          <span className={`${config.textColor} ${result.classification === Classification.REAL ? 'animate-pulse-icon' : ''}`}>
            {config.icon}
          </span>
          <h2 className={`text-2xl font-bold ${config.textColor}`}>{config.label}</h2>
        </div>
        <div className="mt-4 pl-12 space-y-4">
          <div className="opacity-0 animate-slide-fade-in">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-lg">{t.reasoning}</h3>
            <p className="text-gray-700 dark:text-gray-300 mt-1">{result.reasoning}</p>
          </div>
          
          {result.topic && (
            <div className="opacity-0 animate-slide-fade-in animation-delay-150">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-lg">{t.topic}</h3>
              <p className="text-gray-700 dark:text-gray-300 mt-1">{result.topic}</p>
            </div>
          )}

          {result.keywords && result.keywords.length > 0 && (
            <div className="opacity-0 animate-slide-fade-in animation-delay-300">
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-lg">{t.keywords}</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                {result.keywords.map((keyword, index) => (
                  <span key={index} className="px-3 py-1 bg-gray-200 dark:bg-gray-700/80 text-cyan-800 dark:text-cyan-300 text-sm rounded-full">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {result.sources && result.sources.length > 0 && (
          <div className="mt-6 border-t border-gray-300 dark:border-gray-700/50 pt-4 opacity-0 animate-slide-fade-in animation-delay-450">
             <h3 className="flex items-center gap-2 font-semibold text-gray-800 dark:text-gray-200 text-lg mb-3 pl-1">
               <LinkIcon className="w-5 h-5" />
               {t.sources}
             </h3>
             <ul className="list-none space-y-2 pl-4">
               {result.sources.map((source, index) => (
                 <li key={index} className="flex items-start">
                   <span className="text-cyan-500 dark:text-cyan-400 mr-3 mt-1">&#8227;</span>
                   <a 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 hover:underline transition-colors duration-200"
                      title={`Opens new tab: ${source.uri}`}
                   >
                     <span>{source.title}</span>
                     <ExternalLinkIcon className="w-4 h-4 flex-shrink-0" />
                   </a>
                 </li>
               ))}
             </ul>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleShare}
            disabled={shareStatus !== 'idle'}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200/80 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300/80 dark:hover:bg-gray-600/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-200 disabled:opacity-70 disabled:cursor-wait"
            aria-label="Share analysis result"
          >
            <ShareIcon className="w-5 h-5" />
            <span>{getShareButtonText()}</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default ResultDisplay;