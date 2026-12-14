import React from 'react';
import { ChevronRight } from 'lucide-react';

interface SellerCentralHeaderProps {
  activeScreen: 'dashboard' | 'select-type' | 'editor';
  activeProjectName?: string;
  onNavigateDashboard: () => void;
  onStartCreate: () => void;
  onOpenAssetLibrary: () => void;
  onOpenGuidelines: () => void;
}

export const SellerCentralHeader: React.FC<SellerCentralHeaderProps> = ({
  activeScreen,
  activeProjectName,
  onNavigateDashboard,
  onStartCreate,
  onOpenAssetLibrary,
  onOpenGuidelines,
}) => {
  return (
    <div className="w-full sticky top-0 z-30">
      {/* Authentic Amazon Seller Central Navy Bar — clean 3-zone contract */}
      <header className="bg-[#232F3E] text-white border-b border-[#131921]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (single line, clean Seller Central styling) */}
          <button
            type="button"
            onClick={onNavigateDashboard}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900] rounded-sm"
            aria-label="Seller Central A+ Content Manager Home"
          >
            <span className="text-[17px] font-bold tracking-tight text-white">
              seller<span className="font-normal text-[#D5DBDB]"> central</span>
            </span>
          </button>

          {/* Zone 2: Focused A+ Content navigation links */}
          <nav
            aria-label="A+ Content workspace navigation"
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#D5DBDB]"
          >
            <button
              type="button"
              onClick={onNavigateDashboard}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeScreen === 'dashboard'
                  ? 'text-white border-[#FF9900]'
                  : 'border-transparent hover:text-white'
              }`}
            >
              A+ Content Manager
            </button>
            <button
              type="button"
              onClick={onStartCreate}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeScreen === 'select-type'
                  ? 'text-white border-[#FF9900]'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Create Content
            </button>
            <button
              type="button"
              onClick={onOpenAssetLibrary}
              className="py-1 border-b-2 border-transparent hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Asset Library
            </button>
            <button
              type="button"
              onClick={onOpenGuidelines}
              className="py-1 border-b-2 border-transparent hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              A+ Guidelines
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onStartCreate}
              className="px-3.5 py-1.5 bg-[#008296] hover:bg-[#006B7D] text-white text-[13px] font-semibold rounded-[3px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900]"
            >
              Start creating A+ content
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Contextual Breadcrumb Bar */}
      <div className="bg-white border-b border-[#D5D9D9]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-[12px] text-[#565959]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="whitespace-nowrap shrink-0">Advertising</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#888C8C] shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={onNavigateDashboard}
              className={`whitespace-nowrap shrink-0 hover:underline ${
                activeScreen === 'dashboard' ? 'font-semibold text-[#0F1111]' : 'text-[#007185]'
              }`}
            >
              A+ Content Manager
            </button>
            {activeScreen === 'select-type' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#888C8C] shrink-0" aria-hidden="true" />
                <span className="font-semibold text-[#0F1111] whitespace-nowrap shrink-0">
                  Select content type
                </span>
              </>
            )}
            {activeScreen === 'editor' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#888C8C] shrink-0" aria-hidden="true" />
                <span className="font-semibold text-[#0F1111] truncate">
                  {activeProjectName?.trim() || 'Untitled A+ Content'}
                </span>
              </>
            )}
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[12px] text-[#565959] whitespace-nowrap shrink-0">
            <span>Kestrel Audio</span>
            <span aria-hidden="true">·</span>
            <span>United States (Amazon.com)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
