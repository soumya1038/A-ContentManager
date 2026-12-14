import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  GripVertical,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  MapPin,
  Plus,
  Trash2,
  Underline,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { APlusModule, CatalogAsin, ImageSlotValue, VideoSlotValue } from '../types/aplus';
import { getModuleDefinition } from '../data/moduleCatalog';
import { emptyImageSlot, emptyVideoSlot, generateId } from '../utils/aplusLogic';

interface ModuleEditorCardProps {
  module: APlusModule;
  index: number;
  total: number;
  canDuplicate: boolean;
  catalog?: CatalogAsin[];
  isDragging?: boolean;
  dropIndicator?: 'top' | 'bottom' | null;
  onUpdate: (updated: APlusModule) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onOpenImagePicker: (
    dimensions: string,
    current: ImageSlotValue | undefined,
    onSelect: (slot: ImageSlotValue) => void,
  ) => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}

const ImageSlotEditor: React.FC<{
  label: string;
  dimensions: string;
  value?: ImageSlotValue;
  compact?: boolean;
  onChange: (next: ImageSlotValue) => void;
  onOpenPicker: () => void;
}> = ({ label, dimensions, value, compact = false, onChange, onOpenPicker }) => {
  const slot = value ?? emptyImageSlot();
  const missingAlt = Boolean(slot.url && !slot.altText.trim());

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-semibold text-[#0F1111]">{label}</span>
        <span className="text-[11px] font-mono text-[#565959]">{dimensions}</span>
      </div>

      {slot.url ? (
        <div className="border border-[#D5D9D9] rounded-[3px] bg-[#FAFBFC] overflow-hidden">
          <div
            className={`relative bg-[#F4F6F6] flex items-center justify-center overflow-hidden ${
              compact ? 'h-28 p-1' : 'h-52 p-2'
            }`}
          >
            <img
              src={slot.url}
              alt={slot.altText || label}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain"
            />
            <div className="absolute top-2 right-2 flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenPicker}
                className="px-2 py-1 text-[11px] font-semibold bg-white/95 hover:bg-white text-[#0F1111] border border-[#D5D9D9] rounded-[3px] shadow-xs"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange(emptyImageSlot())}
                aria-label={`Remove ${label}`}
                className="p-1 bg-white/95 hover:bg-[#FEF2F2] text-[#565959] hover:text-[#BA0933] border border-[#D5D9D9] rounded-[3px] shadow-xs"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="p-2 bg-white border-t border-[#E7E9EC]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-[#565959]">
                Image keywords (Alt text)
              </span>
              <span
                className={`text-[10px] font-mono tabular-nums ${
                  missingAlt || slot.altText.length > 100
                    ? 'text-[#BA0933] font-semibold'
                    : 'text-[#565959]'
                }`}
              >
                {slot.altText.length}/100
              </span>
            </div>
            <input
              type="text"
              maxLength={100}
              value={slot.altText}
              onChange={(e) => onChange({ ...slot, altText: e.target.value })}
              placeholder="Required: describe image for accessibility"
              aria-label={`${label} image keywords`}
              className={`w-full px-2 py-1 text-[12px] rounded-[3px] border focus:outline-none focus:border-[#008296] ${
                missingAlt ? 'border-[#BA0933] bg-[#FEF2F2]' : 'border-[#D5D9D9] bg-white'
              }`}
            />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenPicker}
          className={`w-full border-2 border-dashed border-[#B7C0C4] hover:border-[#008296] hover:bg-[#EFF8F9] bg-[#FAFBFC] rounded-[3px] flex flex-col items-center justify-center gap-1.5 transition-colors ${
            compact ? 'py-5 px-2' : 'py-9 px-4'
          }`}
        >
          <ImagePlus className="w-6 h-6 text-[#008296]" aria-hidden="true" />
          <span className="text-[12px] font-semibold text-[#007185]">Click to add image</span>
          <span className="text-[11px] font-mono text-[#565959]">{dimensions}</span>
        </button>
      )}
    </div>
  );
};

