import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Plus, Search, Trash2 } from 'lucide-react';
import { APlusProject, CatalogAsin } from '../types/aplus';
import { parseAsinInput } from '../utils/aplusLogic';

interface ApplyAsinsStepProps {
  project: APlusProject;
  allProjects: APlusProject[];
  catalog: CatalogAsin[];
  onChangeAsins: (asins: string[]) => void;
}

export const ApplyAsinsStep: React.FC<ApplyAsinsStepProps> = ({
  project,
  allProjects,
  catalog,
  onChangeAsins,
}) => {
  const [catalogSearch, setCatalogSearch] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState<{
    added: number;
    invalid: string[];
  } | null>(null);

  const catalogByAsin = useMemo(() => {
    const map = new Map<string, CatalogAsin>();
    catalog.forEach((c) => map.set(c.asin, c));
    return map;
  }, [catalog]);

  // Detect ASINs already covered by another project of the same content type
  const overrideConflicts = useMemo(() => {
    const conflicts = new Map<string, string>();
    allProjects.forEach((other) => {
      if (other.id === project.id) return;
      if (other.contentType !== project.contentType) return;
      if (other.status === 'Approved' || other.status === 'In Review') {
        other.appliedAsins.forEach((asin) => {
          if (project.appliedAsins.includes(asin)) {
            conflicts.set(asin, other.contentName);
          }
        });
      }
    });
    return conflicts;
  }, [allProjects, project.id, project.contentType, project.appliedAsins]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (item) =>
        item.asin.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.variation.toLowerCase().includes(q),
    );
  }, [catalog, catalogSearch]);

  const toggleAsin = (asin: string) => {
    if (project.appliedAsins.includes(asin)) {
      onChangeAsins(project.appliedAsins.filter((a) => a !== asin));
    } else {
      onChangeAsins([...project.appliedAsins, asin]);
    }
  };

  const handleBulkAdd = () => {
    const parsed = parseAsinInput(bulkText);
    const merged = Array.from(new Set([...project.appliedAsins, ...parsed.valid]));
    const addedCount = merged.length - project.appliedAsins.length;
    if (parsed.valid.length > 0) {
      onChangeAsins(merged);
    }
    setBulkFeedback({ added: addedCount, invalid: parsed.invalid });
    if (parsed.invalid.length === 0) {
      setBulkText('');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h2 className="text-[20px] font-bold text-[#0F1111]">Apply ASINs</h2>
        <p className="mt-1 text-[13px] text-[#565959]">
          Search your Kestrel Audio catalog or paste 10-character Amazon ASINs to attach this{' '}
          <strong className="font-semibold text-[#0F1111]">{project.contentType}</strong> content.
        </p>
      </div>

      {/* Override Warning Banner (Authentic Amazon Seller Central behavior) */}
      {overrideConflicts.size > 0 && (
        <div className="p-4 bg-[#FFFBEB] border border-[#F59E0B] rounded-[4px] flex items-start gap-3 text-[13px] text-[#78350F]">
          <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              Override notice: {overrideConflicts.size} selected ASIN
              {overrideConflicts.size === 1 ? ' already has' : 's already have'} active{' '}
              {project.contentType} content.
            </p>
            <p className="mt-0.5 text-[12px]">
              Submitting and approving this project will replace the existing {project.contentType}{' '}
              content on{' '}
              <span className="font-mono font-semibold">
                {Array.from(overrideConflicts.keys()).join(', ')}
              </span>
              .
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Brand Catalog Search & Bulk ASIN Entry */}
        <div className="lg:col-span-7 space-y-5">
          {/* Brand Catalog Picker */}
          <section className="bg-white border border-[#D5D9D9] rounded-[4px] overflow-hidden">
            <div className="px-4 py-3 bg-[#F0F2F2] border-b border-[#D5D9D9] flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[#0F1111]">
                Search brand catalog ({catalog.length} ASINs)
              </h3>
              <button
                type="button"
                onClick={() => {
                  const all = Array.from(
                    new Set([...project.appliedAsins, ...filteredCatalog.map((c) => c.asin)]),
                  );
                  onChangeAsins(all);
                }}
                className="text-[12px] font-semibold text-[#007185] hover:underline"
              >
                Apply all shown
              </button>
            </div>

            <div className="p-3.5 border-b border-[#E7E9EC]">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#565959] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search by ASIN, SKU, product title, or color variation..."
                  aria-label="Search brand catalog ASINs"
                  className="w-full pl-9 pr-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E7E9EC] max-h-[380px] overflow-y-auto">
              {filteredCatalog.map((item) => {
                const isApplied = project.appliedAsins.includes(item.asin);
                return (
                  <div
                    key={item.asin}
                    className={`p-3.5 flex items-center gap-3.5 transition-colors ${
                      isApplied ? 'bg-[#EFF8F9]' : 'hover:bg-[#F7FAFA]'
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-[3px] object-cover border border-[#D5D9D9] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F1111] truncate">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#565959] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono font-semibold text-[#0F1111]">{item.asin}</span>
                        <span aria-hidden="true">·</span>
                        <span>SKU: {item.sku}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.variation}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.price}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAsin(item.asin)}
                      className={`px-3 py-1.5 text-[12px] font-semibold rounded-[3px] border whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors ${
                        isApplied
                          ? 'bg-[#008296] text-white border-[#008296] hover:bg-[#006B7D]'
                          : 'bg-white text-[#0F1111] border-[#888C8C] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Applied
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Apply
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bulk ASIN Input */}
          <section className="bg-white border border-[#D5D9D9] rounded-[4px] p-4 space-y-3">
            <div>
              <label
                htmlFor="bulk-asin-textarea"
                className="block text-[14px] font-bold text-[#0F1111]"
              >
                Bulk add ASINs
              </label>
              <p className="text-[12px] text-[#565959]">
                Paste up to 1,000 ASINs separated by spaces, commas, or new lines (10-character
                alphanumeric Amazon ASIN format).
              </p>
            </div>

            <textarea
              id="bulk-asin-textarea"
              rows={3}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="e.g. B0D7K9X1M2, B0D8M4Q7L1"
              className="w-full px-3 py-2 text-[13px] font-mono border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={!bulkText.trim()}
                onClick={handleBulkAdd}
                className="px-4 py-1.5 bg-[#008296] hover:bg-[#006B7D] disabled:opacity-45 text-white text-[13px] font-semibold rounded-[3px]"
              >
                Apply ASINs
              </button>

              {bulkFeedback && (
                <div className="text-[12px]">
                  {bulkFeedback.added > 0 && (
                    <span className="text-[#067D62] font-semibold mr-3">
                      Added {bulkFeedback.added} ASIN{bulkFeedback.added === 1 ? '' : 's'}.
                    </span>
                  )}
                  {bulkFeedback.invalid.length > 0 && (
                    <span className="text-[#BA0933] font-medium">
                      Invalid ASIN format skipped: {bulkFeedback.invalid.join(', ')}
                    </span>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right: Applied ASINs Summary Table */}
        <section className="lg:col-span-5 bg-white border border-[#D5D9D9] rounded-[4px] overflow-hidden">
          <div className="px-4 py-3 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[#0F1111] tabular-nums">
              Applied ASINs ({project.appliedAsins.length})
            </h3>
            {project.appliedAsins.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeAsins([])}
                className="text-[12px] font-medium text-[#BA0933] hover:underline"
              >
                Remove all
              </button>
            )}
          </div>

          {project.appliedAsins.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#565959]">
              No ASINs applied yet. Select products from your catalog on the left or paste ASINs in
              bulk.
            </div>
          ) : (
            <div className="divide-y divide-[#E7E9EC] max-h-[520px] overflow-y-auto">
              {project.appliedAsins.map((asin) => {
                const info = catalogByAsin.get(asin);
                const conflictName = overrideConflicts.get(asin);
                return (
                  <div key={asin} className="px-4 py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px] font-semibold text-[#0F1111]">
                          {asin}
                        </span>
                        <span className="text-[11px] text-[#007185] font-medium">
                          {project.status === 'Approved' ? 'Published' : 'Pending submission'}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#565959] truncate">
                        {info ? info.title : 'Custom Brand Registered ASIN'}
                      </div>
                      {conflictName && (
                        <div className="mt-1 text-[11px] text-[#C45500]">
                          Will replace: {conflictName}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAsin(asin)}
                      aria-label={`Remove ASIN ${asin}`}
                      className="p-1.5 text-[#565959] hover:text-[#BA0933] hover:bg-[#FEF2F2] rounded-[3px] shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
