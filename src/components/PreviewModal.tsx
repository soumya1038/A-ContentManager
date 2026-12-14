import React, { useEffect, useState } from 'react';
import { Monitor, Smartphone, X } from 'lucide-react';
import { APlusProject } from '../types/aplus';
import { APlusPreviewRenderer } from './APlusPreviewRenderer';

interface PreviewModalProps {
  project: APlusProject | null;
  onClose: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ project, onClose }) => {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      {/* Top Preview Toolbar */}
      <div className="bg-[#232F3E] text-white px-5 py-3 flex items-center justify-between gap-4 border-b border-[#131921] shrink-0">
        <div className="min-w-0">
          <h2 id="preview-modal-title" className="text-[14px] font-bold truncate">
            Preview: {project.contentName || 'Untitled A+ Content'}
          </h2>
          <p className="text-[12px] text-[#D5DBDB]">
            {project.contentType} · {project.language} ·{' '}
            {device === 'desktop'
              ? project.contentType === 'Basic'
                ? 'Desktop (970 px)'
                : 'Desktop (1464 px)'
              : 'Mobile App (375 px)'}
          </p>
        </div>

        {/* Desktop / Mobile Switcher */}
        <div
          className="inline-flex items-center bg-[#131921] p-1 rounded-[4px] border border-[#3B4A5A]"
          role="group"
          aria-label="Preview viewport device"
        >
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold rounded-[3px] transition-colors ${
              device === 'desktop'
                ? 'bg-[#008296] text-white'
                : 'text-[#D5DBDB] hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold rounded-[3px] transition-colors ${
              device === 'mobile'
                ? 'bg-[#008296] text-white'
                : 'text-[#D5DBDB] hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            Mobile
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-[12px] font-semibold rounded-[3px]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          Close preview
        </button>
      </div>

      {/* Scrollable Preview Viewport */}
      <div className="flex-1 overflow-y-auto bg-[#EAEDED] p-4 sm:p-8 flex justify-center">
        <div
          className={`bg-white border border-[#D5D9D9] shadow-lg transition-all duration-200 h-fit ${
            device === 'mobile'
              ? 'w-[390px] rounded-[24px] border-[8px] border-[#1F2937] overflow-hidden'
              : project.contentType === 'Basic'
                ? 'w-full max-w-[1040px] rounded-[4px] overflow-hidden'
                : 'w-full max-w-[1464px] rounded-[4px] overflow-hidden'
          }`}
        >
          <APlusPreviewRenderer project={project} device={device} />
        </div>
      </div>
    </div>
  );
};
