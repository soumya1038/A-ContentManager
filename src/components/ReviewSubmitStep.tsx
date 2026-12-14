import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Monitor,
  Send,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { APlusProject } from '../types/aplus';
import { formatSellerDate, validateProjectForSubmission } from '../utils/aplusLogic';
import { APlusPreviewRenderer } from './APlusPreviewRenderer';

interface ReviewSubmitStepProps {
  project: APlusProject;
  onGoToStep: (step: 1 | 2, moduleId?: string) => void;
  onSubmitForApproval: () => void;
  onSimulateModeration: (decision: 'Approved' | 'Not Approved', reason: string) => void;
}

export const ReviewSubmitStep: React.FC<ReviewSubmitStepProps> = ({
  project,
  onGoToStep,
  onSubmitForApproval,
  onSimulateModeration,
}) => {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [rejectionReason, setRejectionReason] = useState(
    'Remove unverified promotional language or missing image alt keywords before resubmitting.',
  );

  const issues = useMemo(() => validateProjectForSubmission(project), [project]);
  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Status Banner when In Review / Approved / Not Approved */}
      {project.status === 'In Review' && (
        <div className="p-4 bg-[#EFF8F9] border border-[#008296] rounded-[4px] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#008296] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-[14px] font-bold text-[#0F1111]">
                Submitted for Amazon A+ Content Approval
              </h3>
              <p className="mt-0.5 text-[13px] text-[#333333]">
                Submitted{' '}
                {project.submittedAt ? formatSellerDate(project.submittedAt) : 'just now'}. Amazon
                moderation review typically completes within 7 business days.
              </p>
            </div>
          </div>

          {/* Interactive Amazon Moderation Review Simulator */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#008296]/20">
            <span className="text-[12px] font-semibold text-[#565959] mr-1">
              Test review outcome:
            </span>
            <button
              type="button"
              onClick={() =>
                onSimulateModeration(
                  'Approved',
                  `Content passed Amazon A+ guidelines and is live on ${project.appliedAsins.length} ASIN(s).`,
                )
              }
              className="px-3 py-1.5 text-[12px] font-semibold bg-[#067D62] hover:bg-[#05634D] text-white rounded-[3px]"
            >
              Simulate Approval
            </button>
            <button
              type="button"
              onClick={() => onSimulateModeration('Not Approved', rejectionReason)}
              className="px-3 py-1.5 text-[12px] font-semibold bg-white border border-[#BA0933] text-[#BA0933] hover:bg-[#FEF2F2] rounded-[3px]"
            >
              Simulate Rejection
            </button>
          </div>
        </div>
      )}

      {project.status === 'Approved' && (
        <div className="p-4 bg-[#ECFDF5] border border-[#067D62] rounded-[4px] flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#067D62] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[13px] text-[#064E3B]">
            <p className="font-bold">Approved &amp; Published</p>
            <p className="mt-0.5">
              {project.moderationNote?.reason ||
                'This A+ content is approved and published on your applied ASINs.'}
            </p>
          </div>
        </div>
      )}

      {project.status === 'Not Approved' && (
        <div className="p-4 bg-[#FEF2F2] border border-[#BA0933] rounded-[4px] flex items-start gap-3">
          <XCircle className="w-5 h-5 text-[#BA0933] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[13px] text-[#7F1D1D]">
            <p className="font-bold">
              Not Approved — Action Required{' '}
              {project.moderationNote?.policyCode ? `(${project.moderationNote.policyCode})` : ''}
            </p>
            <p className="mt-0.5">{project.moderationNote?.reason}</p>
          </div>
        </div>
      )}

      {/* Top Row: Pre-Submission Summary & Compliance Validation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white border border-[#D5D9D9] rounded-[4px] overflow-hidden">
          <div className="px-4 py-3 bg-[#F0F2F2] border-b border-[#D5D9D9] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#008296]" aria-hidden="true" />
              <h2 className="text-[14px] font-bold text-[#0F1111]">
                Amazon A+ Policy &amp; Completeness Check
              </h2>
            </div>
            <span className="text-[12px] font-mono tabular-nums text-[#565959]">
              {errors.length} error{errors.length === 1 ? '' : 's'} · {warnings.length} warning
              {warnings.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="p-4 space-y-2.5">
            {issues.length === 0 ? (
              <div className="flex items-center gap-2.5 text-[13px] text-[#067D62] font-medium py-1">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                All required fields, image keywords, ASINs, and A+ copy guidelines passed validation.
              </div>
            ) : (
              issues.map((issue) => (
                <div
                  key={issue.id}
                  className={`p-3 rounded-[3px] border text-[12px] flex items-start justify-between gap-3 ${
                    issue.severity === 'error'
                      ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                      : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {issue.severity === 'error' ? (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      {issue.moduleTitle && (
                        <div className="font-bold">{issue.moduleTitle}</div>
                      )}
                      <div>{issue.message}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onGoToStep(issue.id === 'warn-no-asins' ? 2 : 1, issue.moduleId)
                    }
                    className="text-[12px] font-semibold underline whitespace-nowrap shrink-0"
                  >
                    Fix
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#D5D9D9] rounded-[4px] p-4 flex flex-col justify-between gap-4">
          <div className="space-y-2.5 text-[13px]">
            <h2 className="text-[14px] font-bold text-[#0F1111]">Submission summary</h2>
            <dl className="grid grid-cols-2 gap-y-2 text-[13px]">
              <dt className="text-[#565959]">Content name</dt>
              <dd className="font-semibold text-[#0F1111] truncate">
                {project.contentName || 'Untitled'}
              </dd>
              <dt className="text-[#565959]">Content type</dt>
              <dd className="text-[#0F1111]">{project.contentType}</dd>
              <dt className="text-[#565959]">Language</dt>
              <dd className="text-[#0F1111]">{project.language}</dd>
              <dt className="text-[#565959]">Modules</dt>
              <dd className="font-mono tabular-nums text-[#0F1111]">{project.modules.length}</dd>
              <dt className="text-[#565959]">Applied ASINs</dt>
              <dd className="font-mono tabular-nums text-[#0F1111]">
                {project.appliedAsins.length}{' '}
                <button
                  type="button"
                  onClick={() => onGoToStep(2)}
                  className="ml-1 font-sans text-[12px] text-[#007185] hover:underline"
                >
                  Edit
                </button>
              </dd>
            </dl>
          </div>

          <div className="pt-3 border-t border-[#E7E9EC] space-y-2">
            {project.status === 'In Review' && (
              <div>
                <label
                  htmlFor="sim-reject-reason"
                  className="block text-[11px] font-semibold text-[#565959] mb-1"
                >
                  Optional rejection note for review simulator
                </label>
                <input
                  id="sim-reject-reason"
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12px] border border-[#D5D9D9] rounded-[3px]"
                />
              </div>
            )}

            <button
              type="button"
              disabled={errors.length > 0}
              onClick={onSubmitForApproval}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#008296] hover:bg-[#006B7D] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[13px] font-semibold rounded-[3px] transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {project.status === 'In Review'
                ? 'Resubmit for approval'
                : 'Submit for approval'}
            </button>
            {errors.length > 0 && (
              <p className="text-[11px] text-[#BA0933] text-center">
                Resolve {errors.length} blocking error{errors.length === 1 ? '' : 's'} above to
                enable submission.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Rendered Final Preview Card */}
      <section className="bg-white border border-[#D5D9D9] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F0F2F2] border-b border-[#D5D9D9] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-bold text-[#0F1111]">
              Final Product Detail Page Preview
            </h2>
            <p className="text-[12px] text-[#565959]">
              Verify desktop and mobile layouts, interactive tabs, hotspots, and typography before
              submitting.
            </p>
          </div>

          <div className="inline-flex items-center bg-white p-1 rounded-[3px] border border-[#D5D9D9]">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-semibold rounded-[2px] ${
                device === 'desktop'
                  ? 'bg-[#008296] text-white'
                  : 'text-[#565959] hover:text-[#0F1111]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-semibold rounded-[2px] ${
                device === 'mobile'
                  ? 'bg-[#008296] text-white'
                  : 'text-[#565959] hover:text-[#0F1111]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              Mobile
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 bg-[#EAEDED] flex justify-center">
          <div
            className={`bg-white border border-[#D5D9D9] shadow-sm transition-all ${
              device === 'mobile'
                ? 'w-[390px] rounded-[20px] border-[6px] border-[#1F2937] overflow-hidden'
                : 'w-full'
            }`}
          >
            <APlusPreviewRenderer project={project} device={device} />
          </div>
        </div>
      </section>
    </div>
  );
};
