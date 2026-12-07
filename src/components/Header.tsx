import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { DiningMode } from '../types';

interface HeaderProps {
  activeMode: DiningMode;
  isViewingRestaurant: boolean;
  cartCount: number;
  onGoHome: () => void;
  onSelectNavSection: (section: 'delivery' | 'dining' | 'collections' | 'localities') => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeMode,
  isViewingRestaurant,
  cartCount,
  onGoHome,
  onSelectNavSection,
  onOpenCart,
}) => {
  return (
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E4E9E5]">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md whitespace-nowrap shrink-0"
          aria-label="Healthy Eating Home"
        >
          <BrandLogo variant="header" />
        </button>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3D4540]"
        >
          <button
            type="button"
            onClick={() => onSelectNavSection('delivery')}
            className={`cursor-pointer py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              !isViewingRestaurant && activeMode === 'delivery'
                ? 'border-[#15803D] text-[#15803D]'
                : 'border-transparent hover:text-[#15803D] hover:border-[#BBF7D0]'
            }`}
          >
            Order Online
          </button>
          <button
            type="button"
            onClick={() => onSelectNavSection('dining')}
            className={`cursor-pointer py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              !isViewingRestaurant && activeMode === 'dining'
                ? 'border-[#15803D] text-[#15803D]'
                : 'border-transparent hover:text-[#15803D] hover:border-[#BBF7D0]'
            }`}
          >
            Dining Out
          </button>
          <button
            type="button"
            onClick={() => onSelectNavSection('collections')}
            className="cursor-pointer py-1 border-b-2 border-transparent hover:text-[#15803D] hover:border-[#BBF7D0] transition-colors whitespace-nowrap shrink-0"
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => onSelectNavSection('localities')}
            className="cursor-pointer py-1 border-b-2 border-transparent hover:text-[#15803D] hover:border-[#BBF7D0] transition-colors whitespace-nowrap shrink-0"
          >
            Localities
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Bag (${cartCount})` : 'Bag'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
