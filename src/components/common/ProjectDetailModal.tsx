import React, { useState } from 'react';
import {
  X,
  MapPin,
  ShieldCheck,
  Heart,
  Share2,
  Check,
  AlertCircle,
  Calendar,
  Users,
  Target
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Project, CurrencyCode } from '../../types';
import { formatCurrency } from '../../lib/storage';
import { AnimatedProgressBar } from './AnimatedProgressBar';
import { useI18n } from '../../i18n/I18nContext';
import {
  AnimatedCounter,
  AnimatedModalShell,
  useCachedModalValue
} from './MotionPrimitives';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  currency: CurrencyCode;
  onOpenDonateForProject: (projectName: string) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  currency,
  onOpenDonateForProject,
}) => {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const displayProject = useCachedModalValue(project);
  const [copiedLink, setCopiedLink] = useState(false);

  const percentRaised = displayProject
    ? Math.min(100, Math.round((displayProject.amountRaised / (displayProject.amountRequired || 1)) * 100))
    : 0;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://albernathchildrensfoundation.org/projects';
  const shareText = displayProject
    ? `${displayProject.title} — Albernath Children's Foundation: ${shareUrl}`
    : '';

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <AnimatedModalShell
      isOpen={Boolean(project)}
      onClose={onClose}
      ariaLabel={displayProject?.title}
      maxWidthClass="max-w-3xl"
      overlayClassName="!bg-[#1A3020]/75 backdrop-blur-xs p-4 sm:p-6"
    >
      {displayProject && (
      <div className="bg-[#FDFCF8] w-full rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative max-h-[90vh] flex flex-col">

        {/* Modal Header & Hero Image */}
        <div className="relative h-56 sm:h-64 shrink-0 overflow-hidden">
          <img
            src={displayProject.heroImage}
            alt={displayProject.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A3020] via-[#1A3020]/40 to-transparent"></div>

          <button
            id="project-detail-close-btn"
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute top-4 end-4 z-10 bg-[#1A3020]/60 hover:bg-[#1A3020] text-[#FDFCF8] p-2 rounded-full backdrop-blur-xs transition-colors cursor-pointer border border-[#E6E2D3]/30"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 start-4 end-4 text-[#FDFCF8]">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {displayProject.urgentAppeal && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F27D26] text-white text-[11px] font-extrabold uppercase tracking-wider">
                  {t.modals.projectDetail.urgentBadge}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-[#1A3020]/90 border border-[#E6E2D3]/40 text-[#E6E2D3] text-[11px] font-semibold uppercase">
                {displayProject.status.replace('_', ' ')}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#F27D26]">
                <MapPin className="w-3.5 h-3.5" />
                {displayProject.location}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FDFCF8] leading-tight">
              {displayProject.title}
            </h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {/* Funding Progress */}
          <div className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-[#5A5A40]">{t.modals.projectDetail.raisedLabel} </span>
                <strong className="text-base text-[#1A3020] font-bold">
                  {formatCurrency(displayProject.amountRaised, currency)}
                </strong>
              </div>
              <div className="text-end">
                <span className="text-[#5A5A40]">{t.modals.projectDetail.goalLabel} </span>
                <strong className="text-sm text-[#1A3020] font-bold">
                  {formatCurrency(displayProject.amountRequired, currency)}
                </strong>
              </div>
            </div>

            <AnimatedProgressBar
              percentage={percentRaised}
              heightClass="h-3"
              trackBgClass="bg-[#E6E2D3]"
              barColorClass="bg-[#F27D26]"
              duration={1.0}
              delay={0.05}
            />

            <div className="flex items-center justify-between text-[11px] text-[#5A5A40] font-medium">
              <span>
                <AnimatedCounter value={`${percentRaised}%`} duration={0.85} />
                {t.modals.projectDetail.fundedSuffix.replace(/^%/, '')}
              </span>
              <span>{displayProject.verifiedData ? t.modals.projectDetail.verifiedMetrics : t.modals.projectDetail.projectedTarget}</span>
            </div>
          </div>

          {/* Situation */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A3020] flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-[#F27D26]" />
              {t.modals.projectDetail.situationTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#1A3020] leading-relaxed bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3]">
              {displayProject.situation}
            </p>
          </div>

          {/* Objective */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A3020] flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#1A3020]" />
              {t.modals.projectDetail.objectiveTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
              {displayProject.objective}
            </p>
          </div>

          {/* Activities */}
          {displayProject.plannedActivities && displayProject.plannedActivities.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A3020]">
                {t.modals.projectDetail.activitiesTitle}
              </h3>
              <ul className="space-y-2">
                {displayProject.plannedActivities.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#5A5A40]">
                    <span className="w-5 h-5 rounded-full bg-[#F5F2EA] text-[#1A3020] border border-[#E6E2D3] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      ✓
                    </span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Target Beneficiaries & Verification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1A3020] mb-1">
                <Users className="w-4 h-4 text-[#F27D26]" />
                <span>{t.modals.projectDetail.beneficiariesTitle}</span>
              </div>
              <p className="text-xs text-[#1A3020] font-semibold">{displayProject.targetBeneficiaries}</p>
              {displayProject.targetBeneficiariesNote && (
                <p className="text-[11px] text-[#5A5A40] mt-1">{displayProject.targetBeneficiariesNote}</p>
              )}
            </div>

            <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1A3020] mb-1">
                <ShieldCheck className="w-4 h-4 text-[#1A3020]" />
                <span>{t.modals.projectDetail.verificationTitle}</span>
              </div>
              <p className="text-[11px] text-[#5A5A40] leading-tight">
                {t.modals.projectDetail.verificationDesc}
              </p>
            </div>
          </div>

          {/* Field Updates */}
          {displayProject.updates && displayProject.updates.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-[#E6E2D3]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#1A3020] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#F27D26]" />
                {t.modals.projectDetail.updatesTitle}
              </h3>
              <div className="space-y-3">
                {displayProject.updates.map((update, idx) => (
                  <div key={idx} className="p-3.5 bg-[#F5F2EA] rounded-2xl border-s-4 border-[#F27D26] border-y border-e border-[#E6E2D3] text-xs space-y-1">
                    <div className="flex items-center justify-between text-[#5A5A40] font-mono text-[11px]">
                      <span>{update.date}</span>
                      <span className="text-[#1A3020] font-bold">{t.modals.projectDetail.fieldDispatch}</span>
                    </div>
                    <h4 className="font-bold text-[#1A3020]">{update.title}</h4>
                    <p className="text-[#5A5A40] leading-relaxed">{update.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Share Section */}
          <div className="pt-3 border-t border-[#E6E2D3] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[#1A3020] flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-[#F27D26]" />
              {t.modals.projectDetail.shareLabel}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] rounded-xl font-semibold transition-colors text-xs"
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] rounded-xl font-semibold transition-colors text-xs"
              >
                X (Twitter)
              </a>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="px-3 py-1.5 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] border border-[#E6E2D3] rounded-xl font-semibold transition-colors text-xs flex items-center gap-1 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#1A3020]" /> : null}
                <span>{copiedLink ? t.modals.projectDetail.linkCopied : t.modals.projectDetail.copyLink}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F5F2EA] border-t border-[#E6E2D3] flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-[#E6E2D3] hover:bg-[#d8d3c2] text-[#1A3020] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            {t.common.close}
          </button>

          <motion.button
            id="project-detail-modal-donate-btn"
            onClick={() => {
              onClose();
              onOpenDonateForProject(displayProject.title);
            }}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            className="px-6 py-2.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Heart className="w-4 h-4 fill-white" />
            <span>{t.modals.projectDetail.donateProjectBtn}</span>
          </motion.button>
        </div>

      </div>
      )}
    </AnimatedModalShell>
  );
};

