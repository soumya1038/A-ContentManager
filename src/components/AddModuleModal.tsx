import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ContentType, ModuleDefinition, ModuleType } from '../types/aplus';
import { getModulesForContentType } from '../data/moduleCatalog';
import { ModuleWireframe } from './ModuleWireframe';

interface AddModuleModalProps {
  isOpen: boolean;
  contentType: ContentType;
  existingTypes: ModuleType[];
  onAddModule: (type: ModuleType) => void;
  onClose: () => void;
}

export const AddModuleModal: React.FC<AddModuleModalProps> = ({
  isOpen,
  contentType,
  existingTypes,
  onAddModule,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setCategory('All');
    }
  }, [isOpen, contentType]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const allModules = useMemo(() => {
    return getModulesForContentType(contentType).filter((m) => {
      if (m.singleton && existingTypes.includes(m.type)) return false;
      return true;
    });
  }, [contentType, existingTypes]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allModules.forEach((m) => set.add(m.category));
    return ['All', ...Array.from(set)];
  }, [allModules]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allModules.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.dimensionsLabel.toLowerCase().includes(q)
      );
    });
  }, [allModules, category, query]);

  if (!isOpen) return null;

  const handleChoose = (def: ModuleDefinition) => {
    onAddModule(def.type);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-module-title"
    >
      <div className="bg-white border border-[#D5D9D9] rounded-[4px] w-full max-w-[1080px] max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between gap-4">
          <div>
            <h2 id="add-module-title" className="text-[16px] font-bold text-[#0F1111]">
              Add {contentType} Module
            </h2>
            <p className="text-[12px] text-[#565959] mt-0.5">
              Select a layout template to insert into your A+ Content canvas ({allModules.length}{' '}
              templates available)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Module modal"
            className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] rounded-[3px]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-5 py-3 bg-white border-b border-[#E7E9EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-[12px] font-medium rounded-[3px] transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#008296] text-white'
                    : 'bg-[#F0F2F2] text-[#0F1111] hover:bg-[#E3E6E6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-[260px]">
            <Search
              className="w-4 h-4 text-[#565959] absolute left-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search modules..."
              aria-label="Search modules"
              className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
            />
          </div>
        </div>

        {/* Module Wireframe Grid */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#F7F8FA]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((def) => (
              <button
                key={def.type}
                type="button"
                onClick={() => handleChoose(def)}
                className="group text-left bg-white border border-[#D5D9D9] hover:border-[#008296] hover:ring-1 hover:ring-[#008296] rounded-[4px] p-3.5 flex flex-col transition-all"
              >
                <ModuleWireframe type={def.type} className="mb-3" />
                <div className="text-[13px] font-bold text-[#0F1111] group-hover:text-[#007185]">
                  {def.name}
                </div>
                <div className="mt-1 text-[11px] font-mono text-[#565959]">
                  {def.dimensionsLabel}
                </div>
                <p className="mt-1.5 text-[12px] text-[#565959] leading-snug line-clamp-2">
                  {def.description}
                </p>
              </button>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="py-12 text-center text-[13px] text-[#565959]">
              No modules found matching &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
