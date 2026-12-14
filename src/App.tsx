import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { APlusProject, AssetItem, ContentType } from './types/aplus';
import { SEED_CATALOG_ASINS } from './data/seedData';
import {
  createNewProject,
  duplicateProject,
  loadAssetsFromStorage,
  loadProjectsFromStorage,
  saveAssetsToStorage,
  saveProjectsToStorage,
} from './utils/aplusLogic';
import { SellerCentralHeader } from './components/SellerCentralHeader';
import { ContentManagerDashboard } from './components/ContentManagerDashboard';
import { ContentTypeSelector } from './components/ContentTypeSelector';
import { ContentStudioEditor } from './components/ContentStudioEditor';
import { PreviewModal } from './components/PreviewModal';
import { AssetLibraryModal } from './components/AssetLibraryModal';
import { GuidelinesModal } from './components/GuidelinesModal';

export default function App() {
  const [projects, setProjects] = useState<APlusProject[]>(() => loadProjectsFromStorage());
  const [assets, setAssets] = useState<AssetItem[]>(() => loadAssetsFromStorage());
  const [screen, setScreen] = useState<'dashboard' | 'select-type' | 'editor'>('dashboard');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editorInitialStep, setEditorInitialStep] = useState<1 | 2 | 3>(1);
  const [previewProject, setPreviewProject] = useState<APlusProject | null>(null);
  const [assetManagerOpen, setAssetManagerOpen] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveProjectsToStorage(projects);
  }, [projects]);

  useEffect(() => {
    saveAssetsToStorage(assets);
  }, [assets]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeProject = projects.find((p) => p.id === editingProjectId) ?? null;

  const handleSelectContentType = (contentType: ContentType) => {
    const fresh = createNewProject(contentType);
    setProjects((prev) => [fresh, ...prev]);
    setEditingProjectId(fresh.id);
    setEditorInitialStep(1);
    setScreen('editor');
  };

  const handleEditProject = (projectId: string, initialStep: 1 | 2 | 3 = 1) => {
    setEditingProjectId(projectId);
    setEditorInitialStep(initialStep);
    setScreen('editor');
  };

  const handleSaveProject = (updated: APlusProject, message?: string) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? updated : p));
      }
      return [updated, ...prev];
    });
    if (message) {
      setToast(message);
    }
  };

  const handleDuplicateProject = (projectId: string) => {
    const source = projects.find((p) => p.id === projectId);
    if (!source) return;
    const dup = duplicateProject(source);
    setProjects((prev) => [dup, ...prev]);
    setToast(`Duplicated "${source.contentName}" as a Draft`);
  };

  const handleDeleteProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (editingProjectId === projectId) {
      setEditingProjectId(null);
      setScreen('dashboard');
    }
    if (target) {
      setToast(`Deleted "${target.contentName || 'Untitled A+ Content'}"`);
    }
  };

  const handleAddAsset = (asset: AssetItem) => {
    setAssets((prev) => [asset, ...prev]);
    setToast(`Uploaded "${asset.name}" to Brand Asset Library`);
  };

  const handleDeleteAsset = (assetId: string) => {
    const target = assets.find((a) => a.id === assetId);
    setAssets((prev) => prev.filter((a) => a.id !== assetId));
    if (target) {
      setToast(`Removed "${target.name}" from Brand Asset Library`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F6] text-[#0F1111] flex flex-col">
      <SellerCentralHeader
        activeScreen={screen}
        activeProjectName={activeProject?.contentName}
        onNavigateDashboard={() => setScreen('dashboard')}
        onStartCreate={() => setScreen('select-type')}
        onOpenAssetLibrary={() => setAssetManagerOpen(true)}
        onOpenGuidelines={() => setGuidelinesOpen(true)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0F1111] text-white px-4 py-2.5 rounded-[4px] shadow-xl flex items-center gap-2.5 text-[13px] border border-[#3B4A5A]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-[#9CA3AF] hover:text-white"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex-1">
        {screen === 'dashboard' && (
          <ContentManagerDashboard
            projects={projects}
            onCreateNew={() => setScreen('select-type')}
            onEditProject={handleEditProject}
            onPreviewProject={(proj) => setPreviewProject(proj)}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {screen === 'select-type' && (
          <ContentTypeSelector
            onSelectType={handleSelectContentType}
            onCancel={() => setScreen('dashboard')}
          />
        )}

        {screen === 'editor' && activeProject && (
          <ContentStudioEditor
            key={`${activeProject.id}-${editorInitialStep}`}
            project={activeProject}
            allProjects={projects}
            assets={assets}
            catalog={SEED_CATALOG_ASINS}
            initialStep={editorInitialStep}
            onSaveProject={handleSaveProject}
            onAddAsset={handleAddAsset}
            onOpenPreview={(proj) => setPreviewProject(proj)}
            onBackToManager={() => setScreen('dashboard')}
          />
        )}
      </div>

      {/* Interactive Desktop / Mobile Preview Modal */}
      <PreviewModal project={previewProject} onClose={() => setPreviewProject(null)} />

      {/* Brand Asset Library Manager Modal */}
      <AssetLibraryModal
        isOpen={assetManagerOpen}
        assets={assets}
        mode="manage"
        onAddAsset={handleAddAsset}
        onDeleteAsset={handleDeleteAsset}
        onClose={() => setAssetManagerOpen(false)}
      />

      {/* Amazon A+ Guidelines Reference Modal */}
      <GuidelinesModal isOpen={guidelinesOpen} onClose={() => setGuidelinesOpen(false)} />
    </div>
  );
}
