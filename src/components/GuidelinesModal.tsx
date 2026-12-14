import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ContentType } from '../types/aplus';
import { MODULE_CATALOG } from '../data/moduleCatalog';

interface GuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuidelinesModal: React.FC<GuidelinesModalProps> = ({ isOpen, onClose }) => {
  const [typeFilter, setTypeFilter] = useState<'All' | ContentType>('All');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredModules =
    typeFilter === 'All'
      ? MODULE_CATALOG
      : MODULE_CATALOG.filter((m) => m.contentType === typeFilter);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidelines-modal-title"
    >
      <div className="bg-white border border-[#D5D9D9] rounded-[4px] w-full max-w-[820px] max-h-[86vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between">
          <h2 id="guidelines-modal-title" className="text-[16px] font-bold text-[#0F1111]">
            Amazon A+ Content Guidelines &amp; Module Specifications
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close A+ Guidelines"
            className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] rounded-[3px]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6 text-[13px] text-[#0F1111]">
          <section className="space-y-2">
            <h3 className="text-[14px] font-bold">Content Moderation Rules</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-[#333333]">
              <li>
                <strong>No warranty or guarantee claims:</strong> Avoid &ldquo;lifetime
                warranty&rdquo;, &ldquo;100% satisfaction guarantee&rdquo;, or refund promises in
                copy or image text.
              </li>
              <li>
                <strong>No unsubstantiated superlatives:</strong> Claims like &ldquo;#1&rdquo;,
                &ldquo;best seller&rdquo;, or &ldquo;top rated&rdquo; are automatically flagged
                during moderation.
              </li>
              <li>
                <strong>No pricing, promotions, or external URLs:</strong> Never include prices,
                &ldquo;free shipping&rdquo;, promo codes, external web links, or phone numbers.
              </li>
              <li>
                <strong>Image Keywords (Alt Text):</strong> Every uploaded image and video poster
                requires accessibility keywords up to 100 characters describing the visual content.
              </li>
              <li>
                <strong>Module limits:</strong> Basic A+ supports up to 5 modules (17 templates, 970
                px wide); Brand Story supports 1 background + up to 19 cards (9 templates); Premium
                A+ supports up to 7 modules (19 templates, 1464 px wide).
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold">
                Official Module Dimension Reference ({filteredModules.length} modules)
              </h3>
              <div className="inline-flex items-center gap-1">
                {(['All', 'Basic', 'Brand Story', 'Premium A+'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-[3px] ${
                      typeFilter === t
                        ? 'bg-[#008296] text-white'
                        : 'bg-[#F0F2F2] text-[#0F1111] hover:bg-[#E3E6E6]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="border border-[#D5D9D9] rounded-[3px] overflow-hidden">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#F0F2F2] border-b border-[#D5D9D9]">
                    <th className="py-2 px-3 font-semibold">Module Name</th>
                    <th className="py-2 px-3 font-semibold">Type</th>
                    <th className="py-2 px-3 font-semibold">Minimum Dimensions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E9EC]">
                  {filteredModules.map((m) => (
                    <tr key={m.type}>
                      <td className="py-2 px-3 font-medium text-[#0F1111]">{m.name}</td>
                      <td className="py-2 px-3 text-[#565959]">{m.contentType}</td>
                      <td className="py-2 px-3 font-mono text-[#333333]">{m.dimensionsLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="px-5 py-3 bg-[#F0F2F2] border-t border-[#D5D9D9] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#008296] hover:bg-[#006B7D] text-white text-[13px] font-semibold rounded-[3px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
