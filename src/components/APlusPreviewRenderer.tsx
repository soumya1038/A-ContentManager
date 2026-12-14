import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Pause,
  Play,
  Video,
} from 'lucide-react';
import { APlusModule, APlusProject, VideoSlotValue } from '../types/aplus';

interface APlusPreviewRendererProps {
  project: APlusProject;
  device: 'desktop' | 'mobile';
}

/**
 * Safely renders lightweight rich-text formatting (**bold**, *italic*, __underline__, bullets,
 * and numbered lists) without raw HTML injection.
 */
function renderFormattedText(text?: string) {
  if (!text) return null;
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, lIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        const isBullet = trimmed.startsWith('- ');
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        const cleanLine = isBullet
          ? trimmed.slice(2)
          : numberedMatch
            ? numberedMatch[2]
            : trimmed;

        const parts = cleanLine.split(/(\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__)/g);
        const content = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-bold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return (
              <em key={pIdx} className="italic">
                {part.slice(1, -1)}
              </em>
            );
          }
          if (part.startsWith('__') && part.endsWith('__')) {
            return (
              <span key={pIdx} className="underline">
                {part.slice(2, -2)}
              </span>
            );
          }
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        });

        if (isBullet) {
          return (
            <div key={lIdx} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
              <span>{content}</span>
            </div>
          );
        }
        if (numberedMatch) {
          return (
            <div key={lIdx} className="flex items-start gap-2">
              <span className="font-semibold font-mono text-[12px] mt-0.5 shrink-0">
                {numberedMatch[1]}.
              </span>
              <span>{content}</span>
            </div>
          );
        }
        return <p key={lIdx}>{content}</p>;
      })}
    </div>
  );
}

const PreviewImage: React.FC<{
  url?: string;
  alt?: string;
  aspectClass?: string;
  placeholderLabel?: string;
}> = ({ url, alt, aspectClass = 'aspect-[16/9]', placeholderLabel = 'Image not uploaded' }) => {
  if (!url) {
    return (
      <div
        className={`w-full ${aspectClass} bg-[#F0F2F2] border border-dashed border-[#C7CCCC] flex flex-col items-center justify-center text-[#565959] text-[12px] gap-1`}
      >
        <ImageIcon className="w-6 h-6 text-[#888C8C]" aria-hidden="true" />
        <span>{placeholderLabel}</span>
      </div>
    );
  }
  return (
    <div className={`w-full ${aspectClass} bg-[#F7F8FA] overflow-hidden`}>
      <img
        src={url}
        alt={alt || placeholderLabel}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </div>
  );
};

