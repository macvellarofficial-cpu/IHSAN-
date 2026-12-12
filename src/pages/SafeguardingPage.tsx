import React from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Phone,
  Mail
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useI18n } from '../i18n/I18nContext';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem
} from '../components/common/MotionPrimitives';

interface SafeguardingPageProps {
  onOpenSafeguardingModal: () => void;
}

export const SafeguardingPage: React.FC<SafeguardingPageProps> = ({
  onOpenSafeguardingModal
}) => {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection yOffset={12} className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-semibold uppercase tracking-wider border border-[#F27D26]/30">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F27D26]" />
            {t.safeguardingPage.heroBadge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.safeguardingPage.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            {t.safeguardingPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* Main Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Urgent Action Callout */}
        <RevealSection yOffset={14} className="bg-[#F5F2EA] border-2 border-[#E6E2D3] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2 text-center md:text-start">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F27D26] text-white text-xs font-bold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5" />
              {t.safeguardingPage.whistleBadge}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1A3020]">
              {t.safeguardingPage.whistleTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed max-w-2xl">
              {t.safeguardingPage.whistleDesc}
            </p>
          </div>

          <motion.button
            id="safeguarding-report-btn"
            type="button"
            onClick={onOpenSafeguardingModal}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            className="px-6 py-3.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-colors shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{t.safeguardingPage.whistleCta}</span>
          </motion.button>
        </RevealSection>

        {/* 1. Core Safeguarding Principles */}
        <RevealSection yOffset={14} className="bg-[#FDFCF8] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] shadow-sm space-y-6">
          <h2 className="text-2xl font-extrabold text-[#1A3020]">
            {t.safeguardingPage.principlesTitle}
          </h2>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.safeguardingPage.principles.map((pr, idx) => (
              <StaggerItem
                key={idx}
                hoverLift
                className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2"
              >
                <span
                  className={`text-xs font-bold uppercase ${
                    idx === 0 ? 'text-[#F27D26]' : idx === 1 ? 'text-[#1A3020]' : 'text-[#5A5A40]'
                  }`}
                >
                  {pr.label}
                </span>
                <h3 className="text-sm font-bold text-[#1A3020]">{pr.title}</h3>
                <p className="text-xs text-[#5A5A40] leading-relaxed">{pr.desc}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </RevealSection>

        {/* 2. Code of Conduct */}
        <RevealSection yOffset={14} className="bg-[#F5F2EA] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] space-y-6">
          <h2 className="text-2xl font-extrabold text-[#1A3020]">
            {t.safeguardingPage.conductTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#5A5A40]">{t.safeguardingPage.conductIntro}</p>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4" staggerDelay={0.04}>
            {t.safeguardingPage.conductRules.map((rule, idx) => (
              <StaggerItem
                key={idx}
                className="flex items-start gap-3 p-3.5 bg-[#FDFCF8] rounded-xl border border-[#E6E2D3]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
                <span className="text-xs text-[#5A5A40] leading-relaxed">{rule}</span>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </RevealSection>

        {/* 3. Direct Contact with Safeguarding Lead */}
        <RevealSection yOffset={14} className="bg-[#1A3020] text-white rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#FDFCF8]">
            {t.safeguardingPage.leadTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#E6E2D3] leading-relaxed max-w-2xl font-light">
            {t.safeguardingPage.leadDesc}
          </p>
          <div className="flex flex-wrap gap-4 text-xs pt-2">
            <div className="flex items-center gap-2 bg-[#24422c] px-4 py-2 rounded-xl border border-[#F27D26]/30">
              <Phone className="w-4 h-4 text-[#F27D26]" />
              <span>
                {t.safeguardingPage.hotlineLabel}{' '}
                <strong dir="ltr">+256771034023</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 bg-[#24422c] px-4 py-2 rounded-xl border border-[#F27D26]/30">
              <Mail className="w-4 h-4 text-[#F27D26]" />
              <span>
                {t.safeguardingPage.emailLabel}{' '}
                <strong dir="ltr">safeguarding@albernathchildrensfoundation.org</strong>
              </span>
            </div>
          </div>
        </RevealSection>
      </section>
    </div>
  );
};
