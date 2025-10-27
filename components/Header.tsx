import React from 'react';
import { translations } from '../utils/translations';
import { ShieldIcon } from './Icons';

interface HeaderProps {
  t: typeof translations.en;
}

const Header: React.FC<HeaderProps> = ({ t }) => {
  return (
    <header className="text-center p-4 md:p-6">
      <div className="flex items-center justify-center gap-4 mb-2">
        <ShieldIcon className="w-12 h-12 md:w-16 md:h-16 text-cyan-400" />
      </div>
      <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
        TruthCheck AI
      </h1>
      <p className="text-md md:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
        {t.headerDescription}
      </p>
    </header>
  );
};

export default Header;