const InteractiveMultiImageA: React.FC<{ module: APlusModule; isMobile: boolean }> = ({
  module,
  isMobile,
}) => {
  const [active, setActive] = useState(0);
  const tabs = module.data.multiTabs ?? [];
  const current = tabs[active] ?? tabs[0];
  if (!current) return null;

  return (
    <div className="space-y-4">
      <div
        className={`grid gap-6 items-center ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}
      >
        <div className={isMobile ? '' : 'col-span-5'}>
          <PreviewImage
            url={current.image.url}
            alt={current.image.altText}
            aspectClass="aspect-square"
            placeholderLabel="300 × 300 px"
          />
        </div>
        <div className={isMobile ? 'space-y-2' : 'col-span-7 space-y-2.5'}>
          {current.headline && (
            <h4 className="text-[18px] font-bold text-[#0F1111]">{current.headline}</h4>
          )}
          <div className="text-[14px] text-[#333333] leading-relaxed">
            {renderFormattedText(current.body)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#E7E9EC]">
        {tabs.map((tab, idx) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(idx)}
            className={`px-3 py-2 text-[12px] font-semibold rounded-[3px] border text-center transition-colors ${
              active === idx
                ? 'bg-[#0F1111] text-white border-[#0F1111]'
                : 'bg-[#F7F8FA] text-[#0F1111] border-[#D5D9D9] hover:bg-[#EAEDED]'
            }`}
          >
            {tab.tabLabel || `View ${idx + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
};

const InteractiveHotspotPreview: React.FC<{ module: APlusModule; isMobile: boolean }> = ({
  module,
  isMobile,
}) => {
  const hotspots = module.data.hotspots ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = hotspots[selectedIdx];

  return (
    <div className="space-y-3">
      {module.data.headline && (
        <div className="text-center max-w-2xl mx-auto">
          <h4 className="text-[20px] font-bold text-[#0F1111]">{module.data.headline}</h4>
          {module.data.body && (
            <p className="mt-1 text-[14px] text-[#565959]">{module.data.body}</p>
          )}
        </div>
      )}
      <div className="relative w-full overflow-hidden rounded-[2px]">
        <PreviewImage
          url={module.data.primaryImage?.url}
          alt={module.data.primaryImage?.altText}
          aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
          placeholderLabel="1464 × 600 px Hotspot Image"
        />
        {hotspots.map((hs, idx) => (
          <button
            key={hs.id}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            aria-label={`Inspect hotspot ${idx + 1}: ${hs.headline}`}
            style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-bold text-[12px] flex items-center justify-center shadow-lg border-2 transition-transform ${
              selectedIdx === idx
                ? 'bg-[#008296] text-white border-white scale-115'
                : 'bg-white/95 text-[#0F1111] border-[#008296]'
            }`}
          >
            {idx + 1}
          </button>
        ))}

        {!isMobile && active && (
          <div className="absolute bottom-4 left-4 max-w-sm bg-white/95 backdrop-blur-xs border border-[#D5D9D9] rounded-[4px] p-4 shadow-lg">
            <div className="text-[11px] font-mono text-[#007185] font-semibold">
              Feature {selectedIdx + 1} of {hotspots.length}
            </div>
            <div className="mt-0.5 text-[15px] font-bold text-[#0F1111]">{active.headline}</div>
            <p className="mt-1 text-[13px] text-[#333333] leading-snug">{active.body}</p>
          </div>
        )}
      </div>

      {isMobile && active && (
        <div className="p-3.5 bg-[#F7F8FA] border border-[#D5D9D9] rounded-[3px]">
          <div className="text-[11px] font-mono text-[#007185] font-semibold">
            Pin #{selectedIdx + 1}
          </div>
          <div className="text-[14px] font-bold text-[#0F1111]">{active.headline}</div>
          <p className="mt-1 text-[13px] text-[#333333]">{active.body}</p>
        </div>
      )}
    </div>
  );
};

const InteractiveCarouselPreview: React.FC<{ module: APlusModule; isMobile: boolean }> = ({
  module,
  isMobile,
}) => {
  const slides = module.data.slides ?? [];
  const [idx, setIdx] = useState(0);
  const current = slides[idx] ?? slides[0];
  if (!current) return null;

  return (
    <div className="border border-[#E7E9EC] rounded-[2px] overflow-hidden">
      <div className="relative">
        <PreviewImage
          url={current.image.url}
          alt={current.image.altText}
          aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
          placeholderLabel="1464 × 600 px Slide"
        />
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F1111] shadow flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % slides.length)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F1111] shadow flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="bg-[#111827] text-white px-5 py-4">
        {current.headline && <h4 className="text-[17px] font-bold">{current.headline}</h4>}
        {current.body && (
          <div className="mt-1 text-[13px] text-[#D1D5DB]">{renderFormattedText(current.body)}</div>
        )}
      </div>

      <div className="bg-[#F0F2F2] border-t border-[#D5D9D9] flex overflow-x-auto">
        {slides.map((s, sIdx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIdx(sIdx)}
            className={`flex-1 min-w-[110px] py-2.5 px-3 text-[12px] font-semibold border-b-2 transition-colors whitespace-nowrap ${
              idx === sIdx
                ? 'border-[#008296] text-[#007185] bg-white'
                : 'border-transparent text-[#565959] hover:text-[#0F1111]'
            }`}
          >
            {s.navLabel || `Slide ${sIdx + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
};

const InteractivePremiumQA: React.FC<{ module: APlusModule }> = ({ module }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const items = module.data.qaItems ?? [];
  return (
    <div className="space-y-3">
      {module.data.headline && (
        <h4 className="text-[20px] font-bold text-[#0F1111]">{module.data.headline}</h4>
      )}
      <div className="divide-y divide-[#D5D9D9] border border-[#D5D9D9] rounded-[3px]">
        {items.map((qa, idx) => (
          <div key={qa.id} className="bg-white">
            <button
              type="button"
              aria-expanded={openIdx === idx}
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#F7FAFA]"
            >
              <span className="text-[14px] font-semibold text-[#0F1111]">
                {qa.question || `Question ${idx + 1}`}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#565959] transition-transform shrink-0 ${
                  openIdx === idx ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {openIdx === idx && (
              <div className="px-4 pb-3.5 text-[13px] text-[#333333] leading-relaxed">
                {qa.answer || 'Answer pending.'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const InteractiveVideoPreview: React.FC<{
  video?: VideoSlotValue;
  aspectClass?: string;
  placeholderLabel?: string;
}> = ({ video, aspectClass = 'aspect-[16/9]', placeholderLabel = '1464 × 600 px Video Poster' }) => {
  const [simPlaying, setSimPlaying] = useState(false);

  if (video?.videoUrl) {
    return (
      <div className={`w-full ${aspectClass} bg-black rounded-[2px] overflow-hidden relative`}>
        <video
          src={video.videoUrl}
          poster={video.poster?.url || undefined}
          controls
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full ${aspectClass} bg-[#0F172A] rounded-[2px] overflow-hidden`}>
      {video?.poster?.url ? (
        <img
          src={video.poster.url}
          alt={video.poster.altText || video.title || 'Product video poster'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-85"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-[#D5DBDB] text-[12px] gap-1.5">
          <Video className="w-7 h-7 text-[#9CA3AF]" aria-hidden="true" />
          <span>{placeholderLabel}</span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col items-center justify-center">
        <button
          type="button"
          onClick={() => setSimPlaying((p) => !p)}
          aria-label={simPlaying ? 'Pause video preview' : 'Play video preview'}
          className="w-14 h-14 rounded-full bg-black/75 hover:bg-[#008296] text-white border-2 border-white flex items-center justify-center shadow-xl transition-colors"
        >
          {simPlaying ? (
            <Pause className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Play className="w-6 h-6 ml-0.5" aria-hidden="true" />
          )}
        </button>
        {simPlaying && (
          <div className="mt-3 px-3 py-1 bg-black/80 text-white text-[12px] rounded-[3px] font-medium">
            Previewing HD video stream · Upload MP4 in Step 1 for local playback
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 px-4 py-2.5 flex items-center justify-between gap-3 text-white text-[12px]">
        <span className="font-semibold truncate">{video?.title || 'Product Video'}</span>
        {video?.durationLabel && (
          <span className="px-2 py-0.5 bg-black/75 rounded-[2px] font-mono text-[11px] shrink-0">
            {video.durationLabel}
          </span>
        )}
      </div>
    </div>
  );
};

const InteractiveHotspot2Preview: React.FC<{ module: APlusModule; isMobile: boolean }> = ({
  module,
  isMobile,
}) => {
  const hotspots = module.data.hotspots ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  return (
    <div className="space-y-4">
      {module.data.headline && (
        <div className="text-center max-w-2xl mx-auto">
          <h4 className="text-[20px] font-bold text-[#0F1111]">{module.data.headline}</h4>
          {module.data.body && (
            <p className="mt-1 text-[14px] text-[#565959]">{module.data.body}</p>
          )}
        </div>
      )}

      <div className="relative w-full overflow-hidden rounded-[2px]">
        <PreviewImage
          url={module.data.primaryImage?.url}
          alt={module.data.primaryImage?.altText}
          aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
          placeholderLabel="1464 × 600 px Hotspot Image"
        />
        {hotspots.map((hs, idx) => (
          <button
            key={hs.id}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            aria-label={`Select hotspot ${idx + 1}: ${hs.headline}`}
            style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-bold text-[12px] flex items-center justify-center shadow-lg border-2 transition-transform ${
              selectedIdx === idx
                ? 'bg-[#008296] text-white border-white scale-115'
                : 'bg-white/95 text-[#0F1111] border-[#008296]'
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      {/* Synchronized Callout Cards Below Image (Official Amazon Hotspot Module 2) */}
      <div
        className={`grid gap-3 ${
          isMobile
            ? 'grid-cols-1'
            : hotspots.length <= 2
              ? 'grid-cols-2'
              : 'grid-cols-3'
        }`}
      >
        {hotspots.map((hs, idx) => {
          const isSelected = selectedIdx === idx;
          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`text-left p-4 rounded-[3px] border transition-colors ${
                isSelected
                  ? 'bg-[#EFF8F9] border-[#008296] ring-1 ring-[#008296]'
                  : 'bg-[#F7F8FA] border-[#D5D9D9] hover:border-[#888C8C]'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${
                    isSelected ? 'bg-[#008296] text-white' : 'bg-[#0F1111] text-white'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="text-[14px] font-bold text-[#0F1111]">
                  {hs.headline || `Feature ${idx + 1}`}
                </span>
              </div>
              <p className="text-[12px] text-[#333333] leading-relaxed">{hs.body}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const InteractiveRegimenCarouselPreview: React.FC<{ module: APlusModule; isMobile: boolean }> = ({
  module,
  isMobile,
}) => {
  const slides = module.data.slides ?? [];
  const [idx, setIdx] = useState(0);
  const current = slides[idx] ?? slides[0];
  if (!current) return null;

  return (
    <div className="space-y-4">
      {module.data.headline && (
        <h4 className="text-[20px] font-bold text-[#0F1111] text-center">{module.data.headline}</h4>
      )}

      {/* Top Regimen Step Tabs */}
      <div className="flex overflow-x-auto border-b border-[#D5D9D9]">
        {slides.map((s, sIdx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setIdx(sIdx)}
            className={`flex-1 min-w-[120px] py-3 px-4 text-left border-b-2 transition-colors ${
              idx === sIdx
                ? 'border-[#008296] bg-[#EFF8F9]/60'
                : 'border-transparent hover:bg-[#F7F8FA]'
            }`}
          >
            <div className="text-[11px] font-mono uppercase tracking-wide text-[#007185] font-semibold">
              {s.stepNumber || `Step ${sIdx + 1}`}
            </div>
            <div className="text-[13px] font-bold text-[#0F1111] truncate">
              {s.navLabel || `Phase ${sIdx + 1}`}
            </div>
          </button>
        ))}
      </div>

      {/* Active Step Split Stage */}
      <div
        className={`grid gap-6 items-center bg-[#FAFBFC] border border-[#E7E9EC] rounded-[3px] overflow-hidden ${
          isMobile ? 'grid-cols-1' : 'grid-cols-12'
        }`}
      >
        <div className={`relative ${isMobile ? '' : 'col-span-7'}`}>
          <PreviewImage
            url={current.image.url}
            alt={current.image.altText}
            aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[16/10]'}
            placeholderLabel="1464 × 600 px Step Image"
          />
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
                aria-label="Previous regimen step"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#0F1111] shadow flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % slides.length)}
                aria-label="Next regimen step"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#0F1111] shadow flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        <div className={`${isMobile ? 'p-4' : 'col-span-5 p-6'} space-y-2.5`}>
          <div className="text-[12px] font-mono font-semibold text-[#007185]">
            {current.stepNumber || `Step ${idx + 1}`} · {current.navLabel}
          </div>
          {current.headline && (
            <h5 className="text-[18px] font-bold text-[#0F1111]">{current.headline}</h5>
          )}
          <div className="text-[14px] text-[#333333] leading-relaxed">
            {renderFormattedText(current.body)}
          </div>
        </div>
      </div>
    </div>
  );
};

const InteractiveSimpleImageCarouselPreview: React.FC<{
  module: APlusModule;
  isMobile: boolean;
}> = ({ module, isMobile }) => {
  const slides = module.data.slides ?? [];
  const [idx, setIdx] = useState(0);
  const current = slides[idx] ?? slides[0];
  if (!current) return null;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[2px]">
        <PreviewImage
          url={
            isMobile
              ? current.mobileImage?.url || current.image.url
              : current.image.url
          }
          alt={current.image.altText}
          aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
          placeholderLabel="1464 × 600 px Gallery Slide"
        />
        {(current.headline || current.body) && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
            {current.headline && <h4 className="text-[18px] font-bold">{current.headline}</h4>}
            {current.body && (
              <div className="mt-1 text-[13px] text-white/90">
                {renderFormattedText(current.body)}
              </div>
            )}
          </div>
        )}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
              aria-label="Previous gallery image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F1111] shadow flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % slides.length)}
              aria-label="Next gallery image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0F1111] shadow flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-2">
          {slides.map((s, sIdx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(sIdx)}
              aria-label={`Go to slide ${sIdx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === sIdx ? 'w-7 bg-[#008296]' : 'w-2 bg-[#C7CCCC] hover:bg-[#888C8C]'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const InteractiveVideoImageCarouselPreview: React.FC<{
  module: APlusModule;
  isMobile: boolean;
}> = ({ module, isMobile }) => {
  const slides = module.data.slides ?? [];
  const [idx, setIdx] = useState(0);
  const current = slides[idx] ?? slides[0];
  if (!current) return null;

  return (
    <div className="space-y-3">
      {module.data.headline && (
        <h4 className="text-[20px] font-bold text-[#0F1111]">{module.data.headline}</h4>
      )}

      <div className="border border-[#E7E9EC] rounded-[2px] overflow-hidden">
        {current.mediaType === 'video' ? (
          <InteractiveVideoPreview
            video={{
              videoUrl: current.videoUrl ?? '',
              title: current.headline || current.navLabel || 'Featured Video',
              durationLabel: current.videoDuration,
              poster: current.image,
            }}
            aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
          />
        ) : (
          <PreviewImage
            url={current.image.url}
            alt={current.image.altText}
            aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
            placeholderLabel="1464 × 600 px Slide"
          />
        )}

        {(current.headline || current.body) && (
          <div className="bg-[#111827] text-white px-5 py-4">
            {current.headline && <h5 className="text-[17px] font-bold">{current.headline}</h5>}
            {current.body && (
              <div className="mt-1 text-[13px] text-[#D1D5DB]">
                {renderFormattedText(current.body)}
              </div>
            )}
          </div>
        )}

        {/* Clickable Thumbnail Strip */}
        <div className="bg-[#F0F2F2] border-t border-[#D5D9D9] p-2.5 flex gap-2.5 overflow-x-auto">
          {slides.map((s, sIdx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(sIdx)}
              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-[3px] border shrink-0 text-left transition-colors ${
                idx === sIdx
                  ? 'bg-white border-[#008296] ring-1 ring-[#008296]'
                  : 'bg-[#FAFBFC] border-[#D5D9D9] hover:bg-white'
              }`}
            >
              <div className="relative w-12 h-9 rounded-[2px] bg-[#1F2937] overflow-hidden shrink-0">
                {s.image.url && (
                  <img
                    src={s.image.url}
                    alt={s.image.altText || s.navLabel}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                {s.mediaType === 'video' && (
                  <span className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-[#0F1111] truncate max-w-[110px]">
                  {s.navLabel || `Slide ${sIdx + 1}`}
                </div>
                <div className="text-[10px] font-mono text-[#565959] uppercase">
                  {s.mediaType === 'video' ? `Video ${s.videoDuration || ''}` : 'Image'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const APlusPreviewRenderer: React.FC<APlusPreviewRendererProps> = ({ project, device }) => {
  const isMobile = device === 'mobile';
  const brandCarouselRef = useRef<HTMLDivElement>(null);

  // Special Brand Story horizontal scrollable carousel layout (matches Amazon "From the brand")
  if (project.contentType === 'Brand Story') {
    const bgModule = project.modules.find((m) => m.type === 'brand_story_background');
    const cardModules = project.modules.filter((m) => m.type !== 'brand_story_background');
    const bgImgUrl = isMobile
      ? bgModule?.data.mobileImage?.url || bgModule?.data.primaryImage?.url
      : bgModule?.data.primaryImage?.url;

    const scrollBrandCarousel = (delta: number) => {
      brandCarouselRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
    };

    return (
      <div className="bg-white">
        <div className="px-4 sm:px-6 pt-5 pb-3 border-b border-[#E7E9EC] flex items-center justify-between">
          <h3 className="text-[20px] font-bold text-[#0F1111]">From the brand</h3>
          {cardModules.length > 1 && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollBrandCarousel(-320)}
                aria-label="Scroll brand story left"
                className="w-8 h-8 rounded-full border border-[#D5D9D9] bg-white hover:bg-[#F0F2F2] flex items-center justify-center text-[#0F1111]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollBrandCarousel(320)}
                aria-label="Scroll brand story right"
                className="w-8 h-8 rounded-full border border-[#D5D9D9] bg-white hover:bg-[#F0F2F2] flex items-center justify-center text-[#0F1111]"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        <div className="relative overflow-hidden min-h-[420px] bg-[#1F2937]">
          {bgImgUrl && (
            <img
              src={bgImgUrl}
              alt={bgModule?.data.primaryImage?.altText || 'Brand Story background'}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/25" />

          <div
            ref={brandCarouselRef}
            className="relative z-10 p-5 sm:p-8 flex gap-5 overflow-x-auto items-stretch scroll-smooth"
          >
            {/* Fixed Left Intro Card */}
            {(bgModule?.data.headline || bgModule?.data.body) && (
              <div className="w-[260px] shrink-0 bg-white/95 rounded-[4px] p-5 flex flex-col justify-center shadow-md">
                {bgModule.data.headline && (
                  <h4 className="text-[18px] font-bold text-[#0F1111] leading-snug">
                    {bgModule.data.headline}
                  </h4>
                )}
                {bgModule.data.body && (
                  <p className="mt-2 text-[13px] text-[#333333] leading-relaxed">
                    {bgModule.data.body}
                  </p>
                )}
              </div>
            )}

            {/* Carousel Cards */}
            {cardModules.map((mod) => (
              <div
                key={mod.id}
                className="w-[300px] shrink-0 bg-white rounded-[4px] p-4 shadow-md flex flex-col justify-between"
              >
                {(mod.type === 'brand_story_asin_showcase' ||
                  mod.type === 'brand_story_storefront_collection') && (
                  <div className="space-y-3">
                    <h4 className="text-[15px] font-bold text-[#0F1111]">
                      {mod.data.headline ||
                        (mod.type === 'brand_story_storefront_collection'
                          ? 'Shop by Category'
                          : 'Featured Products')}
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(mod.data.cards ?? []).map((c) => (
                        <div key={c.id} className="space-y-1">
                          <PreviewImage
                            url={c.image.url}
                            alt={c.image.altText}
                            aspectClass="aspect-square"
                            placeholderLabel="166×182"
                          />
                          <div className="text-[11px] font-medium text-[#007185] truncate">
                            {c.headline || c.asin || 'Product'}
                          </div>
                        </div>
                      ))}
                    </div>
                    {mod.data.storeLinkLabel && (
                      <div className="pt-1 text-[12px] font-semibold text-[#007185]">
                        {mod.data.storeLinkLabel} →
                      </div>
                    )}
                  </div>
                )}

                {mod.type === 'brand_story_single_asin_spotlight' && (
                  <div className="space-y-2.5 flex flex-col h-full justify-between">
                    <div className="space-y-2.5">
                      <PreviewImage
                        url={mod.data.primaryImage?.url}
                        alt={mod.data.primaryImage?.altText}
                        aspectClass="aspect-[4/4]"
                        placeholderLabel="362×453"
                      />
                      {mod.data.asin && (
                        <div className="text-[10px] font-mono text-[#565959]">
                          ASIN: {mod.data.asin}
                        </div>
                      )}
                      {mod.data.headline && (
                        <h4 className="text-[15px] font-bold text-[#0F1111] leading-snug">
                          {mod.data.headline}
                        </h4>
                      )}
                      {mod.data.body && (
                        <div className="text-[12px] text-[#333333] leading-relaxed">
                          {renderFormattedText(mod.data.body)}
                        </div>
                      )}
                    </div>
                    <div className="pt-2 text-[12px] font-semibold text-[#007185]">
                      {mod.data.ctaLabel || 'Shop now'} →
                    </div>
                  </div>
                )}

                {mod.type === 'brand_story_text_card' && (
                  <div className="space-y-2.5 my-auto">
                    {mod.data.subHeadline && (
                      <div className="text-[11px] font-mono uppercase tracking-wide font-semibold text-[#007185]">
                        {mod.data.subHeadline}
                      </div>
                    )}
                    {mod.data.headline && (
                      <h4 className="text-[17px] font-bold text-[#0F1111] leading-snug">
                        {mod.data.headline}
                      </h4>
                    )}
                    <div className="text-[13px] text-[#333333] leading-relaxed">
                      {renderFormattedText(mod.data.body)}
                    </div>
                    {mod.data.storeLinkLabel && (
                      <div className="pt-2 text-[12px] font-semibold text-[#007185]">
                        {mod.data.storeLinkLabel} →
                      </div>
                    )}
                  </div>
                )}

                {mod.type === 'brand_story_heritage_timeline' && (
                  <div className="space-y-3">
                    <h4 className="text-[15px] font-bold text-[#0F1111]">
                      {mod.data.headline || 'Our Heritage'}
                    </h4>
                    <ol className="relative border-l-2 border-[#008296] ml-2 space-y-3 pl-4">
                      {(mod.data.milestones ?? []).map((ms) => (
                        <li key={ms.id} className="relative">
                          <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#008296] ring-2 ring-white" />
                          <div className="text-[11px] font-mono font-bold text-[#007185]">
                            {ms.year}
                          </div>
                          <div className="text-[13px] font-bold text-[#0F1111] leading-snug">
                            {ms.title}
                          </div>
                          <p className="text-[12px] text-[#565959] leading-snug mt-0.5">
                            {ms.description}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {mod.type === 'brand_story_focus_image' && (
                  <div className="space-y-2.5">
                    <PreviewImage
                      url={mod.data.primaryImage?.url}
                      alt={mod.data.primaryImage?.altText}
                      aspectClass="aspect-[4/5]"
                      placeholderLabel="362×453"
                    />
                    {mod.data.headline && (
                      <div className="text-[14px] font-bold text-[#0F1111]">
                        {mod.data.headline}
                      </div>
                    )}
                  </div>
                )}

                {mod.type === 'brand_story_logo_description' && (
                  <div className="space-y-3 my-auto">
                    <PreviewImage
                      url={mod.data.primaryImage?.url}
                      alt={mod.data.primaryImage?.altText}
                      aspectClass="aspect-[315/145]"
                      placeholderLabel="315×145 Logo"
                    />
                    <div className="text-[13px] text-[#333333] leading-relaxed">
                      {renderFormattedText(mod.data.body)}
                    </div>
                  </div>
                )}

                {mod.type === 'brand_story_qa' && (
                  <div className="space-y-3">
                    {(mod.data.qaItems ?? []).map((qa) => (
                      <div key={qa.id}>
                        <div className="text-[13px] font-bold text-[#0F1111]">
                          {qa.question || 'Brand Question'}
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#333333] leading-relaxed">
                          {qa.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Basic (970px) & Premium A+ (1464px) Stacked Product Description Renderer
  return (
    <div className="bg-white">
      <div className="px-4 sm:px-6 pt-5 pb-3 border-b border-[#E7E9EC]">
        <h3 className="text-[20px] font-bold text-[#0F1111]">Product Description</h3>
      </div>

      {project.modules.length === 0 ? (
        <div className="py-16 text-center text-[13px] text-[#565959]">
          Add modules in Step 1 to see your live Amazon Product Detail Page preview.
        </div>
      ) : (
        <div
          className={`mx-auto py-6 px-4 sm:px-6 space-y-10 ${
            isMobile
              ? 'max-w-[375px]'
              : project.contentType === 'Premium A+'
                ? 'max-w-[1464px]'
                : 'max-w-[970px]'
          }`}
        >
          {project.modules.map((mod) => {
            const d = mod.data;
            return (
              <section key={mod.id} className="w-full">
                {mod.type === 'standard_company_logo' && (
                  <div className="max-w-[420px] mx-auto">
                    <PreviewImage
                      url={d.primaryImage?.url}
                      alt={d.primaryImage?.altText}
                      aspectClass="aspect-[600/180]"
                      placeholderLabel="600 × 180 px Logo"
                    />
                  </div>
                )}

                {mod.type === 'standard_image_header_text' && (
                  <div className="space-y-4">
                    <PreviewImage
                      url={d.primaryImage?.url}
                      alt={d.primaryImage?.altText}
                      aspectClass="aspect-[970/600]"
                      placeholderLabel="970 × 600 px Header"
                    />
                    {d.headline && (
                      <h4 className="text-[20px] font-bold text-[#0F1111]">{d.headline}</h4>
                    )}
                    <div className="text-[14px] text-[#333333] leading-relaxed">
                      {renderFormattedText(d.body)}
                    </div>
                  </div>
                )}

                {(mod.type === 'standard_image_dark_overlay' ||
                  mod.type === 'standard_image_light_overlay') && (
                  <div className="relative overflow-hidden rounded-[2px]">
                    <PreviewImage
                      url={d.primaryImage?.url}
                      alt={d.primaryImage?.altText}
                      aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[970/300]'}
                      placeholderLabel="970 × 300 px Banner"
                    />
                    <div
                      className={`${
                        isMobile
                          ? 'p-4'
                          : `absolute top-1/2 -translate-y-1/2 max-w-[44%] p-5 ${
                              d.overlayPosition === 'right' ? 'right-6' : 'left-6'
                            }`
                      } ${
                        mod.type === 'standard_image_dark_overlay'
                          ? 'bg-[#0F172A]/85 text-white'
                          : 'bg-white/92 text-[#0F1111] border border-[#D5D9D9]'
                      }`}
                    >
                      {d.headline && <h4 className="text-[17px] font-bold">{d.headline}</h4>}
                      <div className="mt-1.5 text-[13px] leading-relaxed opacity-95">
                        {renderFormattedText(d.body)}
                      </div>
                    </div>
                  </div>
                )}

                {(mod.type === 'standard_single_left_image' ||
                  mod.type === 'standard_single_right_image') && (
                  <div
                    className={`grid gap-6 items-center ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-12'
                    }`}
                  >
                    <div
                      className={
                        isMobile
                          ? ''
                          : mod.type === 'standard_single_right_image'
                            ? 'col-span-4 order-2'
                            : 'col-span-4'
                      }
                    >
                      <PreviewImage
                        url={d.primaryImage?.url}
                        alt={d.primaryImage?.altText}
                        aspectClass="aspect-square"
                        placeholderLabel="300 × 300 px"
                      />
                    </div>
                    <div
                      className={
                        isMobile
                          ? 'space-y-2'
                          : mod.type === 'standard_single_right_image'
                            ? 'col-span-8 order-1 space-y-2.5'
                            : 'col-span-8 space-y-2.5'
                      }
                    >
                      {d.headline && (
                        <h4 className="text-[18px] font-bold text-[#0F1111]">{d.headline}</h4>
                      )}
                      <div className="text-[14px] text-[#333333] leading-relaxed">
                        {renderFormattedText(d.body)}
                      </div>
                    </div>
                  </div>
                )}

                {mod.type === 'standard_single_image_highlights' && (
                  <div
                    className={`grid gap-5 items-start ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-12'
                    }`}
                  >
                    <div className={isMobile ? '' : 'col-span-4'}>
                      <PreviewImage
                        url={d.primaryImage?.url}
                        alt={d.primaryImage?.altText}
                        aspectClass="aspect-square"
                        placeholderLabel="300 × 300 px"
                      />
                    </div>
                    <div className={isMobile ? 'space-y-2' : 'col-span-4 space-y-2'}>
                      {d.headline && (
                        <h4 className="text-[17px] font-bold text-[#0F1111]">{d.headline}</h4>
                      )}
                      <div className="text-[13px] text-[#333333] leading-relaxed">
                        {renderFormattedText(d.body)}
                      </div>
                    </div>
                    <div
                      className={`${
                        isMobile ? '' : 'col-span-4'
                      } bg-[#F3F5F6] border border-[#E3E6E6] p-4 rounded-[2px]`}
                    >
                      {d.sidebarHeadline && (
                        <h5 className="text-[14px] font-bold text-[#0F1111] mb-2">
                          {d.sidebarHeadline}
                        </h5>
                      )}
                      <ul className="space-y-1.5 text-[13px] text-[#333333] list-disc pl-4">
                        {(d.bullets ?? []).filter(Boolean).map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {mod.type === 'standard_single_image_sidebar' && (
                  <div
                    className={`grid gap-5 items-start ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-12'
                    }`}
                  >
                    <div className={isMobile ? '' : 'col-span-4'}>
                      <PreviewImage
                        url={d.primaryImage?.url}
                        alt={d.primaryImage?.altText}
                        aspectClass="aspect-square"
                      />
                    </div>
                    <div className={isMobile ? 'space-y-2' : 'col-span-4 space-y-2'}>
                      {d.headline && (
                        <h4 className="text-[17px] font-bold text-[#0F1111]">{d.headline}</h4>
                      )}
                      <div className="text-[13px] text-[#333333] leading-relaxed">
                        {renderFormattedText(d.body)}
                      </div>
                    </div>
                    <div
                      className={`${
                        isMobile ? '' : 'col-span-4'
                      } bg-[#F7F8FA] border border-[#E3E6E6] p-3.5 space-y-2`}
                    >
                      <PreviewImage
                        url={d.secondaryImage?.url}
                        alt={d.secondaryImage?.altText}
                        aspectClass="aspect-[2/1]"
                        placeholderLabel="350 × 175 px"
                      />
                      {d.sidebarHeadline && (
                        <h5 className="text-[14px] font-bold text-[#0F1111]">
                          {d.sidebarHeadline}
                        </h5>
                      )}
                      {d.sidebarBody && (
                        <p className="text-[12px] text-[#333333] leading-relaxed">
                          {d.sidebarBody}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {mod.type === 'standard_single_image_specs_detail' && (
                  <div
                    className={`grid gap-5 items-start ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-12'
                    }`}
                  >
                    <div className={isMobile ? '' : 'col-span-4'}>
                      <PreviewImage
                        url={d.primaryImage?.url}
                        alt={d.primaryImage?.altText}
                        aspectClass="aspect-square"
                      />
                    </div>
                    <div className={isMobile ? 'space-y-4' : 'col-span-4 space-y-4'}>
                      <div>
                        {d.headline && (
                          <h4 className="text-[16px] font-bold text-[#0F1111]">{d.headline}</h4>
                        )}
                        <div className="mt-1 text-[13px] text-[#333333]">
                          {renderFormattedText(d.body)}
                        </div>
                      </div>
                      <div>
                        {d.subHeadline && (
                          <h5 className="text-[15px] font-bold text-[#0F1111]">{d.subHeadline}</h5>
                        )}
                        <div className="mt-1 text-[13px] text-[#333333]">
                          {renderFormattedText(d.secondaryBody)}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`${
                        isMobile ? '' : 'col-span-4'
                      } bg-[#F3F5F6] border border-[#E3E6E6] p-4`}
                    >
                      <h5 className="text-[14px] font-bold text-[#0F1111] mb-2">
                        {d.sidebarHeadline || 'Specifications'}
                      </h5>
                      <ul className="space-y-1.5 text-[13px] text-[#333333] list-disc pl-4">
                        {(d.bullets ?? []).filter(Boolean).map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {(mod.type === 'standard_three_images_text' ||
                  mod.type === 'standard_four_image_text' ||
                  mod.type === 'premium_dual_images_text' ||
                  mod.type === 'premium_four_images_text') && (
                  <div className="space-y-4">
                    {d.headline && (
                      <h4 className="text-[19px] font-bold text-[#0F1111]">{d.headline}</h4>
                    )}
                    <div
                      className={`grid gap-5 ${
                        isMobile
                          ? 'grid-cols-1'
                          : mod.type === 'premium_dual_images_text'
                            ? 'grid-cols-2'
                            : mod.type === 'standard_three_images_text'
                              ? 'grid-cols-3'
                              : 'grid-cols-4'
                      }`}
                    >
                      {(d.cards ?? []).map((card) => (
                        <div key={card.id} className="space-y-2">
                          <PreviewImage
                            url={card.image.url}
                            alt={card.image.altText}
                            aspectClass={
                              mod.type === 'premium_dual_images_text'
                                ? 'aspect-[650/350]'
                                : mod.type === 'premium_four_images_text'
                                  ? 'aspect-[4/3]'
                                  : 'aspect-square'
                            }
                          />
                          {card.headline && (
                            <h5 className="text-[15px] font-bold text-[#0F1111]">
                              {card.headline}
                            </h5>
                          )}
                          {card.body && (
                            <p className="text-[13px] text-[#333333] leading-relaxed">
                              {card.body}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {mod.type === 'standard_four_image_quadrant' && (
                  <div className="space-y-4">
                    {d.headline && (
                      <h4 className="text-[19px] font-bold text-[#0F1111]">{d.headline}</h4>
                    )}
                    <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      {(d.cards ?? []).map((card) => (
                        <div key={card.id} className="flex items-start gap-4">
                          <div className="w-[100px] shrink-0">
                            <PreviewImage
                              url={card.image.url}
                              alt={card.image.altText}
                              aspectClass="aspect-square"
                              placeholderLabel="135×135"
                            />
                          </div>
                          <div className="space-y-1">
                            {card.headline && (
                              <h5 className="text-[14px] font-bold text-[#0F1111]">
                                {card.headline}
                              </h5>
                            )}
                            {card.body && (
                              <p className="text-[13px] text-[#333333] leading-snug">{card.body}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {mod.type === 'standard_multiple_image_a' && (
                  <InteractiveMultiImageA module={mod} isMobile={isMobile} />
                )}

                {(mod.type === 'standard_product_description_text' ||
                  mod.type === 'standard_text') && (
                  <div className="space-y-2">
                    {d.headline && (
                      <h4 className="text-[19px] font-bold text-[#0F1111]">{d.headline}</h4>
                    )}
                    <div className="text-[14px] text-[#333333] leading-relaxed">
                      {renderFormattedText(d.body)}
                    </div>
                  </div>
                )}

                {mod.type === 'standard_tech_specs' && (
                  <div className="space-y-3">
                    {d.headline && (
                      <h4 className="text-[18px] font-bold text-[#0F1111]">{d.headline}</h4>
                    )}
                    <div className="border border-[#D5D9D9] divide-y divide-[#D5D9D9]">
                      {(d.specRows ?? []).map((row, idx) => (
                        <div
                          key={row.id}
                          className={`grid grid-cols-12 text-[13px] ${
                            idx % 2 === 0 ? 'bg-[#F3F5F6]' : 'bg-white'
                          }`}
                        >
                          <div className="col-span-5 sm:col-span-4 px-3.5 py-2 font-semibold text-[#0F1111] border-r border-[#D5D9D9]">
                            {row.label}
                          </div>
                          <div className="col-span-7 sm:col-span-8 px-3.5 py-2 text-[#333333]">
                            {row.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(mod.type === 'standard_comparison_chart' ||
                  mod.type === 'premium_comparison_table' ||
                  mod.type === 'premium_comparison_table_2') && (
                  <div className="space-y-3">
                    {d.headline && (
                      <h4 className="text-[19px] font-bold text-[#0F1111]">{d.headline}</h4>
                    )}
                    <div className="overflow-x-auto border border-[#D5D9D9]">
                      <table className="w-full border-collapse text-[13px]">
                        <thead>
                          <tr className="border-b border-[#D5D9D9] bg-white align-bottom">
                            <th className="p-3 w-[160px] text-left text-[12px] text-[#565959] font-normal" />
                            {(d.comparisonProducts ?? []).map((p) => (
                              <th
                                key={p.id}
                                className={`p-3 border-l border-[#E7E9EC] text-center min-w-[140px] ${
                                  p.highlight ? 'bg-[#F3FAFB] border-t-2 border-t-[#008296]' : ''
                                }`}
                              >
                                <div className="w-[100px] mx-auto mb-2">
                                  <PreviewImage
                                    url={p.image.url}
                                    alt={p.image.altText}
                                    aspectClass="aspect-square"
                                    placeholderLabel="Product"
                                  />
                                </div>
                                <div className="text-[13px] font-semibold text-[#007185] leading-snug">
                                  {p.title}
                                </div>
                                {mod.type === 'premium_comparison_table_2' && p.variationLabel && (
                                  <div className="mt-0.5 text-[11px] text-[#565959] font-normal">
                                    {p.variationLabel}
                                  </div>
                                )}
                                {(mod.type === 'premium_comparison_table' ||
                                  mod.type === 'premium_comparison_table_2') && (
                                  <div className="mt-1.5 space-y-1">
                                    {p.price && (
                                      <div className="text-[14px] font-bold text-[#0F1111] tabular-nums">
                                        {p.price}
                                        {p.rating && (
                                          <span className="ml-1.5 text-[11px] font-normal text-[#C45500]">
                                            {p.rating} ★
                                          </span>
                                        )}
                                      </div>
                                    )}
                                    {mod.type === 'premium_comparison_table' ? (
                                      <span className="inline-block px-3 py-1 text-[11px] font-medium bg-[#FFD814] text-[#0F1111] rounded-full">
                                        Add to Cart
                                      </span>
                                    ) : (
                                      <span className="inline-block px-3 py-1 text-[11px] font-semibold border border-[#008296] text-[#007185] rounded-[3px]">
                                        View product
                                      </span>
                                    )}
                                  </div>
                                )}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E7E9EC]">
                          {(d.comparisonMetrics ?? []).map((m, rIdx) => (
                            <tr
                              key={m.id}
                              className={rIdx % 2 === 0 ? 'bg-[#F7F8FA]' : 'bg-white'}
                            >
                              <td className="p-2.5 font-semibold text-[#0F1111]">{m.label}</td>
                              {(d.comparisonProducts ?? []).map((p) => {
                                const val = p.values[m.id];
                                return (
                                  <td
                                    key={p.id}
                                    className={`p-2.5 border-l border-[#E7E9EC] text-center ${
                                      p.highlight ? 'bg-[#EFF8F9]/60' : ''
                                    }`}
                                  >
                                    {m.type === 'check' ? (
                                      val === 'check' ? (
                                        <Check
                                          className="w-4 h-4 text-[#067D62] mx-auto"
                                          aria-label="Included"
                                        />
                                      ) : (
                                        <span className="text-[#888C8C]">—</span>
                                      )
                                    ) : (
                                      <span className="text-[#333333]">{val || '—'}</span>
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
                )}

                {mod.type === 'premium_background_image_text' && (
                  <div className="relative overflow-hidden rounded-[2px]">
                    <PreviewImage
                      url={
                        isMobile
                          ? d.mobileImage?.url || d.primaryImage?.url
                          : d.primaryImage?.url
                      }
                      alt={d.primaryImage?.altText}
                      aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
                      placeholderLabel="1464 × 600 px Background Image"
                    />
                    <div
                      className={`${
                        isMobile
                          ? 'p-5'
                          : `absolute top-1/2 -translate-y-1/2 max-w-[44%] p-6 rounded-[3px] shadow-lg ${
                              d.overlayPosition === 'right'
                                ? 'right-8'
                                : d.overlayPosition === 'center'
                                  ? 'left-1/2 -translate-x-1/2 text-center'
                                  : 'left-8'
                            }`
                      } ${
                        (d.theme ?? 'dark') === 'dark'
                          ? 'bg-[#0F172A]/88 text-white'
                          : 'bg-white/94 text-[#0F1111] border border-[#D5D9D9]'
                      }`}
                    >
                      {d.subHeadline && (
                        <div className="text-[11px] font-mono uppercase tracking-wider opacity-80 mb-1">
                          {d.subHeadline}
                        </div>
                      )}
                      {d.headline && <h4 className="text-[20px] font-bold">{d.headline}</h4>}
                      {d.body && (
                        <div className="mt-2 text-[13px] leading-relaxed opacity-95">
                          {renderFormattedText(d.body)}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {mod.type === 'premium_full_image' && (
                  <div className="relative overflow-hidden rounded-[2px]">
                    <PreviewImage
                      url={
                        isMobile
                          ? d.mobileImage?.url || d.primaryImage?.url
                          : d.primaryImage?.url
                      }
                      alt={d.primaryImage?.altText}
                      aspectClass={isMobile ? 'aspect-[4/3]' : 'aspect-[1464/600]'}
                      placeholderLabel="1464 × 600 px Premium Banner"
                    />
                    {(d.headline || d.body) && (
                      <div className="bg-gradient-to-t from-black/80 via-black/45 to-transparent absolute inset-x-0 bottom-0 p-6 text-white">
                        {d.headline && <h4 className="text-[22px] font-bold">{d.headline}</h4>}
                        {d.body && <p className="mt-1 text-[14px] text-white/90">{d.body}</p>}
                      </div>
                    )}
                  </div>
                )}

                {mod.type === 'premium_full_video' && (
                  <div className="space-y-2.5">
                    <InteractiveVideoPreview
                      video={d.video}
                      aspectClass={isMobile ? 'aspect-[16/9]' : 'aspect-[1464/600]'}
                    />
                    {(d.headline || d.body) && (
                      <div className="px-1">
                        {d.headline && (
                          <h4 className="text-[18px] font-bold text-[#0F1111]">{d.headline}</h4>
                        )}
                        {d.body && <p className="mt-1 text-[13px] text-[#565959]">{d.body}</p>}
                      </div>
                    )}
                  </div>
                )}

                {mod.type === 'premium_video_with_text' && (
                  <div
                    className={`grid gap-6 items-center ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-12'
                    }`}
                  >
                    <div
                      className={
                        isMobile
                          ? ''
                          : d.mediaPosition === 'right'
                            ? 'col-span-6 order-2'
                            : 'col-span-6'
                      }
                    >
                      <InteractiveVideoPreview
                        video={d.video}
                        aspectClass="aspect-[4/3]"
                        placeholderLabel="800 × 600 px Video Poster"
                      />
                    </div>
                    <div
                      className={
                        isMobile
                          ? 'space-y-2'
                          : d.mediaPosition === 'right'
                            ? 'col-span-6 order-1 space-y-2.5'
                            : 'col-span-6 space-y-2.5'
                      }
                    >
                      {d.subHeadline && (
                        <div className="text-[11px] font-mono uppercase tracking-wide font-semibold text-[#007185]">
                          {d.subHeadline}
                        </div>
                      )}
                      {d.headline && (
                        <h4 className="text-[20px] font-bold text-[#0F1111]">{d.headline}</h4>
                      )}
                      <div className="text-[14px] text-[#333333] leading-relaxed">
                        {renderFormattedText(d.body)}
                      </div>
                    </div>
                  </div>
                )}

                {(mod.type === 'premium_single_image_text' ||
                  mod.type === 'premium_single_left_image' ||
                  mod.type === 'premium_single_right_image') && (() => {
                  const imgRight =
                    mod.type === 'premium_single_right_image' ||
                    (mod.type === 'premium_single_image_text' && d.mediaPosition === 'right');
                  return (
                    <div
                      className={`grid gap-7 items-center ${
                        isMobile ? 'grid-cols-1' : 'grid-cols-12'
                      }`}
                    >
                      <div
                        className={
                          isMobile
                            ? ''
                            : imgRight
                              ? 'col-span-6 order-2'
                              : 'col-span-6'
                        }
                      >
                        <PreviewImage
                          url={d.primaryImage?.url}
                          alt={d.primaryImage?.altText}
                          aspectClass="aspect-[4/3]"
                          placeholderLabel="800 × 600 px Feature Image"
                        />
                      </div>
                      <div
                        className={
                          isMobile
                            ? 'space-y-2'
                            : imgRight
                              ? 'col-span-6 order-1 space-y-2.5'
                              : 'col-span-6 space-y-2.5'
                        }
                      >
                        {d.subHeadline && (
                          <div className="text-[11px] font-mono uppercase tracking-wide font-semibold text-[#007185]">
                            {d.subHeadline}
                          </div>
                        )}
                        {d.headline && (
                          <h4 className="text-[20px] font-bold text-[#0F1111]">{d.headline}</h4>
                        )}
                        <div className="text-[14px] text-[#333333] leading-relaxed">
                          {renderFormattedText(d.body)}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {mod.type === 'premium_text' && (
                  <div
                    className={`rounded-[3px] px-6 py-8 sm:px-10 sm:py-10 ${
                      (d.theme ?? 'light') === 'dark'
                        ? 'bg-[#111827] text-white'
                        : 'bg-[#F7F8FA] text-[#0F1111] border border-[#E7E9EC]'
                    } ${
                      d.overlayPosition === 'left'
                        ? 'text-left'
                        : d.overlayPosition === 'right'
                          ? 'text-right'
                          : 'text-center'
                    }`}
                  >
                    <div
                      className={`max-w-3xl space-y-2.5 ${
                        d.overlayPosition === 'left'
                          ? ''
                          : d.overlayPosition === 'right'
                            ? 'ml-auto'
                            : 'mx-auto'
                      }`}
                    >
                      {d.subHeadline && (
                        <div
                          className={`text-[11px] font-mono uppercase tracking-widest font-semibold ${
                            (d.theme ?? 'light') === 'dark' ? 'text-[#2DD4BF]' : 'text-[#007185]'
                          }`}
                        >
                          {d.subHeadline}
                        </div>
                      )}
                      {d.headline && <h4 className="text-[22px] font-bold">{d.headline}</h4>}
                      <div
                        className={`text-[14px] leading-relaxed ${
                          (d.theme ?? 'light') === 'dark' ? 'text-[#D1D5DB]' : 'text-[#333333]'
                        }`}
                      >
                        {renderFormattedText(d.body)}
                      </div>
                    </div>
                  </div>
                )}

                {mod.type === 'premium_hotspot' && (
                  <InteractiveHotspotPreview module={mod} isMobile={isMobile} />
                )}

                {mod.type === 'premium_hotspot_2' && (
                  <InteractiveHotspot2Preview module={mod} isMobile={isMobile} />
                )}

                {mod.type === 'premium_navigation_carousel' && (
                  <InteractiveCarouselPreview module={mod} isMobile={isMobile} />
                )}

                {mod.type === 'premium_regimen_carousel' && (
                  <InteractiveRegimenCarouselPreview module={mod} isMobile={isMobile} />
                )}

                {mod.type === 'premium_simple_image_carousel' && (
                  <InteractiveSimpleImageCarouselPreview module={mod} isMobile={isMobile} />
                )}

                {mod.type === 'premium_video_image_carousel' && (
                  <InteractiveVideoImageCarouselPreview module={mod} isMobile={isMobile} />
                )}

                {mod.type === 'premium_qa' && <InteractivePremiumQA module={mod} />}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
