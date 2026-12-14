import React from 'react';
import { ArrowLeft, Check, Layers, LayoutTemplate, Sparkles } from 'lucide-react';
import { ContentType } from '../types/aplus';

interface ContentTypeSelectorProps {
  onSelectType: (type: ContentType) => void;
  onCancel: () => void;
}

export const ContentTypeSelector: React.FC<ContentTypeSelectorProps> = ({
  onSelectType,
  onCancel,
}) => {
  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#007185] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to A+ Content Manager
        </button>

        <h1 className="mt-3 text-[24px] font-bold tracking-tight text-[#0F1111]">
          Choose the type of A+ Content you want to create
        </h1>
        <p className="mt-1 text-[13px] text-[#565959] max-w-2xl">
          Combine a Brand Story carousel with Basic or Premium A+ Product Description modules on
          the same ASIN for maximum detail page conversion.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* Card 1: Basic A+ Content */}
        <article className="bg-white border border-[#D5D9D9] rounded-[4px] flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-[#E7E9EC] bg-[#FAFBFC]">
              <div className="flex items-center justify-between text-[12px] text-[#565959] mb-2">
                <span>Product Description Section</span>
                <span className="font-mono">970 px wide</span>
              </div>
              <div className="flex items-center gap-2.5">
                <LayoutTemplate className="w-5 h-5 text-[#008296] shrink-0" aria-hidden="true" />
                <h2 className="text-[17px] font-bold text-[#0F1111]">Basic A+ Content</h2>
              </div>
              <p className="mt-2 text-[13px] text-[#565959] leading-relaxed">
                Add up to 5 structured modules from all 17 Standard templates to answer customer
                questions and compare products in your catalog.
              </p>
            </div>

            <div className="p-5 space-y-2.5 text-[13px] text-[#0F1111]">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>All 17 Standard A+ modules (Hero, Grids, Overlays, Specs, Charts)</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Up to 5 modules per product detail page</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Comparison charts linking directly to up to 6 ASINs</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Responsive Desktop (970px) and Mobile layout preview</span>
              </div>
            </div>
          </div>

          <div className="p-5 pt-0">
            <button
              type="button"
              onClick={() => onSelectType('Basic')}
              className="w-full py-2.5 px-4 bg-[#008296] hover:bg-[#006B7D] text-white text-[13px] font-semibold rounded-[3px] transition-colors"
            >
              Create Basic
            </button>
          </div>
        </article>

        {/* Card 2: Brand Story */}
        <article className="bg-white border border-[#D5D9D9] rounded-[4px] flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-[#E7E9EC] bg-[#FAFBFC]">
              <div className="flex items-center justify-between text-[12px] text-[#565959] mb-2">
                <span>From the Brand Section</span>
                <span className="font-mono">1464 × 600 px</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-[#008296] shrink-0" aria-hidden="true" />
                <h2 className="text-[17px] font-bold text-[#0F1111]">Brand Story</h2>
              </div>
              <p className="mt-2 text-[13px] text-[#565959] leading-relaxed">
                Appear in the dedicated &ldquo;From the brand&rdquo; carousel above Product
                Description to cross-merchandise your catalog and Brand Store.
              </p>
            </div>

            <div className="p-5 space-y-2.5 text-[13px] text-[#0F1111]">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>9 Brand Story templates (Background + 8 rich carousel card types)</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Horizontal scrollable carousel supporting up to 19 cards</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>ASIN Showcase, Single ASIN Spotlight, Storefront Tiles, Heritage Timeline &amp; Q&amp;A</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Displays alongside Basic or Premium A+ on the same ASIN</span>
              </div>
            </div>
          </div>

          <div className="p-5 pt-0">
            <button
              type="button"
              onClick={() => onSelectType('Brand Story')}
              className="w-full py-2.5 px-4 bg-[#008296] hover:bg-[#006B7D] text-white text-[13px] font-semibold rounded-[3px] transition-colors"
            >
              Create a Brand Story
            </button>
          </div>
        </article>

        {/* Card 3: Premium A+ Content */}
        <article className="bg-white border border-[#D5D9D9] rounded-[4px] flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-[#E7E9EC] bg-[#FAFBFC]">
              <div className="flex items-center justify-between text-[12px] text-[#565959] mb-2">
                <span>Eligible Brand Registry</span>
                <span className="font-mono">1464 px wide</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-[#008296] shrink-0" aria-hidden="true" />
                <h2 className="text-[17px] font-bold text-[#0F1111]">Premium A+ Content</h2>
              </div>
              <p className="mt-2 text-[13px] text-[#565959] leading-relaxed">
                Unlock all 19 full-width 1464px interactive modules including HD product videos,
                clickable hotspots, regimen carousels, and enhanced comparison tables.
              </p>
            </div>

            <div className="p-5 space-y-2.5 text-[13px] text-[#0F1111]">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>All 19 Premium A+ modules (up to 7 stacked per ASIN)</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Full Video, Video with Text, &amp; Video-Image Carousels</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Hotspot Modules 1 &amp; 2, Regimen &amp; Navigation Carousels</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Comparison Tables 1 &amp; 2 with Add-to-Cart &amp; Variation cards</span>
              </div>
            </div>
          </div>

          <div className="p-5 pt-0">
            <button
              type="button"
              onClick={() => onSelectType('Premium A+')}
              className="w-full py-2.5 px-4 bg-[#008296] hover:bg-[#006B7D] text-white text-[13px] font-semibold rounded-[3px] transition-colors"
            >
              Create Premium A+
            </button>
          </div>
        </article>
      </div>
    </main>
  );
};