const VideoSlotEditor: React.FC<{
  label: string;
  posterDimensions: string;
  value?: VideoSlotValue;
  onChange: (next: VideoSlotValue) => void;
  onOpenPosterPicker: () => void;
}> = ({ label, posterDimensions, value, onChange, onOpenPosterPicker }) => {
  const slot = value ?? emptyVideoSlot();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleVideoUpload = (file: File) => {
    if (!file.type.startsWith('video/')) return;
    const objectUrl = URL.createObjectURL(file);
    onChange({
      ...slot,
      videoUrl: objectUrl,
      fileName: file.name,
      title: slot.title || file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
    });
  };

  return (
    <div className="space-y-3 p-3.5 bg-[#FAFBFC] border border-[#D5D9D9] rounded-[3px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Video className="w-4 h-4 text-[#008296]" aria-hidden="true" />
          <span className="text-[12px] font-bold text-[#0F1111]">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleVideoUpload(f);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#888C8C] hover:bg-[#F0F2F2] rounded-[3px] text-[#0F1111]"
          >
            <Upload className="w-3 h-3" aria-hidden="true" />
            {slot.videoUrl ? 'Replace MP4/WebM' : 'Upload MP4/WebM'}
          </button>
          {slot.videoUrl && (
            <button
              type="button"
              onClick={() => onChange({ ...slot, videoUrl: '', fileName: undefined })}
              className="text-[11px] font-medium text-[#BA0933] hover:underline"
            >
              Clear video
            </button>
          )}
        </div>
      </div>

      {slot.videoUrl && (
        <div className="rounded-[3px] overflow-hidden border border-[#D5D9D9] bg-black">
          <video
            src={slot.videoUrl}
            poster={slot.poster.url || undefined}
            controls
            className="w-full max-h-56 object-contain"
          />
          {slot.fileName && (
            <div className="px-2.5 py-1 bg-[#1F2937] text-[11px] font-mono text-[#D5DBDB] truncate">
              {slot.fileName}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-semibold text-[#565959] mb-1">
            Video title (accessibility)
          </label>
          <input
            type="text"
            maxLength={120}
            value={slot.title}
            onChange={(e) => onChange({ ...slot, title: e.target.value })}
            placeholder="e.g. Kestrel Studio Pro acoustic engineering overview"
            className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[#565959] mb-1">
            Duration label
          </label>
          <input
            type="text"
            maxLength={16}
            value={slot.durationLabel ?? ''}
            onChange={(e) => onChange({ ...slot, durationLabel: e.target.value })}
            placeholder="0:45"
            className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#888C8C] rounded-[3px]"
          />
        </div>
      </div>

      <ImageSlotEditor
        label="Video thumbnail / poster frame (required)"
        dimensions={posterDimensions}
        value={slot.poster}
        onChange={(poster) => onChange({ ...slot, poster })}
        onOpenPicker={onOpenPosterPicker}
      />
    </div>
  );
};

const RichTextarea: React.FC<{
  label: string;
  value: string;
  maxLength?: number;
  rows?: number;
  placeholder?: string;
  onChange: (next: string) => void;
}> = ({ label, value, maxLength = 1000, rows = 4, placeholder, onChange }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  const applyFormat = (prefix: string, suffix = '') => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || 'text';
    const next = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    onChange(next.slice(0, maxLength));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[12px] font-semibold text-[#0F1111]">{label}</label>
        <span className="text-[11px] font-mono text-[#565959] tabular-nums">
          {value.length}/{maxLength}
        </span>
      </div>
      <div className="border border-[#888C8C] rounded-[3px] overflow-hidden focus-within:border-[#008296] focus-within:ring-2 focus-within:ring-[#008296]/20 bg-white">
        <div className="px-2 py-1 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center gap-1">
          <button
            type="button"
            onClick={() => applyFormat('**', '**')}
            title="Bold"
            aria-label={`Bold ${label}`}
            className="p-1 text-[#0F1111] hover:bg-[#E3E6E6] rounded-[2px]"
          >
            <Bold className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat('*', '*')}
            title="Italic"
            aria-label={`Italic ${label}`}
            className="p-1 text-[#0F1111] hover:bg-[#E3E6E6] rounded-[2px]"
          >
            <Italic className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat('__', '__')}
            title="Underline"
            aria-label={`Underline ${label}`}
            className="p-1 text-[#0F1111] hover:bg-[#E3E6E6] rounded-[2px]"
          >
            <Underline className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="w-px h-3.5 bg-[#C7CCCC] mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => applyFormat('\n- ', '')}
            title="Bulleted list"
            aria-label={`Bulleted list ${label}`}
            className="p-1 text-[#0F1111] hover:bg-[#E3E6E6] rounded-[2px]"
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat('\n1. ', '')}
            title="Numbered list"
            aria-label={`Numbered list ${label}`}
            className="p-1 text-[#0F1111] hover:bg-[#E3E6E6] rounded-[2px]"
          >
            <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <textarea
          ref={ref}
          rows={rows}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          className="w-full px-3 py-2 text-[13px] text-[#0F1111] focus:outline-none resize-y"
        />
      </div>
    </div>
  );
};

export const ModuleEditorCard: React.FC<ModuleEditorCardProps> = ({
  module,
  index,
  total,
  canDuplicate,
  catalog = [],
  isDragging = false,
  dropIndicator = null,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onOpenImagePicker,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}) => {
  const def = getModuleDefinition(module.type);
  const [activeSubTab, setActiveSubTab] = useState(0);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);

  const patchData = (patch: Partial<APlusModule['data']>) => {
    onUpdate({
      ...module,
      data: {
        ...module.data,
        ...patch,
      },
    });
  };

  const toggleCollapsed = () => {
    onUpdate({ ...module, collapsed: !module.collapsed });
  };

  const isLockedBackground = module.type === 'brand_story_background';

  const renderModuleBody = () => {
    const d = module.data;

    switch (module.type) {
      // 1. Standard Company Logo
      case 'standard_company_logo':
        return (
          <div className="max-w-md">
            <ImageSlotEditor
              label="Brand logo image"
              dimensions="600 × 180 px min"
              value={d.primaryImage}
              onChange={(img) => patchData({ primaryImage: img })}
              onOpenPicker={() =>
                onOpenImagePicker('600 × 180 px min', d.primaryImage, (img) =>
                  patchData({ primaryImage: img }),
                )
              }
            />
          </div>
        );

      // 2. Standard Image Header With Text
      case 'standard_image_header_text':
        return (
          <div className="space-y-4">
            <ImageSlotEditor
              label="Header banner image"
              dimensions="970 × 600 px min"
              value={d.primaryImage}
              onChange={(img) => patchData({ primaryImage: img })}
              onOpenPicker={() =>
                onOpenImagePicker('970 × 600 px min', d.primaryImage, (img) =>
                  patchData({ primaryImage: img }),
                )
              }
            />
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-[12px] font-semibold text-[#0F1111]">Headline</label>
                <span className="text-[11px] font-mono text-[#565959] tabular-nums">
                  {(d.headline ?? '').length}/160
                </span>
              </div>
              <input
                type="text"
                maxLength={160}
                value={d.headline ?? ''}
                onChange={(e) => patchData({ headline: e.target.value })}
                placeholder="Enter headline text"
                aria-label="Headline"
                className="w-full px-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
              />
            </div>
            <RichTextarea
              label="Body text"
              value={d.body ?? ''}
              maxLength={6000}
              placeholder="Write detailed product copy..."
              onChange={(body) => patchData({ body })}
            />
          </div>
        );

      // 3 & 4. Standard Image & Dark / Light Text Overlay
      case 'standard_image_dark_overlay':
      case 'standard_image_light_overlay':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7">
                <ImageSlotEditor
                  label="Background banner image"
                  dimensions="970 × 300 px min"
                  value={d.primaryImage}
                  onChange={(img) => patchData({ primaryImage: img })}
                  onOpenPicker={() =>
                    onOpenImagePicker('970 × 300 px min', d.primaryImage, (img) =>
                      patchData({ primaryImage: img }),
                    )
                  }
                />
              </div>
              <div className="lg:col-span-5 space-y-3">
                <div>
                  <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Overlay box alignment
                  </span>
                  <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                    {(['left', 'right'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => patchData({ overlayPosition: pos })}
                        className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                          (d.overlayPosition ?? 'left') === pos
                            ? 'bg-[#008296] text-white'
                            : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                        }`}
                      >
                        Align {pos}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={d.headline ?? ''}
                    onChange={(e) => patchData({ headline: e.target.value })}
                    placeholder="Enter overlay headline"
                    aria-label="Overlay headline"
                    className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                  />
                </div>
                <RichTextarea
                  label="Overlay body text"
                  value={d.body ?? ''}
                  maxLength={500}
                  rows={3}
                  placeholder="Enter concise overlay text..."
                  onChange={(body) => patchData({ body })}
                />
              </div>
            </div>
          </div>
        );

      // 5 & 6. Standard Single Left Image / Single Right Image
      case 'standard_single_left_image':
      case 'standard_single_right_image': {
        const isRight = module.type === 'standard_single_right_image';
        return (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className={isRight ? 'md:col-span-8 md:order-1 space-y-3' : 'md:col-span-4'}>
              {isRight ? (
                <>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={d.headline ?? ''}
                      onChange={(e) => patchData({ headline: e.target.value })}
                      placeholder="Enter headline"
                      className="w-full px-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                    />
                  </div>
                  <RichTextarea
                    label="Body text"
                    value={d.body ?? ''}
                    maxLength={2000}
                    onChange={(body) => patchData({ body })}
                  />
                </>
              ) : (
                <ImageSlotEditor
                  label="Left image"
                  dimensions="300 × 300 px min"
                  value={d.primaryImage}
                  onChange={(img) => patchData({ primaryImage: img })}
                  onOpenPicker={() =>
                    onOpenImagePicker('300 × 300 px min', d.primaryImage, (img) =>
                      patchData({ primaryImage: img }),
                    )
                  }
                />
              )}
            </div>
            <div className={isRight ? 'md:col-span-4 md:order-2' : 'md:col-span-8 space-y-3'}>
              {isRight ? (
                <ImageSlotEditor
                  label="Right image"
                  dimensions="300 × 300 px min"
                  value={d.primaryImage}
                  onChange={(img) => patchData({ primaryImage: img })}
                  onOpenPicker={() =>
                    onOpenImagePicker('300 × 300 px min', d.primaryImage, (img) =>
                      patchData({ primaryImage: img }),
                    )
                  }
                />
              ) : (
                <>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={d.headline ?? ''}
                      onChange={(e) => patchData({ headline: e.target.value })}
                      placeholder="Enter headline"
                      className="w-full px-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                    />
                  </div>
                  <RichTextarea
                    label="Body text"
                    value={d.body ?? ''}
                    maxLength={2000}
                    onChange={(body) => patchData({ body })}
                  />
                </>
              )}
            </div>
          </div>
        );
      }

      // 7. Standard Single Image & Highlights
      case 'standard_single_image_highlights': {
        const bullets = d.bullets ?? [''];
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4">
              <ImageSlotEditor
                label="Feature image"
                dimensions="300 × 300 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('300 × 300 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
            </div>
            <div className="lg:col-span-4 space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Main headline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  placeholder="Enter main headline"
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                />
              </div>
              <RichTextarea
                label="Main body text"
                value={d.body ?? ''}
                maxLength={1500}
                rows={4}
                onChange={(body) => patchData({ body })}
              />
            </div>
            <div className="lg:col-span-4 bg-[#FAFBFC] border border-[#D5D9D9] rounded-[3px] p-3 space-y-2.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Highlights box headline
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={d.sidebarHeadline ?? ''}
                  onChange={(e) => patchData({ sidebarHeadline: e.target.value })}
                  placeholder="Key Highlights"
                  className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold text-[#565959]">
                  Highlight bullet points ({bullets.length}/8)
                </span>
                {bullets.map((b, bIdx) => (
                  <div key={bIdx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={b}
                      onChange={(e) => {
                        const next = [...bullets];
                        next[bIdx] = e.target.value;
                        patchData({ bullets: next });
                      }}
                      placeholder={`Highlight ${bIdx + 1}`}
                      className="flex-1 px-2 py-1 text-[12px] bg-white border border-[#D5D9D9] rounded-[3px]"
                    />
                    {bullets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => patchData({ bullets: bullets.filter((_, i) => i !== bIdx) })}
                        aria-label={`Remove highlight ${bIdx + 1}`}
                        className="p-1 text-[#565959] hover:text-[#BA0933]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
                {bullets.length < 8 && (
                  <button
                    type="button"
                    onClick={() => patchData({ bullets: [...bullets, ''] })}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#007185] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add highlight
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      }

      // 8. Standard Single Image & Sidebar
      case 'standard_single_image_sidebar':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4">
              <ImageSlotEditor
                label="Primary image"
                dimensions="300 × 300 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('300 × 300 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
            </div>
            <div className="lg:col-span-4 space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Main headline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <RichTextarea
                label="Main body"
                value={d.body ?? ''}
                maxLength={1500}
                rows={4}
                onChange={(body) => patchData({ body })}
              />
            </div>
            <div className="lg:col-span-4 bg-[#FAFBFC] border border-[#D5D9D9] rounded-[3px] p-3 space-y-3">
              <ImageSlotEditor
                label="Sidebar image"
                dimensions="350 × 175 px min"
                compact
                value={d.secondaryImage}
                onChange={(img) => patchData({ secondaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('350 × 175 px min', d.secondaryImage, (img) =>
                    patchData({ secondaryImage: img }),
                  )
                }
              />
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Sidebar headline
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={d.sidebarHeadline ?? ''}
                  onChange={(e) => patchData({ sidebarHeadline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Sidebar body
                </label>
                <textarea
                  rows={3}
                  value={d.sidebarBody ?? ''}
                  onChange={(e) => patchData({ sidebarBody: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
          </div>
        );

      // 9. Standard Single Image & Specs Detail
      case 'standard_single_image_specs_detail': {
        const bullets = d.bullets ?? [''];
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4">
              <ImageSlotEditor
                label="Feature image"
                dimensions="300 × 300 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('300 × 300 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
            </div>
            <div className="lg:col-span-4 space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Headline 1
                </label>
                <input
                  type="text"
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <RichTextarea
                label="Body 1"
                value={d.body ?? ''}
                rows={3}
                onChange={(body) => patchData({ body })}
              />
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Headline 2
                </label>
                <input
                  type="text"
                  value={d.subHeadline ?? ''}
                  onChange={(e) => patchData({ subHeadline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <RichTextarea
                label="Body 2"
                value={d.secondaryBody ?? ''}
                rows={3}
                onChange={(secondaryBody) => patchData({ secondaryBody })}
              />
            </div>
            <div className="lg:col-span-4 bg-[#FAFBFC] border border-[#D5D9D9] rounded-[3px] p-3 space-y-2.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Specifications header
                </label>
                <input
                  type="text"
                  value={d.sidebarHeadline ?? ''}
                  onChange={(e) => patchData({ sidebarHeadline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                />
              </div>
              {bullets.map((b, bIdx) => (
                <div key={bIdx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={b}
                    onChange={(e) => {
                      const next = [...bullets];
                      next[bIdx] = e.target.value;
                      patchData({ bullets: next });
                    }}
                    placeholder={`Spec item ${bIdx + 1}`}
                    className="flex-1 px-2 py-1 text-[12px] bg-white border border-[#D5D9D9] rounded-[3px]"
                  />
                  {bullets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => patchData({ bullets: bullets.filter((_, i) => i !== bIdx) })}
                      className="p-1 text-[#565959] hover:text-[#BA0933]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              {bullets.length < 10 && (
                <button
                  type="button"
                  onClick={() => patchData({ bullets: [...bullets, ''] })}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#007185] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add spec bullet
                </button>
              )}
            </div>
          </div>
        );
      }

      // 10, 11, 12. Standard Three Images / Four Images / Four Quadrant / Premium Dual & Four Images
      case 'standard_three_images_text':
      case 'standard_four_image_text':
      case 'standard_four_image_quadrant':
      case 'premium_dual_images_text':
      case 'premium_four_images_text': {
        const cards = d.cards ?? [];
        const dims =
          module.type === 'standard_three_images_text'
            ? '300 × 300 px min'
            : module.type === 'standard_four_image_text'
              ? '220 × 220 px min'
              : module.type === 'standard_four_image_quadrant'
                ? '135 × 135 px min'
                : module.type === 'premium_four_images_text'
                  ? '300 × 225 px min'
                  : '650 × 350 px min';
        const gridCols =
          module.type === 'premium_dual_images_text' ||
          module.type === 'standard_four_image_quadrant'
            ? 'grid-cols-1 md:grid-cols-2'
            : module.type === 'standard_three_images_text'
              ? 'grid-cols-1 md:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

        return (
          <div className="space-y-4">
            {module.type !== 'premium_dual_images_text' && (
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Overall section headline (optional)
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  placeholder="Enter overall module headline"
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            )}
            <div className={`grid ${gridCols} gap-4`}>
              {cards.map((card, cIdx) => (
                <div
                  key={card.id}
                  className="p-3 bg-[#FAFBFC] border border-[#E3E6E6] rounded-[3px] space-y-2.5"
                >
                  <ImageSlotEditor
                    label={`Image ${cIdx + 1}`}
                    dimensions={dims}
                    compact
                    value={card.image}
                    onChange={(img) => {
                      const next = cards.map((c, i) => (i === cIdx ? { ...c, image: img } : c));
                      patchData({ cards: next });
                    }}
                    onOpenPicker={() =>
                      onOpenImagePicker(dims, card.image, (img) => {
                        const next = cards.map((c, i) => (i === cIdx ? { ...c, image: img } : c));
                        patchData({ cards: next });
                      })
                    }
                  />
                  <input
                    type="text"
                    maxLength={120}
                    value={card.headline}
                    onChange={(e) => {
                      const next = cards.map((c, i) =>
                        i === cIdx ? { ...c, headline: e.target.value } : c,
                      );
                      patchData({ cards: next });
                    }}
                    placeholder={`Heading ${cIdx + 1}`}
                    aria-label={`Column ${cIdx + 1} heading`}
                    className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                  />
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={card.body}
                    onChange={(e) => {
                      const next = cards.map((c, i) =>
                        i === cIdx ? { ...c, body: e.target.value } : c,
                      );
                      patchData({ cards: next });
                    }}
                    placeholder="Description..."
                    aria-label={`Column ${cIdx + 1} body text`}
                    className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      // 13. Standard Multiple Image Module A (Interactive 4-Tab Module)
      case 'standard_multiple_image_a': {
        const tabs = d.multiTabs ?? [];
        const currentTab = tabs[activeSubTab] ?? tabs[0];
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-[#D5D9D9] pb-2.5">
              {tabs.map((tab, tIdx) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSubTab(tIdx)}
                  className={`px-3 py-1.5 text-[12px] font-semibold rounded-[3px] border ${
                    activeSubTab === tIdx
                      ? 'bg-[#008296] text-white border-[#008296]'
                      : 'bg-white text-[#0F1111] border-[#D5D9D9] hover:bg-[#F0F2F2]'
                  }`}
                >
                  Tab {tIdx + 1}: {tab.tabLabel || 'Untitled'}
                </button>
              ))}
            </div>
            {currentTab && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-4">
                  <ImageSlotEditor
                    label={`Tab ${activeSubTab + 1} image`}
                    dimensions="300 × 300 px min"
                    value={currentTab.image}
                    onChange={(img) => {
                      const next = tabs.map((t, i) =>
                        i === activeSubTab ? { ...t, image: img } : t,
                      );
                      patchData({ multiTabs: next });
                    }}
                    onOpenPicker={() =>
                      onOpenImagePicker('300 × 300 px min', currentTab.image, (img) => {
                        const next = tabs.map((t, i) =>
                          i === activeSubTab ? { ...t, image: img } : t,
                        );
                        patchData({ multiTabs: next });
                      })
                    }
                  />
                </div>
                <div className="md:col-span-8 space-y-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                      Tab button label
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={currentTab.tabLabel}
                      onChange={(e) => {
                        const next = tabs.map((t, i) =>
                          i === activeSubTab ? { ...t, tabLabel: e.target.value } : t,
                        );
                        patchData({ multiTabs: next });
                      }}
                      className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={currentTab.headline}
                      onChange={(e) => {
                        const next = tabs.map((t, i) =>
                          i === activeSubTab ? { ...t, headline: e.target.value } : t,
                        );
                        patchData({ multiTabs: next });
                      }}
                      className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                  <RichTextarea
                    label="Tab body text"
                    value={currentTab.body}
                    rows={3}
                    onChange={(body) => {
                      const next = tabs.map((t, i) => (i === activeSubTab ? { ...t, body } : t));
                      patchData({ multiTabs: next });
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      }

      // 14 & 15. Standard Product Description Text & Standard Text
      case 'standard_product_description_text':
      case 'standard_text':
        return (
          <div className="space-y-3">
            {module.type === 'standard_text' && (
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  placeholder="Enter section headline"
                  className="w-full px-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            )}
            <RichTextarea
              label="Body text"
              value={d.body ?? ''}
              maxLength={6000}
              rows={5}
              placeholder="Write formatted product description text..."
              onChange={(body) => patchData({ body })}
            />
          </div>
        );

      // 16. Standard Technical Specifications
      case 'standard_tech_specs': {
        const rows = d.specRows ?? [];
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                Table headline
              </label>
              <input
                type="text"
                maxLength={160}
                value={d.headline ?? ''}
                onChange={(e) => patchData({ headline: e.target.value })}
                className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
              />
            </div>

            <div className="border border-[#D5D9D9] rounded-[3px] overflow-hidden">
              <div className="grid grid-cols-12 bg-[#F0F2F2] border-b border-[#D5D9D9] px-3 py-2 text-[12px] font-semibold text-[#0F1111]">
                <div className="col-span-4">Specification label</div>
                <div className="col-span-7">Value</div>
                <div className="col-span-1 text-right">Action</div>
              </div>
              <div className="divide-y divide-[#E7E9EC]">
                {rows.map((row, rIdx) => (
                  <div key={row.id} className="grid grid-cols-12 gap-2 px-3 py-2 items-center">
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) => {
                        const next = rows.map((r, i) =>
                          i === rIdx ? { ...r, label: e.target.value } : r,
                        );
                        patchData({ specRows: next });
                      }}
                      placeholder="e.g. Driver Size"
                      className="col-span-4 px-2 py-1 text-[12px] border border-[#D5D9D9] rounded-[3px]"
                    />
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => {
                        const next = rows.map((r, i) =>
                          i === rIdx ? { ...r, value: e.target.value } : r,
                        );
                        patchData({ specRows: next });
                      }}
                      placeholder="e.g. 45mm Beryllium Dynamic"
                      className="col-span-7 px-2 py-1 text-[12px] border border-[#D5D9D9] rounded-[3px]"
                    />
                    <div className="col-span-1 text-right">
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => patchData({ specRows: rows.filter((_, i) => i !== rIdx) })}
                          aria-label={`Remove spec row ${rIdx + 1}`}
                          className="p-1 text-[#565959] hover:text-[#BA0933]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {rows.length < 16 && (
              <button
                type="button"
                onClick={() =>
                  patchData({
                    specRows: [...rows, { id: generateId('spec'), label: '', value: '' }],
                  })
                }
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#007185] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add specification row ({rows.length}/16)
              </button>
            )}
          </div>
        );
      }

      // 17. Standard Comparison Chart & Premium Comparison Tables 1 & 2
      case 'standard_comparison_chart':
      case 'premium_comparison_table':
      case 'premium_comparison_table_2': {
        const isPremium =
          module.type === 'premium_comparison_table' ||
          module.type === 'premium_comparison_table_2';
        const isChart2 = module.type === 'premium_comparison_table_2';
        const products = d.comparisonProducts ?? [];
        const metrics = d.comparisonMetrics ?? [];
        const maxCols = isPremium ? 5 : 6;

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[220px]">
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Comparison chart title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div className="flex items-center gap-2 pt-4">
                {products.length < maxCols && (
                  <button
                    type="button"
                    onClick={() =>
                      patchData({
                        comparisonProducts: [
                          ...products,
                          {
                            id: generateId('col'),
                            title: `Product ${products.length + 1}`,
                            asin: '',
                            highlight: false,
                            price: isPremium ? '$249.00' : undefined,
                            rating: isPremium ? '4.7' : undefined,
                            variationLabel: isChart2 ? 'Standard Edition' : undefined,
                            image: emptyImageSlot(),
                            values: {},
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold bg-white border border-[#888C8C] hover:bg-[#F0F2F2] rounded-[3px]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add product ({products.length}/{maxCols})
                  </button>
                )}
                {metrics.length < 10 && (
                  <button
                    type="button"
                    onClick={() =>
                      patchData({
                        comparisonMetrics: [
                          ...metrics,
                          {
                            id: generateId('row'),
                            label: `Feature ${metrics.length + 1}`,
                            type: 'check',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold bg-white border border-[#888C8C] hover:bg-[#F0F2F2] rounded-[3px]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add metric ({metrics.length}/10)
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#D5D9D9] rounded-[3px]">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#FAFBFC] border-b border-[#D5D9D9] align-top">
                    <th className="p-3 w-[190px] text-[12px] font-semibold text-[#565959]">
                      Comparison metrics
                    </th>
                    {products.map((prod, pIdx) => (
                      <th
                        key={prod.id}
                        className={`p-3 border-l border-[#E7E9EC] min-w-[170px] ${
                          prod.highlight ? 'bg-[#EFF8F9]' : ''
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F1111]">
                              <input
                                type="checkbox"
                                checked={prod.highlight}
                                onChange={(e) => {
                                  const next = products.map((p, i) =>
                                    i === pIdx ? { ...p, highlight: e.target.checked } : p,
                                  );
                                  patchData({ comparisonProducts: next });
                                }}
                                className="accent-[#008296]"
                              />
                              Highlight
                            </label>
                            {products.length > 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  patchData({
                                    comparisonProducts: products.filter((_, i) => i !== pIdx),
                                  })
                                }
                                aria-label={`Remove comparison column ${prod.title}`}
                                className="text-[#565959] hover:text-[#BA0933]"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>

                          {catalog.length > 0 && (
                            <select
                              aria-label={`Quick-fill product ${pIdx + 1} from catalog`}
                              value=""
                              onChange={(e) => {
                                const found = catalog.find((c) => c.asin === e.target.value);
                                if (!found) return;
                                const next = products.map((p, i) =>
                                  i === pIdx
                                    ? {
                                        ...p,
                                        title: found.title.split('—')[0].trim(),
                                        asin: found.asin,
                                        price: isPremium ? found.price : p.price,
                                        variationLabel: isChart2
                                          ? found.variation
                                          : p.variationLabel,
                                        image: {
                                          url: found.imageUrl,
                                          altText: found.title.slice(0, 100),
                                        },
                                      }
                                    : p,
                                );
                                patchData({ comparisonProducts: next });
                              }}
                              className="w-full px-2 py-1 text-[11px] bg-white border border-[#D5D9D9] rounded-[3px] text-[#007185] font-medium"
                            >
                              <option value="">Quick-fill from catalog...</option>
                              {catalog.map((c) => (
                                <option key={c.asin} value={c.asin}>
                                  {c.asin} · {c.variation}
                                </option>
                              ))}
                            </select>
                          )}

                          <ImageSlotEditor
                            label={`Product ${pIdx + 1}`}
                            dimensions={isPremium ? '200×225' : '150×300'}
                            compact
                            value={prod.image}
                            onChange={(img) => {
                              const next = products.map((p, i) =>
                                i === pIdx ? { ...p, image: img } : p,
                              );
                              patchData({ comparisonProducts: next });
                            }}
                            onOpenPicker={() =>
                              onOpenImagePicker(
                                isPremium ? '200 × 225 px min' : '150 × 300 px min',
                                prod.image,
                                (img) => {
                                  const next = products.map((p, i) =>
                                    i === pIdx ? { ...p, image: img } : p,
                                  );
                                  patchData({ comparisonProducts: next });
                                },
                              )
                            }
                          />

                          <input
                            type="text"
                            value={prod.title}
                            onChange={(e) => {
                              const next = products.map((p, i) =>
                                i === pIdx ? { ...p, title: e.target.value } : p,
                              );
                              patchData({ comparisonProducts: next });
                            }}
                            placeholder="Product title"
                            className="w-full px-2 py-1 text-[12px] font-semibold bg-white border border-[#D5D9D9] rounded-[3px]"
                          />
                          <input
                            type="text"
                            value={prod.asin}
                            onChange={(e) => {
                              const next = products.map((p, i) =>
                                i === pIdx ? { ...p, asin: e.target.value.toUpperCase() } : p,
                              );
                              patchData({ comparisonProducts: next });
                            }}
                            placeholder="ASIN (e.g. B0D7K9X1M2)"
                            className="w-full px-2 py-1 text-[11px] font-mono bg-white border border-[#D5D9D9] rounded-[3px]"
                          />
                          {isChart2 && (
                            <input
                              type="text"
                              value={prod.variationLabel ?? ''}
                              onChange={(e) => {
                                const next = products.map((p, i) =>
                                  i === pIdx ? { ...p, variationLabel: e.target.value } : p,
                                );
                                patchData({ comparisonProducts: next });
                              }}
                              placeholder="Style / Edition label"
                              className="w-full px-2 py-1 text-[11px] bg-white border border-[#D5D9D9] rounded-[3px]"
                            />
                          )}
                          {isPremium && (
                            <div className="grid grid-cols-2 gap-1">
                              <input
                                type="text"
                                value={prod.price ?? ''}
                                onChange={(e) => {
                                  const next = products.map((p, i) =>
                                    i === pIdx ? { ...p, price: e.target.value } : p,
                                  );
                                  patchData({ comparisonProducts: next });
                                }}
                                placeholder="$299.00"
                                className="px-2 py-1 text-[11px] bg-white border border-[#D5D9D9] rounded-[3px]"
                              />
                              <input
                                type="text"
                                value={prod.rating ?? ''}
                                onChange={(e) => {
                                  const next = products.map((p, i) =>
                                    i === pIdx ? { ...p, rating: e.target.value } : p,
                                  );
                                  patchData({ comparisonProducts: next });
                                }}
                                placeholder="4.8 ★"
                                className="px-2 py-1 text-[11px] bg-white border border-[#D5D9D9] rounded-[3px]"
                              />
                            </div>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E9EC] text-[12px]">
                  {metrics.map((metric, mIdx) => (
                    <tr key={metric.id} className="bg-white">
                      <td className="p-2.5 align-middle">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={metric.label}
                            onChange={(e) => {
                              const next = metrics.map((m, i) =>
                                i === mIdx ? { ...m, label: e.target.value } : m,
                              );
                              patchData({ comparisonMetrics: next });
                            }}
                            className="flex-1 min-w-0 px-2 py-1 text-[12px] border border-[#D5D9D9] rounded-[3px]"
                          />
                          <select
                            aria-label={`Metric type for ${metric.label}`}
                            value={metric.type}
                            onChange={(e) => {
                              const next = metrics.map((m, i) =>
                                i === mIdx
                                  ? { ...m, type: e.target.value as 'check' | 'text' }
                                  : m,
                              );
                              patchData({ comparisonMetrics: next });
                            }}
                            className="px-1.5 py-1 text-[11px] bg-[#F7F8FA] border border-[#D5D9D9] rounded-[3px]"
                          >
                            <option value="check">✓</option>
                            <option value="text">Text</option>
                          </select>
                          {metrics.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                patchData({
                                  comparisonMetrics: metrics.filter((_, i) => i !== mIdx),
                                })
                              }
                              aria-label={`Delete metric ${metric.label}`}
                              className="text-[#565959] hover:text-[#BA0933]"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>

                      {products.map((prod, pIdx) => {
                        const cellVal = prod.values[metric.id] ?? '';
                        return (
                          <td
                            key={prod.id}
                            className={`p-2.5 border-l border-[#E7E9EC] text-center ${
                              prod.highlight ? 'bg-[#EFF8F9]/60' : ''
                            }`}
                          >
                            {metric.type === 'check' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const nextVal = cellVal === 'check' ? 'none' : 'check';
                                  const next = products.map((p, i) =>
                                    i === pIdx
                                      ? { ...p, values: { ...p.values, [metric.id]: nextVal } }
                                      : p,
                                  );
                                  patchData({ comparisonProducts: next });
                                }}
                                aria-label={`Toggle ${metric.label} for ${prod.title}`}
                                className={`w-7 h-7 rounded-[3px] border inline-flex items-center justify-center transition-colors ${
                                  cellVal === 'check'
                                    ? 'bg-[#008296] border-[#008296] text-white'
                                    : 'bg-white border-[#D5D9D9] text-[#888C8C] hover:border-[#888C8C]'
                                }`}
                              >
                                {cellVal === 'check' ? (
                                  <Check className="w-4 h-4" aria-hidden="true" />
                                ) : (
                                  '—'
                                )}
                              </button>
                            ) : (
                              <input
                                type="text"
                                value={cellVal}
                                onChange={(e) => {
                                  const next = products.map((p, i) =>
                                    i === pIdx
                                      ? {
                                          ...p,
                                          values: { ...p.values, [metric.id]: e.target.value },
                                        }
                                      : p,
                                  );
                                  patchData({ comparisonProducts: next });
                                }}
                                placeholder="Enter value"
                                className="w-full px-2 py-1 text-[12px] bg-white border border-[#D5D9D9] rounded-[3px] text-center"
                              />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      // Brand Story Background
      case 'brand_story_background':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageSlotEditor
                label="Desktop background image"
                dimensions="1464 × 600 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('1464 × 600 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
              <ImageSlotEditor
                label="Mobile background image"
                dimensions="463 × 625 px min"
                value={d.mobileImage}
                onChange={(img) => patchData({ mobileImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('463 × 625 px min', d.mobileImage, (img) =>
                    patchData({ mobileImage: img }),
                  )
                }
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Brand card heading (optional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Brand narrative intro (optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={350}
                  value={d.body ?? ''}
                  onChange={(e) => patchData({ body: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
          </div>
        );

      // Brand Story ASIN & Store Showcase & Storefront Collection Tiles
      case 'brand_story_asin_showcase':
      case 'brand_story_storefront_collection': {
        const cards = d.cards ?? [];
        const isCollection = module.type === 'brand_story_storefront_collection';
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Card headline
                </label>
                <input
                  type="text"
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Brand Store ID
                </label>
                <input
                  type="text"
                  value={d.storeId ?? ''}
                  onChange={(e) => patchData({ storeId: e.target.value })}
                  placeholder="e.g. KESTREL-AUDIO-STORE"
                  className="w-full px-2.5 py-1.5 text-[13px] font-mono border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Store link text
                </label>
                <input
                  type="text"
                  value={d.storeLinkLabel ?? ''}
                  onChange={(e) => patchData({ storeLinkLabel: e.target.value })}
                  placeholder="Visit the Brand Store"
                  className="w-full px-2.5 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {cards.map((card, cIdx) => (
                <div
                  key={card.id}
                  className="p-2.5 bg-[#FAFBFC] border border-[#E3E6E6] rounded-[3px] space-y-2"
                >
                  {catalog.length > 0 && (
                    <select
                      aria-label={`Quick-fill slot ${cIdx + 1} from catalog`}
                      value=""
                      onChange={(e) => {
                        const found = catalog.find((c) => c.asin === e.target.value);
                        if (!found) return;
                        const next = cards.map((c, i) =>
                          i === cIdx
                            ? {
                                ...c,
                                asin: found.asin,
                                headline: found.title.split('—')[0].trim(),
                                image: {
                                  url: found.imageUrl,
                                  altText: found.title.slice(0, 100),
                                },
                              }
                            : c,
                        );
                        patchData({ cards: next });
                      }}
                      className="w-full px-2 py-1 text-[11px] bg-white border border-[#D5D9D9] rounded-[3px] text-[#007185] font-medium"
                    >
                      <option value="">Quick-fill catalog ASIN...</option>
                      {catalog.map((c) => (
                        <option key={c.asin} value={c.asin}>
                          {c.asin} · {c.variation}
                        </option>
                      ))}
                    </select>
                  )}
                  <ImageSlotEditor
                    label={isCollection ? `Category ${cIdx + 1}` : `ASIN ${cIdx + 1}`}
                    dimensions="166 × 182 px"
                    compact
                    value={card.image}
                    onChange={(img) => {
                      const next = cards.map((c, i) => (i === cIdx ? { ...c, image: img } : c));
                      patchData({ cards: next });
                    }}
                    onOpenPicker={() =>
                      onOpenImagePicker('166 × 182 px min', card.image, (img) => {
                        const next = cards.map((c, i) => (i === cIdx ? { ...c, image: img } : c));
                        patchData({ cards: next });
                      })
                    }
                  />
                  <input
                    type="text"
                    value={card.asin ?? ''}
                    onChange={(e) => {
                      const next = cards.map((c, i) =>
                        i === cIdx ? { ...c, asin: e.target.value.toUpperCase() } : c,
                      );
                      patchData({ cards: next });
                    }}
                    placeholder={isCollection ? 'Optional ASIN or Store Page' : 'ASIN (B0...)'}
                    className="w-full px-2 py-1 text-[11px] font-mono bg-white border border-[#D5D9D9] rounded-[3px]"
                  />
                  <input
                    type="text"
                    value={card.headline}
                    onChange={(e) => {
                      const next = cards.map((c, i) =>
                        i === cIdx ? { ...c, headline: e.target.value } : c,
                      );
                      patchData({ cards: next });
                    }}
                    placeholder={isCollection ? 'Collection label' : 'Short product label'}
                    className="w-full px-2 py-1 text-[12px] bg-white border border-[#D5D9D9] rounded-[3px]"
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      // Brand Story Single ASIN Spotlight
      case 'brand_story_single_asin_spotlight':
        return (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-5 space-y-2.5">
              {catalog.length > 0 && (
                <select
                  aria-label="Quick-fill spotlight ASIN from catalog"
                  value=""
                  onChange={(e) => {
                    const found = catalog.find((c) => c.asin === e.target.value);
                    if (!found) return;
                    patchData({
                      asin: found.asin,
                      headline: found.title.split('—')[0].trim(),
                      primaryImage: {
                        url: found.imageUrl,
                        altText: found.title.slice(0, 100),
                      },
                    });
                  }}
                  className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#D5D9D9] rounded-[3px] text-[#007185] font-medium"
                >
                  <option value="">Quick-fill spotlight from catalog...</option>
                  {catalog.map((c) => (
                    <option key={c.asin} value={c.asin}>
                      {c.asin} · {c.title}
                    </option>
                  ))}
                </select>
              )}
              <ImageSlotEditor
                label="Spotlight product image"
                dimensions="362 × 453 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('362 × 453 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
            </div>
            <div className="md:col-span-7 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Featured ASIN
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={d.asin ?? ''}
                    onChange={(e) => patchData({ asin: e.target.value.toUpperCase() })}
                    placeholder="B0D7K9X1M2"
                    className="w-full px-3 py-1.5 text-[13px] font-mono border border-[#888C8C] rounded-[3px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Link CTA label
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={d.ctaLabel ?? ''}
                    onChange={(e) => patchData({ ctaLabel: e.target.value })}
                    placeholder="Shop now"
                    className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Product spotlight headline
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <RichTextarea
                label="Product pitch"
                value={d.body ?? ''}
                maxLength={350}
                rows={3}
                onChange={(body) => patchData({ body })}
              />
            </div>
          </div>
        );

      // Brand Story Editorial Text Card
      case 'brand_story_text_card':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Eyebrow label (optional)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={d.subHeadline ?? ''}
                  onChange={(e) => patchData({ subHeadline: e.target.value })}
                  placeholder="e.g. OUR MISSION"
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Card headline
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
            <RichTextarea
              label="Brand narrative copy"
              value={d.body ?? ''}
              maxLength={600}
              rows={4}
              onChange={(body) => patchData({ body })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Optional Store link label
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={d.storeLinkLabel ?? ''}
                  onChange={(e) => patchData({ storeLinkLabel: e.target.value })}
                  placeholder="Explore our Brand Store"
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Brand Store ID (optional)
                </label>
                <input
                  type="text"
                  value={d.storeId ?? ''}
                  onChange={(e) => patchData({ storeId: e.target.value })}
                  placeholder="KESTREL-AUDIO-STORE"
                  className="w-full px-3 py-1.5 text-[13px] font-mono border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
          </div>
        );

      // Brand Story Craft & Heritage Timeline Card
      case 'brand_story_heritage_timeline': {
        const milestones = d.milestones ?? [];
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                Timeline card headline
              </label>
              <input
                type="text"
                maxLength={100}
                value={d.headline ?? ''}
                onChange={(e) => patchData({ headline: e.target.value })}
                className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
              />
            </div>

            <div className="space-y-2.5">
              {milestones.map((ms, mIdx) => (
                <div
                  key={ms.id}
                  className="p-3 bg-[#FAFBFC] border border-[#E3E6E6] rounded-[3px] grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start"
                >
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold text-[#565959] mb-1">
                      Year
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      value={ms.year}
                      onChange={(e) => {
                        const next = milestones.map((item, i) =>
                          i === mIdx ? { ...item, year: e.target.value } : item,
                        );
                        patchData({ milestones: next });
                      }}
                      placeholder="2024"
                      className="w-full px-2 py-1 text-[12px] font-mono bg-white border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-semibold text-[#565959] mb-1">
                      Milestone title
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={ms.title}
                      onChange={(e) => {
                        const next = milestones.map((item, i) =>
                          i === mIdx ? { ...item, title: e.target.value } : item,
                        );
                        patchData({ milestones: next });
                      }}
                      placeholder="Milestone title"
                      className="w-full px-2 py-1 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-semibold text-[#565959] mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={ms.description}
                      onChange={(e) => {
                        const next = milestones.map((item, i) =>
                          i === mIdx ? { ...item, description: e.target.value } : item,
                        );
                        patchData({ milestones: next });
                      }}
                      placeholder="Short story detail"
                      className="w-full px-2 py-1 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                  <div className="md:col-span-1 pt-5 text-right">
                    {milestones.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          patchData({ milestones: milestones.filter((_, i) => i !== mIdx) })
                        }
                        aria-label={`Remove milestone ${mIdx + 1}`}
                        className="p-1 text-[#565959] hover:text-[#BA0933]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {milestones.length < 5 && (
              <button
                type="button"
                onClick={() =>
                  patchData({
                    milestones: [
                      ...milestones,
                      { id: generateId('ms'), year: '2026', title: '', description: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007185] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add milestone ({milestones.length}/5)
              </button>
            )}
          </div>
        );
      }

      // Brand Story Focus Image & Brand Logo Description
      case 'brand_story_focus_image':
      case 'brand_story_logo_description':
        return (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-5">
              <ImageSlotEditor
                label={
                  module.type === 'brand_story_focus_image' ? 'Portrait focus image' : 'Brand logo'
                }
                dimensions={
                  module.type === 'brand_story_focus_image' ? '362 × 453 px min' : '315 × 145 px min'
                }
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker(
                    module.type === 'brand_story_focus_image'
                      ? '362 × 453 px min'
                      : '315 × 145 px min',
                    d.primaryImage,
                    (img) => patchData({ primaryImage: img }),
                  )
                }
              />
            </div>
            <div className="md:col-span-7 space-y-3">
              {module.type === 'brand_story_focus_image' ? (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Card headline
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={d.headline ?? ''}
                    onChange={(e) => patchData({ headline: e.target.value })}
                    className="w-full px-3 py-2 text-[13px] border border-[#888C8C] rounded-[3px]"
                  />
                </div>
              ) : (
                <RichTextarea
                  label="Brand description"
                  value={d.body ?? ''}
                  maxLength={450}
                  rows={4}
                  onChange={(body) => patchData({ body })}
                />
              )}
            </div>
          </div>
        );

      // Brand Story Q&A & Premium Q&A
      case 'brand_story_qa':
      case 'premium_qa': {
        const qaItems = d.qaItems ?? [];
        const maxItems = module.type === 'brand_story_qa' ? 3 : 5;
        return (
          <div className="space-y-3">
            {module.type === 'premium_qa' && (
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Section headline
                </label>
                <input
                  type="text"
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            )}
            {qaItems.map((qa, qIdx) => (
              <div
                key={qa.id}
                className="p-3 bg-[#FAFBFC] border border-[#E3E6E6] rounded-[3px] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#0F1111]">
                    Question {qIdx + 1}
                  </span>
                  {qaItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => patchData({ qaItems: qaItems.filter((_, i) => i !== qIdx) })}
                      className="text-[12px] text-[#565959] hover:text-[#BA0933]"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={qa.question}
                  onChange={(e) => {
                    const next = qaItems.map((item, i) =>
                      i === qIdx ? { ...item, question: e.target.value } : item,
                    );
                    patchData({ qaItems: next });
                  }}
                  placeholder="Enter customer question"
                  className="w-full px-2.5 py-1.5 text-[13px] bg-white border border-[#888C8C] rounded-[3px]"
                />
                <textarea
                  rows={2}
                  value={qa.answer}
                  onChange={(e) => {
                    const next = qaItems.map((item, i) =>
                      i === qIdx ? { ...item, answer: e.target.value } : item,
                    );
                    patchData({ qaItems: next });
                  }}
                  placeholder="Enter helpful answer"
                  className="w-full px-2.5 py-1.5 text-[13px] bg-white border border-[#888C8C] rounded-[3px]"
                />
              </div>
            ))}
            {qaItems.length < maxItems && (
              <button
                type="button"
                onClick={() =>
                  patchData({
                    qaItems: [...qaItems, { id: generateId('qa'), question: '', answer: '' }],
                  })
                }
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007185] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Q&A ({qaItems.length}/{maxItems})
              </button>
            )}
          </div>
        );
      }

      // Premium Background Image with Text
      case 'premium_background_image_text':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageSlotEditor
                label="Desktop background image"
                dimensions="1464 × 600 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('1464 × 600 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
              <ImageSlotEditor
                label="Mobile background image"
                dimensions="600 × 450 px min"
                value={d.mobileImage}
                onChange={(img) => patchData({ mobileImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('600 × 450 px min', d.mobileImage, (img) =>
                    patchData({ mobileImage: img }),
                  )
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <div>
                <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Overlay card theme
                </span>
                <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                  {(['dark', 'light'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => patchData({ theme: t })}
                      className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                        (d.theme ?? 'dark') === t
                          ? 'bg-[#008296] text-white'
                          : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Overlay alignment
                </span>
                <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                  {(['left', 'center', 'right'] as const).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => patchData({ overlayPosition: pos })}
                      className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                        (d.overlayPosition ?? 'left') === pos
                          ? 'bg-[#008296] text-white'
                          : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Sub-headline (optional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={d.subHeadline ?? ''}
                  onChange={(e) => patchData({ subHeadline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>

            <RichTextarea
              label="Overlay body copy"
              value={d.body ?? ''}
              maxLength={600}
              rows={3}
              onChange={(body) => patchData({ body })}
            />
          </div>
        );

      // Premium Full Image
      case 'premium_full_image':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageSlotEditor
                label="Desktop full-bleed image"
                dimensions="1464 × 600 px min"
                value={d.primaryImage}
                onChange={(img) => patchData({ primaryImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('1464 × 600 px min', d.primaryImage, (img) =>
                    patchData({ primaryImage: img }),
                  )
                }
              />
              <ImageSlotEditor
                label="Mobile image"
                dimensions="600 × 450 px min"
                value={d.mobileImage}
                onChange={(img) => patchData({ mobileImage: img })}
                onOpenPicker={() =>
                  onOpenImagePicker('600 × 450 px min', d.mobileImage, (img) =>
                    patchData({ mobileImage: img }),
                  )
                }
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Overlay headline (optional)
                </label>
                <input
                  type="text"
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Overlay subcopy (optional)
                </label>
                <input
                  type="text"
                  value={d.body ?? ''}
                  onChange={(e) => patchData({ body: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
          </div>
        );

      // Premium Full Video
      case 'premium_full_video':
        return (
          <div className="space-y-4">
            <VideoSlotEditor
              label="Full-width 16:9 HD Product Video"
              posterDimensions="1464 × 600 px min"
              value={d.video}
              onChange={(video) => patchData({ video })}
              onOpenPosterPicker={() =>
                onOpenImagePicker('1464 × 600 px min', d.video?.poster, (poster) =>
                  patchData({ video: { ...(d.video ?? emptyVideoSlot()), poster } }),
                )
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Video caption headline (optional)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Video caption summary (optional)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={d.body ?? ''}
                  onChange={(e) => patchData({ body: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>
          </div>
        );

      // Premium Video with Text
      case 'premium_video_with_text': {
        const videoOnRight = d.mediaPosition === 'right';
        return (
          <div className="space-y-4">
            <div>
              <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                Video placement
              </span>
              <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                {(['left', 'right'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => patchData({ mediaPosition: pos })}
                    className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                      (d.mediaPosition ?? 'left') === pos
                        ? 'bg-[#008296] text-white'
                        : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                    }`}
                  >
                    Video {pos}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className={videoOnRight ? 'lg:col-span-6 lg:order-2' : 'lg:col-span-6'}>
                <VideoSlotEditor
                  label="Product Video (800 × 600 px)"
                  posterDimensions="800 × 600 px min"
                  value={d.video}
                  onChange={(video) => patchData({ video })}
                  onOpenPosterPicker={() =>
                    onOpenImagePicker('800 × 600 px min', d.video?.poster, (poster) =>
                      patchData({ video: { ...(d.video ?? emptyVideoSlot()), poster } }),
                    )
                  }
                />
              </div>
              <div
                className={
                  videoOnRight ? 'lg:col-span-6 lg:order-1 space-y-3' : 'lg:col-span-6 space-y-3'
                }
              >
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Sub-headline (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={d.subHeadline ?? ''}
                    onChange={(e) => patchData({ subHeadline: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={d.headline ?? ''}
                    onChange={(e) => patchData({ headline: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                  />
                </div>
                <RichTextarea
                  label="Editorial body text"
                  value={d.body ?? ''}
                  maxLength={1500}
                  rows={4}
                  onChange={(body) => patchData({ body })}
                />
              </div>
            </div>
          </div>
        );
      }

      // Premium Single Image & Text / Single Left / Single Right
      case 'premium_single_image_text':
      case 'premium_single_left_image':
      case 'premium_single_right_image': {
        const isToggleable = module.type === 'premium_single_image_text';
        const isRight =
          module.type === 'premium_single_right_image' ||
          (isToggleable && d.mediaPosition === 'right');

        return (
          <div className="space-y-4">
            {isToggleable && (
              <div>
                <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Image alignment
                </span>
                <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                  {(['left', 'right'] as const).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => patchData({ mediaPosition: pos })}
                      className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                        (d.mediaPosition ?? 'left') === pos
                          ? 'bg-[#008296] text-white'
                          : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      Image {pos}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className={isRight ? 'md:col-span-6 md:order-2' : 'md:col-span-6'}>
                <ImageSlotEditor
                  label={isRight ? 'Right feature image' : 'Left feature image'}
                  dimensions="800 × 600 px min"
                  value={d.primaryImage}
                  onChange={(img) => patchData({ primaryImage: img })}
                  onOpenPicker={() =>
                    onOpenImagePicker('800 × 600 px min', d.primaryImage, (img) =>
                      patchData({ primaryImage: img }),
                    )
                  }
                />
              </div>
              <div
                className={
                  isRight ? 'md:col-span-6 md:order-1 space-y-3' : 'md:col-span-6 space-y-3'
                }
              >
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Sub-headline (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={d.subHeadline ?? ''}
                    onChange={(e) => patchData({ subHeadline: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={d.headline ?? ''}
                    onChange={(e) => patchData({ headline: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                  />
                </div>
                <RichTextarea
                  label="Body text"
                  value={d.body ?? ''}
                  maxLength={2000}
                  rows={4}
                  onChange={(body) => patchData({ body })}
                />
              </div>
            </div>
          </div>
        );
      }

      // Premium Text Module (Light / Dark)
      case 'premium_text':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5">
              <div>
                <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Background theme
                </span>
                <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                  {(['light', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => patchData({ theme: t })}
                      className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                        (d.theme ?? 'light') === t
                          ? 'bg-[#008296] text-white'
                          : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Text alignment
                </span>
                <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                  {(['left', 'center', 'right'] as const).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => patchData({ overlayPosition: pos })}
                      className={`px-3.5 py-1.5 text-[12px] font-medium capitalize ${
                        (d.overlayPosition ?? 'center') === pos
                          ? 'bg-[#008296] text-white'
                          : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Eyebrow / Sub-headline (optional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={d.subHeadline ?? ''}
                  onChange={(e) => patchData({ subHeadline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>

            <RichTextarea
              label="Editorial body text"
              value={d.body ?? ''}
              maxLength={3000}
              rows={4}
              onChange={(body) => patchData({ body })}
            />
          </div>
        );

      // Premium Hotspot Module 1 & Module 2
      case 'premium_hotspot':
      case 'premium_hotspot_2': {
        const isModule2 = module.type === 'premium_hotspot_2';
        const hotspots = d.hotspots ?? [];
        const safeHsIdx = Math.min(activeHotspotIdx, Math.max(0, hotspots.length - 1));
        const activeHs = hotspots[safeHsIdx] ?? hotspots[0];
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Section headline (optional)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Section subtitle (optional)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={d.body ?? ''}
                  onChange={(e) => patchData({ body: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            </div>

            {isModule2 && (
              <p className="text-[12px] text-[#007185] bg-[#EFF8F9] border border-[#BFE4E9] px-3 py-2 rounded-[3px]">
                Hotspot Module 2 renders numbered callout cards cleanly beneath the full-width
                image so pins never obscure product details.
              </p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-3">
                <ImageSlotEditor
                  label="Hotspot background image"
                  dimensions="1464 × 600 px min"
                  value={d.primaryImage}
                  onChange={(img) => patchData({ primaryImage: img })}
                  onOpenPicker={() =>
                    onOpenImagePicker('1464 × 600 px min', d.primaryImage, (img) =>
                      patchData({ primaryImage: img }),
                    )
                  }
                />

                {d.primaryImage?.url && (
                  <div>
                    <p className="text-[11px] text-[#565959] mb-1">
                      Click anywhere on the image below to reposition Hotspot #{safeHsIdx + 1}:
                    </p>
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label="Interactive hotspot coordinate canvas"
                      onClick={(e) => {
                        if (!activeHs) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                        const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                        const next = hotspots.map((h, i) =>
                          i === safeHsIdx ? { ...h, x, y } : h,
                        );
                        patchData({ hotspots: next });
                      }}
                      onKeyDown={() => {}}
                      className="relative aspect-[16/7] rounded-[3px] overflow-hidden border border-[#008296] cursor-crosshair select-none"
                    >
                      <img
                        src={d.primaryImage.url}
                        alt={d.primaryImage.altText || 'Hotspot canvas'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {hotspots.map((hs, hIdx) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setActiveHotspotIdx(hIdx);
                          }}
                          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-bold text-[12px] flex items-center justify-center shadow-md border-2 transition-transform ${
                            safeHsIdx === hIdx
                              ? 'bg-[#008296] text-white border-white scale-110'
                              : 'bg-white text-[#0F1111] border-[#008296]'
                          }`}
                        >
                          {hIdx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#0F1111]">
                    Hotspots ({hotspots.length}/6)
                  </span>
                  {hotspots.length < 6 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = [
                          ...hotspots,
                          {
                            id: generateId('hs'),
                            x: 50,
                            y: 50,
                            headline: `Hotspot ${hotspots.length + 1}`,
                            body: '',
                          },
                        ];
                        patchData({ hotspots: next });
                        setActiveHotspotIdx(next.length - 1);
                      }}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007185] hover:underline"
                    >
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      Add hotspot
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {hotspots.map((hs, hIdx) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => setActiveHotspotIdx(hIdx)}
                      className={`px-2.5 py-1 text-[12px] font-semibold rounded-[3px] border ${
                        safeHsIdx === hIdx
                          ? 'bg-[#008296] text-white border-[#008296]'
                          : 'bg-white text-[#0F1111] border-[#D5D9D9]'
                      }`}
                    >
                      Pin #{hIdx + 1}
                    </button>
                  ))}
                </div>

                {activeHs && (
                  <div className="p-3 bg-[#FAFBFC] border border-[#D5D9D9] rounded-[3px] space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#565959]">
                      <span>
                        Position: X {activeHs.x}% · Y {activeHs.y}%
                      </span>
                      {hotspots.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = hotspots.filter((_, i) => i !== safeHsIdx);
                            patchData({ hotspots: next });
                            setActiveHotspotIdx(Math.max(0, safeHsIdx - 1));
                          }}
                          className="text-[#BA0933] hover:underline font-sans font-medium"
                        >
                          Remove pin
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={activeHs.headline}
                      onChange={(e) => {
                        const next = hotspots.map((h, i) =>
                          i === safeHsIdx ? { ...h, headline: e.target.value } : h,
                        );
                        patchData({ hotspots: next });
                      }}
                      placeholder="Callout headline"
                      className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                    />
                    <textarea
                      rows={3}
                      value={activeHs.body}
                      onChange={(e) => {
                        const next = hotspots.map((h, i) =>
                          i === safeHsIdx ? { ...h, body: e.target.value } : h,
                        );
                        patchData({ hotspots: next });
                      }}
                      placeholder="Callout description..."
                      className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }

      // Premium Carousels: Navigation, Regimen, Simple Image, Video Image Carousel
      case 'premium_navigation_carousel':
      case 'premium_regimen_carousel':
      case 'premium_simple_image_carousel':
      case 'premium_video_image_carousel': {
        const slides = d.slides ?? [];
        const safeIdx = Math.min(activeSubTab, Math.max(0, slides.length - 1));
        const current = slides[safeIdx] ?? slides[0];
        const isRegimen = module.type === 'premium_regimen_carousel';
        const isSimple = module.type === 'premium_simple_image_carousel';
        const isVideoImage = module.type === 'premium_video_image_carousel';
        const maxSlides = isRegimen || module.type === 'premium_navigation_carousel' ? 5 : 6;

        return (
          <div className="space-y-4">
            {(isRegimen || isVideoImage) && (
              <div>
                <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                  Carousel section headline (optional)
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={d.headline ?? ''}
                  onChange={(e) => patchData({ headline: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5D9D9] pb-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {slides.map((s, sIdx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSubTab(sIdx)}
                    className={`px-3 py-1.5 text-[12px] font-semibold rounded-[3px] border ${
                      safeIdx === sIdx
                        ? 'bg-[#008296] text-white border-[#008296]'
                        : 'bg-white text-[#0F1111] border-[#D5D9D9] hover:bg-[#F0F2F2]'
                    }`}
                  >
                    {isRegimen
                      ? `${s.stepNumber || `Step ${sIdx + 1}`}: ${s.navLabel || 'Untitled'}`
                      : `Slide ${sIdx + 1}${s.navLabel ? `: ${s.navLabel}` : ''}`}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                {slides.length > 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = slides.filter((_, i) => i !== safeIdx);
                      patchData({ slides: next });
                      setActiveSubTab(Math.max(0, safeIdx - 1));
                    }}
                    className="text-[12px] font-medium text-[#BA0933] hover:underline"
                  >
                    Remove {isRegimen ? 'step' : 'slide'}
                  </button>
                )}
                {slides.length < maxSlides && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = [
                        ...slides,
                        {
                          id: generateId('slide'),
                          stepNumber: isRegimen ? `Step ${slides.length + 1}` : undefined,
                          navLabel: isRegimen
                            ? `Phase ${slides.length + 1}`
                            : `Slide ${slides.length + 1}`,
                          mediaType: isVideoImage ? ('image' as const) : undefined,
                          image: emptyImageSlot(),
                          headline: '',
                          body: '',
                        },
                      ];
                      patchData({ slides: next });
                      setActiveSubTab(next.length - 1);
                    }}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007185] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add {isRegimen ? 'step' : 'slide'} ({slides.length}/{maxSlides})
                  </button>
                )}
              </div>
            </div>

            {current && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-6 space-y-3">
                  {isVideoImage && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12px] font-semibold text-[#0F1111]">
                        Slide media type
                      </span>
                      <div className="inline-flex border border-[#D5D9D9] rounded-[3px] overflow-hidden">
                        {(['image', 'video'] as const).map((mt) => (
                          <button
                            key={mt}
                            type="button"
                            onClick={() => {
                              const next = slides.map((s, i) =>
                                i === safeIdx ? { ...s, mediaType: mt } : s,
                              );
                              patchData({ slides: next });
                            }}
                            className={`px-3 py-1 text-[12px] font-medium capitalize ${
                              (current.mediaType ?? 'image') === mt
                                ? 'bg-[#008296] text-white'
                                : 'bg-white text-[#0F1111] hover:bg-[#F0F2F2]'
                            }`}
                          >
                            {mt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <ImageSlotEditor
                    label={
                      isVideoImage && current.mediaType === 'video'
                        ? `Slide ${safeIdx + 1} video poster`
                        : `Slide ${safeIdx + 1} desktop banner`
                    }
                    dimensions="1464 × 600 px min"
                    value={current.image}
                    onChange={(img) => {
                      const next = slides.map((s, i) => (i === safeIdx ? { ...s, image: img } : s));
                      patchData({ slides: next });
                    }}
                    onOpenPicker={() =>
                      onOpenImagePicker('1464 × 600 px min', current.image, (img) => {
                        const next = slides.map((s, i) =>
                          i === safeIdx ? { ...s, image: img } : s,
                        );
                        patchData({ slides: next });
                      })
                    }
                  />

                  {isVideoImage && current.mediaType === 'video' && (
                    <div className="p-3 bg-[#FAFBFC] border border-[#D5D9D9] rounded-[3px] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[12px] text-[#0F1111]">
                        <Video className="w-4 h-4 text-[#008296]" aria-hidden="true" />
                        <span>{current.videoUrl ? 'Video attached' : 'Optional MP4 clip'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={current.videoDuration ?? ''}
                          onChange={(e) => {
                            const next = slides.map((s, i) =>
                              i === safeIdx ? { ...s, videoDuration: e.target.value } : s,
                            );
                            patchData({ slides: next });
                          }}
                          placeholder="0:35"
                          aria-label="Slide video duration"
                          className="w-16 px-2 py-1 text-[11px] font-mono bg-white border border-[#888C8C] rounded-[3px]"
                        />
                        <label className="cursor-pointer px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#888C8C] hover:bg-[#F0F2F2] rounded-[3px]">
                          Upload MP4
                          <input
                            type="file"
                            accept="video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = URL.createObjectURL(file);
                              const next = slides.map((s, i) =>
                                i === safeIdx ? { ...s, videoUrl: url } : s,
                              );
                              patchData({ slides: next });
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {isSimple && (
                    <ImageSlotEditor
                      label={`Slide ${safeIdx + 1} mobile image (optional)`}
                      dimensions="600 × 450 px min"
                      compact
                      value={current.mobileImage}
                      onChange={(img) => {
                        const next = slides.map((s, i) =>
                          i === safeIdx ? { ...s, mobileImage: img } : s,
                        );
                        patchData({ slides: next });
                      }}
                      onOpenPicker={() =>
                        onOpenImagePicker('600 × 450 px min', current.mobileImage, (img) => {
                          const next = slides.map((s, i) =>
                            i === safeIdx ? { ...s, mobileImage: img } : s,
                          );
                          patchData({ slides: next });
                        })
                      }
                    />
                  )}
                </div>

                <div className="md:col-span-6 space-y-3">
                  {isRegimen && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                          Step indicator
                        </label>
                        <input
                          type="text"
                          value={current.stepNumber ?? ''}
                          onChange={(e) => {
                            const next = slides.map((s, i) =>
                              i === safeIdx ? { ...s, stepNumber: e.target.value } : s,
                            );
                            patchData({ slides: next });
                          }}
                          placeholder="Step 1"
                          className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                          Regimen tab label
                        </label>
                        <input
                          type="text"
                          value={current.navLabel}
                          onChange={(e) => {
                            const next = slides.map((s, i) =>
                              i === safeIdx ? { ...s, navLabel: e.target.value } : s,
                            );
                            patchData({ slides: next });
                          }}
                          placeholder="Setup"
                          className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                        />
                      </div>
                    </div>
                  )}

                  {!isRegimen && !isSimple && (
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                        Navigation tab label
                      </label>
                      <input
                        type="text"
                        value={current.navLabel}
                        onChange={(e) => {
                          const next = slides.map((s, i) =>
                            i === safeIdx ? { ...s, navLabel: e.target.value } : s,
                          );
                          patchData({ slides: next });
                        }}
                        className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F1111] mb-1">
                      {isSimple ? 'Caption headline (optional)' : 'Slide headline'}
                    </label>
                    <input
                      type="text"
                      value={current.headline}
                      onChange={(e) => {
                        const next = slides.map((s, i) =>
                          i === safeIdx ? { ...s, headline: e.target.value } : s,
                        );
                        patchData({ slides: next });
                      }}
                      className="w-full px-3 py-1.5 text-[13px] border border-[#888C8C] rounded-[3px]"
                    />
                  </div>
                  <RichTextarea
                    label={isSimple ? 'Caption subcopy (optional)' : 'Slide body'}
                    value={current.body}
                    rows={3}
                    onChange={(body) => {
                      const next = slides.map((s, i) => (i === safeIdx ? { ...s, body } : s));
                      patchData({ slides: next });
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      }
    }
  };

  return (
    <div
      id={`module-card-${module.id}`}
      draggable={!isLockedBackground}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`relative bg-white border rounded-[4px] transition-all ${
        isDragging
          ? 'opacity-45 border-[#008296] ring-2 ring-[#008296]/30'
          : 'border-[#D5D9D9]'
      }`}
    >
      {/* Drag-and-drop insertion indicator bars */}
      {dropIndicator === 'top' && (
        <div className="absolute -top-1.5 left-0 right-0 h-1 bg-[#008296] rounded-full z-20" />
      )}
      {dropIndicator === 'bottom' && (
        <div className="absolute -bottom-1.5 left-0 right-0 h-1 bg-[#008296] rounded-full z-20" />
      )}

      {/* Module Card Header */}
      <div className="px-4 py-2.5 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between gap-3 rounded-t-[4px]">
        <div className="flex items-center gap-2.5 min-w-0">
          {!isLockedBackground && (
            <span
              className="cursor-grab active:cursor-grabbing text-[#565959] hover:text-[#0F1111] p-0.5"
              title="Drag to reorder module"
              aria-hidden="true"
            >
              <GripVertical className="w-4 h-4" />
            </span>
          )}
          <span className="text-[12px] font-mono font-semibold text-[#565959] tabular-nums shrink-0">
            #{index + 1}
          </span>
          <h3 className="text-[13px] font-bold text-[#0F1111] truncate">{def.name}</h3>
          <span className="hidden sm:inline text-[11px] font-mono text-[#565959] truncate">
            · {def.dimensionsLabel}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isLockedBackground && (
            <>
              <button
                type="button"
                disabled={index === 0 || (index === 1 && module.type.startsWith('brand_story_'))}
                onClick={onMoveUp}
                title="Move module up"
                aria-label={`Move ${def.name} up`}
                className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] disabled:opacity-35 rounded-[3px]"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={index === total - 1}
                onClick={onMoveDown}
                title="Move module down"
                aria-label={`Move ${def.name} down`}
                className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] disabled:opacity-35 rounded-[3px]"
              >
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canDuplicate}
                onClick={onDuplicate}
                title="Duplicate module"
                aria-label={`Duplicate ${def.name}`}
                className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] disabled:opacity-35 rounded-[3px]"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                title="Delete module"
                aria-label={`Delete ${def.name}`}
                className="p-1.5 text-[#565959] hover:text-[#BA0933] hover:bg-[#FEF2F2] rounded-[3px]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!module.collapsed}
            aria-label={module.collapsed ? `Expand ${def.name}` : `Collapse ${def.name}`}
            className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] rounded-[3px]"
          >
            {module.collapsed ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Module Editor Fields */}
      {!module.collapsed && <div className="p-4 sm:p-5">{renderModuleBody()}</div>}
    </div>
  );
};
