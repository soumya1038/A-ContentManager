import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileEdit,
  FileText,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  APlusProject,
  ContentStatus,
  ContentType,
  MarketplaceLanguage,
} from '../types/aplus';
import {
  DashboardFilterOptions,
  filterAndSortProjects,
  formatSellerDate,
} from '../utils/aplusLogic';

interface ContentManagerDashboardProps {
  projects: APlusProject[];
  onCreateNew: () => void;
  onEditProject: (projectId: string, initialStep?: 1 | 2 | 3) => void;
  onPreviewProject: (project: APlusProject) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
}

const LANGUAGES: Array<MarketplaceLanguage | 'All'> = [
  'All',
  'English (United States)',
  'Spanish (United States)',
  'English (United Kingdom)',
  'German (Germany)',
  'French (France)',
  'Japanese (Japan)',
];

const CONTENT_TYPES: Array<ContentType | 'All'> = ['All', 'Basic', 'Brand Story', 'Premium A+'];

const STATUSES: Array<ContentStatus | 'All'> = [
  'All',
  'Approved',
  'Draft',
  'In Review',
  'Not Approved',
  'Suspended',
];

export const ContentManagerDashboard: React.FC<ContentManagerDashboardProps> = ({
  projects,
  onCreateNew,
  onEditProject,
  onPreviewProject,
  onDuplicateProject,
  onDeleteProject,
}) => {
  const [filters, setFilters] = useState<DashboardFilterOptions>({
    query: '',
    contentType: 'All',
    language: 'All',
    status: 'All',
    sortBy: 'modified_desc',
  });

  const [pendingDelete, setPendingDelete] = useState<APlusProject | null>(null);

  const filteredProjects = useMemo(
    () => filterAndSortProjects(projects, filters),
    [projects, filters],
  );

  const counts = useMemo(() => {
    return {
      total: projects.length,
      approved: projects.filter((p) => p.status === 'Approved').length,
      inReview: projects.filter((p) => p.status === 'In Review').length,
      draft: projects.filter((p) => p.status === 'Draft').length,
      notApproved: projects.filter((p) => p.status === 'Not Approved').length,
    };
  }, [projects]);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.contentType !== 'All' ||
    filters.language !== 'All' ||
    filters.status !== 'All';

  const resetFilters = () =>
    setFilters({
      query: '',
      contentType: 'All',
      language: 'All',
      status: 'All',
      sortBy: 'modified_desc',
    });

  const renderStatus = (status: ContentStatus) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#067D62]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            Approved
          </span>
        );
      case 'In Review':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#007185]">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            In Review
          </span>
        );
      case 'Not Approved':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#BA0933]">
            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            Not Approved
          </span>
        );
      case 'Suspended':
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C45500]">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            Suspended
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#565959]">
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            Draft
          </span>
        );
    }
  };

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      {/* Page Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#D5D9D9]">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#0F1111] leading-tight">
            A+ Content Manager
          </h1>
          <p className="mt-1 text-[13px] text-[#565959] max-w-2xl">
            Showcase your brand story and product features with rich images, comparison charts, and
            formatted modules across your Amazon catalog.
          </p>
        </div>
      </div>

      {/* Concise Catalog Status Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-[#D5D9D9] border border-[#D5D9D9] rounded-[3px] overflow-hidden mt-5">
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, status: 'All' }))}
          className={`bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7FAFA] ${
            filters.status === 'All' ? 'ring-2 ring-inset ring-[#008296]' : ''
          }`}
        >
          <div className="text-[12px] text-[#565959]">Total content</div>
          <div className="mt-0.5 text-[20px] font-bold text-[#0F1111] tabular-nums">
            {counts.total}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, status: 'Approved' }))}
          className={`bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7FAFA] ${
            filters.status === 'Approved' ? 'ring-2 ring-inset ring-[#008296]' : ''
          }`}
        >
          <div className="text-[12px] text-[#565959]">Approved</div>
          <div className="mt-0.5 text-[20px] font-bold text-[#067D62] tabular-nums">
            {counts.approved}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, status: 'In Review' }))}
          className={`bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7FAFA] ${
            filters.status === 'In Review' ? 'ring-2 ring-inset ring-[#008296]' : ''
          }`}
        >
          <div className="text-[12px] text-[#565959]">In Review</div>
          <div className="mt-0.5 text-[20px] font-bold text-[#007185] tabular-nums">
            {counts.inReview}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, status: 'Draft' }))}
          className={`bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7FAFA] ${
            filters.status === 'Draft' ? 'ring-2 ring-inset ring-[#008296]' : ''
          }`}
        >
          <div className="text-[12px] text-[#565959]">Drafts</div>
          <div className="mt-0.5 text-[20px] font-bold text-[#0F1111] tabular-nums">
            {counts.draft}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, status: 'Not Approved' }))}
          className={`col-span-2 sm:col-span-1 bg-white px-4 py-3 text-left transition-colors hover:bg-[#F7FAFA] ${
            filters.status === 'Not Approved' ? 'ring-2 ring-inset ring-[#008296]' : ''
          }`}
        >
          <div className="text-[12px] text-[#565959]">Not Approved</div>
          <div className="mt-0.5 text-[20px] font-bold text-[#BA0933] tabular-nums">
            {counts.notApproved}
          </div>
        </button>
      </div>

      {/* Main Content Table Card */}
      <section className="mt-5 bg-white border border-[#D5D9D9] rounded-[3px]">
        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-[#D5D9D9] flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search
              className="w-4 h-4 text-[#565959] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search by content name or ASIN"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search by content name or ASIN (e.g. B0D7K9X1M2)"
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-[#888C8C] rounded-[3px] focus:outline-none focus:border-[#008296] focus:ring-2 focus:ring-[#008296]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by content type"
              value={filters.contentType}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  contentType: e.target.value as ContentType | 'All',
                }))
              }
              className="px-2.5 py-2 text-[13px] bg-[#F7F8FA] border border-[#D5D9D9] rounded-[3px] text-[#0F1111] focus:outline-none focus:border-[#008296]"
            >
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All content types' : t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by language"
              value={filters.language}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  language: e.target.value as MarketplaceLanguage | 'All',
                }))
              }
              className="px-2.5 py-2 text-[13px] bg-[#F7F8FA] border border-[#D5D9D9] rounded-[3px] text-[#0F1111] focus:outline-none focus:border-[#008296]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === 'All' ? 'All languages' : lang}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  status: e.target.value as ContentStatus | 'All',
                }))
              }
              className="px-2.5 py-2 text-[13px] bg-[#F7F8FA] border border-[#D5D9D9] rounded-[3px] text-[#0F1111] focus:outline-none focus:border-[#008296]"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All statuses' : s}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort content list"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sortBy: e.target.value as DashboardFilterOptions['sortBy'],
                }))
              }
              className="px-2.5 py-2 text-[13px] bg-[#F7F8FA] border border-[#D5D9D9] rounded-[3px] text-[#0F1111] focus:outline-none focus:border-[#008296]"
            >
              <option value="modified_desc">Last modified (newest)</option>
              <option value="modified_asc">Last modified (oldest)</option>
              <option value="name_asc">Content name (A–Z)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-2 text-[13px] font-medium text-[#007185] hover:underline whitespace-nowrap"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Table Header & Rows */}
        {filteredProjects.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-[15px] font-semibold text-[#0F1111]">
              {hasActiveFilters
                ? 'No A+ content matches your search or filter criteria'
                : 'No A+ content projects yet'}
            </p>
            <p className="mt-1 text-[13px] text-[#565959]">
              {hasActiveFilters
                ? 'Try clearing filters or searching for a different content name or ASIN.'
                : 'Start creating rich Basic, Brand Story, or Premium A+ content for your catalog.'}
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 text-[13px] font-medium border border-[#888C8C] rounded-[3px] bg-white hover:bg-[#F7FAFA]"
                >
                  Reset filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="px-4 py-2 text-[13px] font-semibold bg-[#008296] hover:bg-[#006B7D] text-white rounded-[3px]"
                >
                  Start creating A+ content
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Card List (< 768px) */}
            <div className="md:hidden divide-y divide-[#E7E9EC]">
              {filteredProjects.map((project) => (
                <div key={project.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onEditProject(project.id, 1)}
                      className="text-left text-[14px] font-semibold text-[#007185] hover:underline leading-snug"
                    >
                      {project.contentName || 'Untitled A+ Content'}
                    </button>
                    <div className="shrink-0">{renderStatus(project.status)}</div>
                  </div>
                  <div className="text-[12px] text-[#565959] flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span>{project.contentType}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {project.modules.length}{' '}
                      {project.modules.length === 1 ? 'module' : 'modules'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onEditProject(project.id, 2)}
                      className="text-[#007185] font-medium"
                    >
                      {project.appliedAsins.length} ASINs
                    </button>
                  </div>
                  {project.status === 'Not Approved' && project.moderationNote && (
                    <div className="p-2 bg-[#FEF2F2] border border-[#FECACA] rounded-[3px] text-[12px] text-[#991B1B]">
                      <span className="font-semibold">
                        Moderation feedback ({project.moderationNote.policyCode}):
                      </span>{' '}
                      {project.moderationNote.reason}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[#565959] tabular-nums">
                      {formatSellerDate(project.lastModified)}
                    </span>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditProject(project.id, 1)}
                        className="px-2.5 py-1.5 text-[12px] font-medium text-[#0F1111] bg-white border border-[#D5D9D9] rounded-[3px]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onPreviewProject(project)}
                        className="px-2.5 py-1.5 text-[12px] font-medium text-[#0F1111] bg-white border border-[#D5D9D9] rounded-[3px]"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateProject(project.id)}
                        aria-label={`Duplicate ${project.contentName}`}
                        title="Duplicate content"
                        className="p-1.5 text-[#565959] bg-white border border-[#D5D9D9] rounded-[3px]"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(project)}
                        aria-label={`Delete ${project.contentName}`}
                        title="Delete content"
                        className="p-1.5 text-[#565959] hover:text-[#BA0933] bg-white border border-[#D5D9D9] rounded-[3px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Data Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F0F2F2] border-b border-[#D5D9D9] text-[12px] font-semibold text-[#0F1111]">
                  <th className="py-2.5 px-4">Content name</th>
                  <th className="py-2.5 px-3">Content type</th>
                  <th className="py-2.5 px-3">Language</th>
                  <th className="py-2.5 px-3">ASINs</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Last modified</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E9EC] text-[13px]">
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-[#F7FAFA] transition-colors align-top"
                  >
                    <td className="py-3.5 px-4 max-w-[340px]">
                      <button
                        type="button"
                        onClick={() => onEditProject(project.id, 1)}
                        className="text-left font-semibold text-[#007185] hover:text-[#C7511F] hover:underline leading-snug"
                      >
                        {project.contentName || 'Untitled A+ Content'}
                      </button>
                      <div className="mt-1 text-[12px] text-[#565959] tabular-nums">
                        {project.modules.length}{' '}
                        {project.modules.length === 1 ? 'module' : 'modules'}
                      </div>
                      {project.status === 'Not Approved' && project.moderationNote && (
                        <div className="mt-2 p-2 bg-[#FEF2F2] border border-[#FECACA] rounded-[3px] text-[12px] text-[#991B1B]">
                          <span className="font-semibold">
                            Moderation feedback ({project.moderationNote.policyCode}):
                          </span>{' '}
                          {project.moderationNote.reason}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap text-[#0F1111]">
                      {project.contentType}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap text-[#565959]">
                      {project.language}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEditProject(project.id, 2)}
                        className="text-[#007185] hover:underline font-medium tabular-nums"
                        aria-label={`Manage applied ASINs for ${project.contentName}`}
                      >
                        {project.appliedAsins.length} applied
                      </button>
                      {project.appliedAsins.length > 0 && (
                        <div className="mt-0.5 font-mono text-[11px] text-[#565959] truncate max-w-[160px]">
                          {project.appliedAsins.slice(0, 2).join(', ')}
                          {project.appliedAsins.length > 2
                            ? ` +${project.appliedAsins.length - 2}`
                            : ''}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {renderStatus(project.status)}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap text-[#565959] tabular-nums text-[12px]">
                      {formatSellerDate(project.lastModified)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditProject(project.id, 1)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium text-[#0F1111] bg-white border border-[#D5D9D9] hover:bg-[#F0F2F2] rounded-[3px]"
                          aria-label={`Edit ${project.contentName}`}
                        >
                          <FileEdit className="w-3.5 h-3.5 text-[#565959]" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewProject(project)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium text-[#0F1111] bg-white border border-[#D5D9D9] hover:bg-[#F0F2F2] rounded-[3px]"
                          aria-label={`Preview ${project.contentName}`}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#565959]" aria-hidden="true" />
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateProject(project.id)}
                          className="p-1.5 text-[#565959] hover:text-[#0F1111] hover:bg-[#F0F2F2] rounded-[3px] border border-transparent hover:border-[#D5D9D9]"
                          title="Duplicate content"
                          aria-label={`Duplicate ${project.contentName}`}
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(project)}
                          className="p-1.5 text-[#565959] hover:text-[#BA0933] hover:bg-[#FEF2F2] rounded-[3px] border border-transparent hover:border-[#FECACA]"
                          title="Delete content"
                          aria-label={`Delete ${project.contentName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}

        {/* Footer Count */}
        <div className="px-4 py-2.5 bg-[#FAFBFC] border-t border-[#D5D9D9] flex items-center justify-between text-[12px] text-[#565959]">
          <span className="tabular-nums">
            Showing {filteredProjects.length} of {projects.length} A+ content items
          </span>
          <span>Standard moderation SLA: up to 7 business days</span>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="bg-white border border-[#D5D9D9] rounded-[4px] max-w-md w-full shadow-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F0F2F2] border-b border-[#D5D9D9]">
              <h2 id="delete-modal-title" className="text-[15px] font-bold text-[#0F1111]">
                Delete A+ Content
              </h2>
            </div>
            <div className="p-5 text-[13px] text-[#0F1111] space-y-2">
              <p>
                Are you sure you want to permanently delete{' '}
                <strong className="font-semibold">{pendingDelete.contentName}</strong>?
              </p>
              {pendingDelete.appliedAsins.length > 0 && (
                <p className="text-[#BA0933] text-[12px]">
                  This content is currently associated with {pendingDelete.appliedAsins.length}{' '}
                  applied ASIN(s) and will be removed from those detail pages.
                </p>
              )}
            </div>
            <div className="px-5 py-3 bg-[#FAFBFC] border-t border-[#D5D9D9] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-3.5 py-1.5 text-[13px] font-medium bg-white border border-[#888C8C] hover:bg-[#F7FAFA] rounded-[3px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProject(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="px-3.5 py-1.5 text-[13px] font-semibold bg-[#BA0933] hover:bg-[#99072A] text-white rounded-[3px]"
              >
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
