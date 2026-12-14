import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Image as ImageIcon, Search, Trash2, Upload, X } from 'lucide-react';
import { AssetItem, ImageSlotValue } from '../types/aplus';
import { generateId } from '../utils/aplusLogic';

interface AssetLibraryModalProps {
  isOpen: boolean;
  assets: AssetItem[];
  mode: 'select' | 'manage';
  requiredDimensions?: string;
  initialAltText?: string;
  initialAssetId?: string;
  onAddAsset: (asset: AssetItem) => void;
  onDeleteAsset?: (assetId: string) => void;
  onSelectImage?: (slot: ImageSlotValue) => void;
  onClose: () => void;
}

export const AssetLibraryModal: React.FC<AssetLibraryModalProps> = ({
  isOpen,
  assets,
  mode,
  requiredDimensions,
  initialAltText = '',
  initialAssetId,
  onAddAsset,
  onDeleteAsset,
  onSelectImage,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'library' | 'upload'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(assets[0] ?? null);
  const [altText, setAltText] = useState<string>(initialAltText || assets[0]?.defaultAltText || '');
  const [uploadTags, setUploadTags] = useState<string>('Product Shot');
  const [uploadAlt, setUploadAlt] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const matched =
      (initialAssetId ? assets.find((a) => a.id === initialAssetId) : undefined) ??
      assets[0] ??
      null;
    setSelectedAsset(matched);
    setAltText((initialAltText || matched?.defaultAltText || '').slice(0, 100));
    setSearchQuery('');
    setSelectedTag('All');
    setActiveTab('library');
    setUploadError('');
  }, [isOpen, initialAssetId, initialAltText, assets]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    assets.forEach((a) => a.tags.forEach((t) => tagSet.add(t)));
    return ['All', ...Array.from(tagSet)];
  }, [assets]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((a) => {
      if (selectedTag !== 'All' && !a.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.defaultAltText.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [assets, searchQuery, selectedTag]);

  if (!isOpen) return null;

  const handleSelectAsset = (asset: AssetItem) => {
    setSelectedAsset(asset);
    setAltText(asset.defaultAltText.slice(0, 100));
  };

  const handleFileProcess = (file: File) => {
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image exceeds 5 MB upload limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new window.Image();
      img.onload = () => {
        const sizeKb = Math.round(file.size / 1024);
        const newAsset: AssetItem = {
          id: generateId('asset'),
          name: file.name,
          url: dataUrl,
          width: img.naturalWidth || 1000,
          height: img.naturalHeight || 1000,
          sizeLabel: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
          tags: uploadTags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          defaultAltText: (uploadAlt.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')).slice(
            0,
            100,
          ),
          uploadedAt: new Date().toISOString(),
          userUploaded: true,
        };
        onAddAsset(newAsset);
        setSelectedAsset(newAsset);
        setAltText(newAsset.defaultAltText);
        setUploadAlt('');
        setActiveTab('library');
      };
      img.onerror = () => setUploadError('Unable to decode image file.');
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmAdd = () => {
    if (!selectedAsset || !onSelectImage) return;
    onSelectImage({
      assetId: selectedAsset.id,
      url: selectedAsset.url,
      altText: altText.trim().slice(0, 100),
      width: selectedAsset.width,
      height: selectedAsset.height,
      fileName: selectedAsset.name,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-library-title"
    >
      <div className="bg-white border border-[#D5D9D9] rounded-[4px] w-full max-w-[1040px] max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between gap-4">
          <div>
            <h2 id="asset-library-title" className="text-[16px] font-bold text-[#0F1111]">
              {mode === 'select' ? 'Add Image from Asset Library' : 'Brand Asset Library'}
            </h2>
            {requiredDimensions && (
              <p className="text-[12px] text-[#565959] mt-0.5 font-mono">
                Recommended slot dimensions: {requiredDimensions}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Asset Library"
            className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#E3E6E6] rounded-[3px]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 bg-white border-b border-[#D5D9D9] flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`py-2.5 text-[13px] font-semibold border-b-2 transition-colors ${
              activeTab === 'library'
                ? 'border-[#008296] text-[#008296]'
                : 'border-transparent text-[#565959] hover:text-[#0F1111]'
            }`}
          >
            Choose from Asset Library ({assets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-2.5 text-[13px] font-semibold border-b-2 transition-colors inline-flex items-center gap-1.5 ${
              activeTab === 'upload'
                ? 'border-[#008296] text-[#008296]'
                : 'border-transparent text-[#565959] hover:text-[#0F1111]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Upload New Image
          </button>
        </div>

        {/* Modal Body */}
        {activeTab === 'library' ? (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
            {/* Left: Searchable Asset Grid */}
            <div className="flex-1 flex flex-col min-h-0 border-b md:border-b-0 md:border-r border-[#D5D9D9]">
              <div className="p-3.5 border-b border-[#E7E9EC] flex flex-wrap items-center gap-2.5 bg-[#FAFBFC]">
                <div className="relative flex-1 min-w-[200px]">
                  <Search
                    className="w-4 h-4 text-[#565959] absolute left-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search assets by filename, keyword, or tag"
                    aria-label="Search assets"
                    className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                  />
                </div>
                <select
                  aria-label="Filter assets by tag"
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="px-2.5 py-1.5 text-[13px] bg-white border border-[#D5D9D9] rounded-[3px]"
                >
                  {allTags.map((t) => (
                    <option key={t} value={t}>
                      {t === 'All' ? 'All tags' : t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredAssets.map((asset) => {
                  const isSelected = selectedAsset?.id === asset.id;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => handleSelectAsset(asset)}
                      className={`group text-left bg-white border rounded-[3px] overflow-hidden transition-all ${
                        isSelected
                          ? 'border-[#008296] ring-2 ring-[#008296]/30'
                          : 'border-[#D5D9D9] hover:border-[#888C8C]'
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-[#F0F2F2] overflow-hidden">
                        <img
                          src={asset.url}
                          alt={asset.defaultAltText}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#008296] text-white flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <div className="text-[12px] font-medium text-[#0F1111] truncate">
                          {asset.name}
                        </div>
                        <div className="mt-0.5 text-[11px] font-mono text-[#565959] tabular-nums">
                          {asset.width} × {asset.height} px · {asset.sizeLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredAssets.length === 0 && (
                  <div className="col-span-full py-10 text-center text-[13px] text-[#565959]">
                    No assets match &ldquo;{searchQuery}&rdquo;. Try uploading a new image.
                  </div>
                )}
              </div>
            </div>

            {/* Right: Selected Asset Inspector & Amazon Image Keywords Input */}
            <div className="w-full md:w-[320px] shrink-0 p-4 bg-[#FAFBFC] flex flex-col justify-between overflow-y-auto">
              {selectedAsset ? (
                <div className="space-y-4">
                  <div className="aspect-[4/3] bg-white border border-[#D5D9D9] rounded-[3px] overflow-hidden flex items-center justify-center">
                    <img
                      src={selectedAsset.url}
                      alt={altText || selectedAsset.defaultAltText}
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>

                  <div>
                    <div className="text-[13px] font-semibold text-[#0F1111] break-all">
                      {selectedAsset.name}
                    </div>
                    <div className="mt-1 text-[12px] font-mono text-[#565959] tabular-nums">
                      {selectedAsset.width} × {selectedAsset.height} px · {selectedAsset.sizeLabel}
                    </div>
                    <div className="mt-1 text-[12px] text-[#565959]">
                      Tags: {selectedAsset.tags.join(', ') || 'None'}
                    </div>
                    {mode === 'manage' && selectedAsset.userUploaded && onDeleteAsset && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteAsset(selectedAsset.id);
                          const remaining = assets.filter((a) => a.id !== selectedAsset.id);
                          setSelectedAsset(remaining[0] ?? null);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium text-[#BA0933] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-[3px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Remove uploaded asset
                      </button>
                    )}
                  </div>

                  {mode === 'select' && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="asset-image-keywords"
                          className="text-[12px] font-semibold text-[#0F1111]"
                        >
                          Image keywords (Alt text) <span className="text-[#BA0933]">*</span>
                        </label>
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            altText.length > 100 ? 'text-[#BA0933] font-semibold' : 'text-[#565959]'
                          }`}
                        >
                          {altText.length}/100
                        </span>
                      </div>
                      <textarea
                        id="asset-image-keywords"
                        rows={3}
                        maxLength={100}
                        value={altText}
                        onChange={(e) => setAltText(e.target.value)}
                        placeholder="Describe this image for screen readers and accessibility (max 100 characters)"
                        className="w-full px-2.5 py-2 text-[12px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                      />
                      <p className="mt-1 text-[11px] text-[#565959]">
                        Amazon requires descriptive Image Keywords on every A+ image slot.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-[13px] text-[#565959]">
                  <ImageIcon className="w-8 h-8 mx-auto text-[#888C8C] mb-2" aria-hidden="true" />
                  Select an image to view details
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Upload Tab */
          <div className="flex-1 p-6 overflow-y-auto">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileProcess(file);
              }}
              className={`border-2 border-dashed rounded-[4px] p-10 text-center transition-colors ${
                dragActive
                  ? 'border-[#008296] bg-[#EFF8F9]'
                  : 'border-[#AEB5B8] bg-[#FAFBFC] hover:border-[#008296]'
              }`}
            >
              <Upload className="w-8 h-8 mx-auto text-[#008296] mb-3" aria-hidden="true" />
              <p className="text-[14px] font-semibold text-[#0F1111]">
                Drag and drop an image here, or browse from your computer
              </p>
              <p className="mt-1 text-[12px] text-[#565959]">
                Supports RGB JPG, PNG, or WebP up to 5 MB. Natural dimensions are automatically
                verified.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileProcess(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 px-4 py-2 bg-white border border-[#888C8C] hover:bg-[#F0F2F2] text-[13px] font-medium text-[#0F1111] rounded-[3px]"
              >
                Choose image file
              </button>
              {uploadError && (
                <p className="mt-3 text-[12px] font-medium text-[#BA0933]">{uploadError}</p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="upload-default-alt"
                  className="block text-[12px] font-semibold text-[#0F1111] mb-1"
                >
                  Default Image Keywords (Alt text, max 100 chars)
                </label>
                <input
                  id="upload-default-alt"
                  type="text"
                  maxLength={100}
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  placeholder="e.g. Matte charcoal studio headphones on oak desk"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                />
              </div>
              <div>
                <label
                  htmlFor="upload-tags"
                  className="block text-[12px] font-semibold text-[#0F1111] mb-1"
                >
                  Asset tags (comma-separated)
                </label>
                <input
                  id="upload-tags"
                  type="text"
                  value={uploadTags}
                  onChange={(e) => setUploadTags(e.target.value)}
                  placeholder="Hero Banner, Headphones, Q4"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-[#F0F2F2] border-t border-[#D5D9D9] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-[13px] font-medium bg-white border border-[#888C8C] hover:bg-[#F7FAFA] rounded-[3px]"
          >
            {mode === 'select' ? 'Cancel' : 'Done'}
          </button>
          {mode === 'select' && (
            <button
              type="button"
              disabled={!selectedAsset || !altText.trim()}
              onClick={handleConfirmAdd}
              className="px-4 py-1.5 text-[13px] font-semibold bg-[#008296] hover:bg-[#006B7D] disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-[3px]"
            >
              Add image
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
