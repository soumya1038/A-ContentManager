import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  GripVertical,
  LayoutGrid,
  Plus,
  Save,
} from 'lucide-react';
import {
  APlusModule,
  APlusProject,
  AssetItem,
  CatalogAsin,
  ImageSlotValue,
  MarketplaceLanguage,
  ModuleType,
} from '../types/aplus';
import { getModuleDefinition, MAX_MODULES_BY_TYPE } from '../data/moduleCatalog';
import {
  createDefaultModule,
  formatSellerDate,
  generateId,
  reorderModules,
  validateProjectForSubmission,
} from '../utils/aplusLogic';
import { AddModuleModal } from './AddModuleModal';
import { ModuleEditorCard } from './ModuleEditorCard';
import { ApplyAsinsStep } from './ApplyAsinsStep';
import { ReviewSubmitStep } from './ReviewSubmitStep';
import { AssetLibraryModal } from './AssetLibraryModal';

interface ContentStudioEditorProps {
  project: APlusProject;
  allProjects: APlusProject[];
  assets: AssetItem[];
  catalog: CatalogAsin[];
  initialStep?: 1 | 2 | 3;
  onSaveProject: (updated: APlusProject, message?: string) => void;
  onAddAsset: (asset: AssetItem) => void;
  onOpenPreview: (project: APlusProject) => void;
  onBackToManager: () => void;
}

const LANGUAGES: MarketplaceLanguage[] = [
  'English (United States)',
  'Spanish (United States)',
  'English (United Kingdom)',
  'German (Germany)',
  'French (France)',
  'Japanese (Japan)',
];

export const ContentStudioEditor: React.FC<ContentStudioEditorProps> = ({
  project,
  allProjects,
  assets,
  catalog,
  initialStep = 1,
  onSaveProject,
  onAddAsset,
  onOpenPreview,
  onBackToManager,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [draft, setDraft] = useState<APlusProject>(project);
  const [addModuleOpen, setAddModuleOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [outlineDropIdx, setOutlineDropIdx] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ index: number; pos: 'top' | 'bottom' } | null>(
    null,
  );
  const [imagePickerState, setImagePickerState] = useState<{
    open: boolean;
    dimensions: string;
    initialAltText: string;
    initialAssetId?: string;
    onSelect: (slot: ImageSlotValue) => void;
  } | null>(null);

  const maxModules = MAX_MODULES_BY_TYPE[draft.contentType];
  const canAddMore = draft.modules.length < maxModules;

  const validationIssues = useMemo(() => validateProjectForSubmission(draft), [draft]);
  const issueByModuleId = useMemo(() => {
    const map = new Map<string, number>();
    validationIssues.forEach((i) => {
      if (i.moduleId) {
        map.set(i.moduleId, (map.get(i.moduleId) ?? 0) + 1);
      }
    });
    return map;
  }, [validationIssues]);

  const draftRef = React.useRef<APlusProject>(draft);
  draftRef.current = draft;

  const updateDraft = (updater: (prev: APlusProject) => APlusProject) => {
    const next: APlusProject = {
      ...updater(draftRef.current),
      lastModified: new Date().toISOString(),
    };
    draftRef.current = next;
    setDraft(next);
    onSaveProject(next);
  };

  const handleSaveAsDraft = () => {
    const saved: APlusProject = {
      ...draft,
      status: draft.status === 'In Review' || draft.status === 'Approved' ? draft.status : 'Draft',
      lastModified: new Date().toISOString(),
    };
    setDraft(saved);
    onSaveProject(saved, 'Draft saved to A+ Content Manager');
  };

  const handleAddModule = (type: ModuleType) => {
    if (!canAddMore) return;
    const mod = createDefaultModule(type);
    updateDraft((prev) => ({
      ...prev,
      modules: [...prev.modules, mod],
    }));
  };

  const handleUpdateModule = (updatedMod: APlusModule) => {
    updateDraft((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.id === updatedMod.id ? updatedMod : m)),
    }));
  };

  const handleDuplicateModule = (idx: number) => {
    if (!canAddMore) return;
    const source = draft.modules[idx];
    const cloned: APlusModule = {
      ...JSON.parse(JSON.stringify(source)),
      id: generateId('mod'),
    };
    updateDraft((prev) => {
      const copy = [...prev.modules];
      copy.splice(idx + 1, 0, cloned);
      return { ...prev, modules: copy };
    });
  };

  const handleDeleteModule = (idx: number) => {
    updateDraft((prev) => ({
      ...prev,
      modules: prev.modules.filter((_, i) => i !== idx),
    }));
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (draft.contentType === 'Brand Story' && (fromIndex === 0 || toIndex === 0)) {
      return; // Brand Story Background remains anchored first
    }
    updateDraft((prev) => ({
      ...prev,
      modules: reorderModules(prev.modules, fromIndex, toIndex),
    }));
  };

  const handleSubmitForApproval = () => {
    const now = new Date().toISOString();
    const submitted: APlusProject = {
      ...draft,
      status: 'In Review',
      submittedAt: now,
      lastModified: now,
      moderationNote: undefined,
    };
    setDraft(submitted);
    onSaveProject(submitted, 'A+ Content submitted for Amazon approval');
  };

  const handleSimulateModeration = (decision: 'Approved' | 'Not Approved', reason: string) => {
    const now = new Date().toISOString();
    const reviewed: APlusProject = {
      ...draft,
      status: decision,
      lastModified: now,
      moderationNote: {
        reviewedAt: now,
        decision,
        policyCode: decision === 'Not Approved' ? 'APLUS-MOD-12' : undefined,
        reason,
      },
    };
    setDraft(reviewed);
    onSaveProject(
      reviewed,
      decision === 'Approved'
        ? 'Moderation complete: Content is now Approved'
        : 'Moderation complete: Content marked Not Approved',
    );
  };

  const scrollToModule = (id: string) => {
    const el = document.getElementById(`module-card-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleGoToStep = (target: 1 | 2, moduleId?: string) => {
    if (target === 1 && moduleId) {
      updateDraft((prev) => ({
        ...prev,
        modules: prev.modules.map((m) => (m.id === moduleId ? { ...m, collapsed: false } : m)),
      }));
      setStep(1);
      window.setTimeout(() => scrollToModule(moduleId), 80);
      return;
    }
    setStep(target);
  };

  return (
    <div className="min-h-[calc(100vh-92px)] flex flex-col">
      {/* Authentic Amazon A+ Studio Sticky Command & 3-Step Workflow Bar */}
      <div className="bg-white border-b border-[#D5D9D9] md:sticky md:top-[88px] z-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Left: Back & 3-Step Amazon Workflow Stepper */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToManager}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007185] hover:underline whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Manager
            </button>

            <ol
              aria-label="A+ Content publishing workflow"
              className="flex items-center gap-2 text-[12px]"
            >
              {[
                { num: 1 as const, label: '1. Add content' },
                { num: 2 as const, label: '2. Apply ASINs' },
                { num: 3 as const, label: '3. Review & submit' },
              ].map((item, idx) => {
                const isActive = step === item.num;
                const isPast = step > item.num;
                return (
                  <li key={item.num} className="flex items-center gap-2">
                    {idx > 0 && <span className="text-[#AEB5B8]" aria-hidden="true">›</span>}
                    <button
                      type="button"
                      onClick={() => setStep(item.num)}
                      className={`px-2.5 py-1 rounded-[3px] font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
                        isActive
                          ? 'bg-[#EFF8F9] text-[#007185] ring-1 ring-[#008296]'
                          : isPast
                            ? 'text-[#067D62] hover:bg-[#F0F2F2]'
                            : 'text-[#565959] hover:text-[#0F1111] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      {isPast && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right: Studio Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden 2xl:inline text-[11px] text-[#565959] tabular-nums mr-1">
              Last saved {formatSellerDate(draft.lastModified)}
            </span>
            <button
              type="button"
              onClick={() => onOpenPreview(draft)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-white border border-[#888C8C] hover:bg-[#F7FAFA] text-[#0F1111] rounded-[3px] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              Preview
            </button>
            <button
              type="button"
              onClick={handleSaveAsDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-white border border-[#888C8C] hover:bg-[#F7FAFA] text-[#0F1111] rounded-[3px] whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              Save as draft
            </button>
            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-1.5 text-[12px] font-semibold bg-[#008296] hover:bg-[#006B7D] text-white rounded-[3px] whitespace-nowrap"
              >
                Next: Apply ASINs
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-1.5 text-[12px] font-semibold bg-[#008296] hover:bg-[#006B7D] text-white rounded-[3px] whitespace-nowrap"
              >
                Next: Review &amp; submit
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                disabled={validationIssues.some((i) => i.severity === 'error')}
                onClick={handleSubmitForApproval}
                className="px-4 py-1.5 text-[12px] font-semibold bg-[#008296] hover:bg-[#006B7D] disabled:opacity-45 text-white rounded-[3px] whitespace-nowrap"
              >
                Submit for approval
              </button>
            )}
          </div>
        </div>
      </div>

      {/* STEP 1: Content Details + Drag-and-Drop Module Builder */}
      {step === 1 && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sticky Outline & Drag-and-Drop Order Panel */}
          <aside className="w-full lg:w-[270px] shrink-0 lg:sticky lg:top-[152px] bg-white border border-[#D5D9D9] rounded-[4px] overflow-hidden">
            <div className="px-4 py-3 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <LayoutGrid className="w-4 h-4 text-[#008296]" aria-hidden="true" />
                <h2 className="text-[13px] font-bold text-[#0F1111]">Module Layout</h2>
              </div>
              <span className="text-[12px] font-mono font-semibold text-[#565959] tabular-nums">
                {draft.modules.length} / {maxModules}
              </span>
            </div>

            <div className="p-3 space-y-1.5">
              {draft.modules.length === 0 ? (
                <p className="text-[12px] text-[#565959] py-3 text-center">
                  No modules added yet. Click &ldquo;Add Module&rdquo; to build your layout.
                </p>
              ) : (
                draft.modules.map((mod, idx) => {
                  const def = getModuleDefinition(mod.type);
                  const issueCount = issueByModuleId.get(mod.id) ?? 0;
                  const isLocked = mod.type === 'brand_story_background';
                  return (
                    <div
                      key={mod.id}
                      draggable={!isLocked}
                      onDragStart={(e) => {
                        if (isLocked) return;
                        setDragIndex(idx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (isLocked || dragIndex === null) return;
                        e.preventDefault();
                        setOutlineDropIdx(idx);
                      }}
                      onDragLeave={() => {
                        setOutlineDropIdx((cur) => (cur === idx ? null : cur));
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragIndex !== null && dragIndex !== idx) {
                          handleReorder(dragIndex, idx);
                        }
                        setDragIndex(null);
                        setOutlineDropIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragIndex(null);
                        setOutlineDropIdx(null);
                      }}
                      className={`group flex items-center gap-2 px-2.5 py-2 rounded-[3px] border text-[12px] transition-colors ${
                        dragIndex === idx
                          ? 'border-[#008296] bg-[#EFF8F9] opacity-60'
                          : outlineDropIdx === idx
                            ? 'border-[#008296] border-t-2 border-t-[#008296] bg-[#EFF8F9]/60'
                            : 'border-[#E7E9EC] bg-[#FAFBFC] hover:border-[#008296] hover:bg-white'
                      }`}
                    >
                      {!isLocked && (
                        <GripVertical
                          className="w-3.5 h-3.5 text-[#888C8C] cursor-grab shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => scrollToModule(mod.id)}
                        className="flex-1 text-left min-w-0"
                      >
                        <div className="font-semibold text-[#0F1111] truncate">
                          {idx + 1}. {def.name.replace(/^Standard /, '')}
                        </div>
                        {mod.data.headline && (
                          <div className="text-[11px] text-[#565959] truncate">
                            {mod.data.headline}
                          </div>
                        )}
                      </button>
                      {issueCount > 0 && (
                        <span
                          title={`${issueCount} validation item(s)`}
                          className="inline-flex shrink-0"
                        >
                          <AlertCircle
                            className="w-3.5 h-3.5 text-[#C45500]"
                            aria-label={`${issueCount} validation items`}
                          />
                        </span>
                      )}
                    </div>
                  );
                })
              )}

              <button
                type="button"
                disabled={!canAddMore}
                onClick={() => setAddModuleOpen(true)}
                className="w-full mt-2 py-2 px-3 inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#007185] bg-white border border-dashed border-[#008296] hover:bg-[#EFF8F9] disabled:opacity-45 rounded-[3px] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Module
              </button>
            </div>
          </aside>

          {/* Main Content Details + Module Stack Canvas */}
          <div className="flex-1 min-w-0 space-y-5">
            {/* Content Details Card (Authentic Seller Central top box) */}
            <section className="bg-white border border-[#D5D9D9] rounded-[4px] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h1 className="text-[16px] font-bold text-[#0F1111]">Content details</h1>
                <span className="text-[12px] text-[#565959]">
                  Content type: <strong className="text-[#0F1111]">{draft.contentType}</strong> ·
                  Status: <strong className="text-[#0F1111]">{draft.status}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-8">
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="aplus-content-name"
                      className="text-[12px] font-semibold text-[#0F1111]"
                    >
                      Content name <span className="text-[#BA0933]">*</span>
                    </label>
                    <span className="text-[11px] font-mono text-[#565959] tabular-nums">
                      {draft.contentName.length}/100
                    </span>
                  </div>
                  <input
                    id="aplus-content-name"
                    type="text"
                    maxLength={100}
                    value={draft.contentName}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, contentName: e.target.value }))
                    }
                    placeholder="Enter internal content name (not visible to shoppers)"
                    className="w-full px-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296] focus:ring-2 focus:ring-[#008296]/20"
                  />
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="aplus-language"
                    className="block text-[12px] font-semibold text-[#0F1111] mb-1"
                  >
                    Language
                  </label>
                  <select
                    id="aplus-language"
                    value={draft.language}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        language: e.target.value as MarketplaceLanguage,
                      }))
                    }
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Module Stack (Drag-and-Drop Canvas) */}
            <div className="space-y-4">
              {draft.modules.map((mod, idx) => (
                <ModuleEditorCard
                  key={mod.id}
                  module={mod}
                  index={idx}
                  total={draft.modules.length}
                  canDuplicate={canAddMore}
                  catalog={catalog}
                  isDragging={dragIndex === idx}
                  dropIndicator={dropTarget?.index === idx ? dropTarget.pos : null}
                  onUpdate={handleUpdateModule}
                  onMoveUp={() => handleReorder(idx, idx - 1)}
                  onMoveDown={() => handleReorder(idx, idx + 1)}
                  onDuplicate={() => handleDuplicateModule(idx)}
                  onDelete={() => handleDeleteModule(idx)}
                  onOpenImagePicker={(dimensions, current, onSelect) =>
                    setImagePickerState({
                      open: true,
                      dimensions,
                      initialAltText: current?.altText ?? '',
                      initialAssetId: current?.assetId,
                      onSelect,
                    })
                  }
                  onDragStart={(e) => {
                    setDragIndex(idx);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={(e) => {
                    if (dragIndex === null || dragIndex === idx) return;
                    if (draft.contentType === 'Brand Story' && idx === 0) return;
                    e.preventDefault();
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pos = e.clientY - rect.top < rect.height / 2 ? 'top' : 'bottom';
                    setDropTarget({ index: idx, pos });
                  }}
                  onDragLeave={() => {
                    setDropTarget((cur) => (cur?.index === idx ? null : cur));
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== idx) {
                      handleReorder(dragIndex, idx);
                    }
                    setDragIndex(null);
                    setDropTarget(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDropTarget(null);
                  }}
                />
              ))}

              {/* Prominent Add Module Canvas Trigger */}
              <div className="bg-white border-2 border-dashed border-[#B7C0C4] rounded-[4px] p-8 text-center">
                {canAddMore ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setAddModuleOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#008296] hover:bg-[#006B7D] text-white text-[13px] font-semibold rounded-[3px] transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      Add Module
                    </button>
                    <p className="mt-2 text-[12px] text-[#565959] tabular-nums">
                      {maxModules - draft.modules.length} module slot
                      {maxModules - draft.modules.length === 1 ? '' : 's'} remaining for{' '}
                      {draft.contentType} content. Drag any module header to reorder.
                    </p>
                  </>
                ) : (
                  <p className="text-[13px] font-medium text-[#565959]">
                    Maximum of {maxModules} modules reached for {draft.contentType} content. Remove
                    a module to add a different layout.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Apply ASINs */}
      {step === 2 && (
        <ApplyAsinsStep
          project={draft}
          allProjects={allProjects}
          catalog={catalog}
          onChangeAsins={(asins) => updateDraft((prev) => ({ ...prev, appliedAsins: asins }))}
        />
      )}

      {/* STEP 3: Review & Submit */}
      {step === 3 && (
        <ReviewSubmitStep
          project={draft}
          onGoToStep={handleGoToStep}
          onSubmitForApproval={handleSubmitForApproval}
          onSimulateModeration={handleSimulateModeration}
        />
      )}

      {/* Add Module Selector Modal */}
      <AddModuleModal
        isOpen={addModuleOpen}
        contentType={draft.contentType}
        existingTypes={draft.modules.map((m) => m.type)}
        onAddModule={handleAddModule}
        onClose={() => setAddModuleOpen(false)}
      />

      {/* Image Picker Modal */}
      {imagePickerState && (
        <AssetLibraryModal
          isOpen={imagePickerState.open}
          assets={assets}
          mode="select"
          requiredDimensions={imagePickerState.dimensions}
          initialAltText={imagePickerState.initialAltText}
          initialAssetId={imagePickerState.initialAssetId}
          onAddAsset={onAddAsset}
          onSelectImage={imagePickerState.onSelect}
          onClose={() => setImagePickerState(null)}
        />
      )}
    </div>
  );
};
