import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Lock, ChevronRight } from 'lucide-react';
import { SiteSettings } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { EDITORIAL_EASE, RevealSection } from '../components/common/MotionPrimitives';

interface LegalPagesProps {
  initialTab?: string;
  siteSettings: SiteSettings;
  onNavigate?: (tab: string, meta?: any) => void;
}

const TAB_TO_ROUTE: Record<string, string> = {
  privacy: 'privacy-policy',
  terms: 'terms-of-use',
  refund: 'donation-policy',
  complaints: 'complaints-policy'
};

export const LegalPages: React.FC<LegalPagesProps> = ({
  initialTab = 'privacy',
  onNavigate
}) => {
  const { t, getHrefForRoute } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [activeLegalTab, setActiveLegalTab] = useState<string>(initialTab);

  useEffect(() => {
    setActiveLegalTab(initialTab);
  }, [initialTab]);

  const tabs = [
    { id: 'privacy', label: t.legalPage.tabs.privacy },
    { id: 'terms', label: t.legalPage.tabs.terms },
    { id: 'refund', label: t.legalPage.tabs.refund },
    { id: 'complaints', label: t.legalPage.tabs.complaints },
    { id: 'cookies', label: t.legalPage.tabs.cookies }
  ];

  const handleTabSelect = (tabId: string) => {
    setActiveLegalTab(tabId);
    const targetRoute = TAB_TO_ROUTE[tabId];
    if (targetRoute && onNavigate) {
      onNavigate(targetRoute);
    }
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-14 sm:py-16 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection yOffset={12} className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-semibold uppercase tracking-wider border border-[#F27D26]/30">
            <Lock className="w-3.5 h-3.5 text-[#F27D26]" />
            {t.legalPage.heroBadge}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.legalPage.heroTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#E6E2D3] max-w-xl mx-auto font-light">
            {t.legalPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* Main Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Tabs */}
          <RevealSection yOffset={12} className="lg:col-span-4 space-y-2">
            <div className="bg-[#FDFCF8] p-3 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-1">
              {tabs.map((tab) => {
                const routeTarget = TAB_TO_ROUTE[tab.id];
                const isSelected = activeLegalTab === tab.id;
                const sharedCls = `w-full text-start px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1A3020] text-[#FDFCF8] shadow-xs'
                    : 'text-[#5A5A40] hover:bg-[#F5F2EA] hover:text-[#1A3020]'
                }`;

                if (routeTarget) {
                  return (
                    <a
                      key={tab.id}
                      href={getHrefForRoute(routeTarget)}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          handleTabSelect(tab.id);
                        }
                      }}
                      className={sharedCls}
                    >
                      <span>{tab.label}</span>
                      <ChevronRight
                        className={`w-4 h-4 rtl:rotate-180 ${isSelected ? 'text-[#F27D26]' : 'text-[#5A5A40]'}`}
                      />
                    </a>
                  );
                }

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabSelect(tab.id)}
                    className={sharedCls}
                  >
                    <span>{tab.label}</span>
                    <ChevronRight
                      className={`w-4 h-4 rtl:rotate-180 ${isSelected ? 'text-[#F27D26]' : 'text-[#5A5A40]'}`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] text-xs text-[#5A5A40] space-y-2">
              <span className="font-bold text-[#1A3020] uppercase text-[11px]">
                {t.legalPage.inquiriesTitle}
              </span>
              <p>
                {t.legalPage.deskPrefix}{' '}
                <a
                  href="mailto:info@albernathchildrensfoundation.org"
                  dir="ltr"
                  className="text-[#1A3020] hover:text-[#F27D26] font-bold underline"
                >
                  info@albernathchildrensfoundation.org
                </a>
              </p>
              <p>{t.common.headquartersShort}</p>
            </div>
          </RevealSection>

          {/* Legal Document Content Area */}
          <RevealSection yOffset={12} delay={0.05} className="lg:col-span-8 bg-[#FDFCF8] p-6 sm:p-10 rounded-3xl border border-[#E6E2D3] shadow-sm space-y-6 text-[#5A5A40] text-xs sm:text-sm leading-relaxed">
            <AnimatePresence mode="wait" initial={false}>
            {activeLegalTab === 'privacy' && (
              <motion.div
                key="legal-privacy"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                className="space-y-4"
              >
                <h2 className="text-xl font-bold text-[#1A3020]">{t.legalPage.privacy.title}</h2>
                <p className="text-[#5A5A40]/80 text-xs">{t.legalPage.privacy.updated}</p>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">
                  {t.legalPage.privacy.s1Title}
                </h3>
                <p>{t.legalPage.privacy.s1Body}</p>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">
                  {t.legalPage.privacy.s2Title}
                </h3>
                <ul className="list-disc ps-5 space-y-1 text-xs">
                  {t.legalPage.privacy.s2Items.map((item, idx) => (
                    <li key={idx}>
                      <strong>{item.label}:</strong> {item.desc}
                    </li>
                  ))}
                </ul>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">
                  {t.legalPage.privacy.s3Title}
                </h3>
                <p>{t.legalPage.privacy.s3Body}</p>
              </motion.div>
            )}

            {activeLegalTab === 'terms' && (
              <motion.div
                key="legal-terms"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                className="space-y-4"
              >
                <h2 className="text-xl font-bold text-[#1A3020]">{t.legalPage.terms.title}</h2>
                <p className="text-[#5A5A40]/80 text-xs">{t.legalPage.terms.jurisdiction}</p>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">{t.legalPage.terms.s1Title}</h3>
                <p>{t.legalPage.terms.s1Body}</p>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">{t.legalPage.terms.s2Title}</h3>
                <p>{t.legalPage.terms.s2Body}</p>
              </motion.div>
            )}

            {activeLegalTab === 'refund' && (
              <motion.div
                key="legal-refund"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                className="space-y-4"
              >
                <h2 className="text-xl font-bold text-[#1A3020]">{t.legalPage.refund.title}</h2>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">{t.legalPage.refund.s1Title}</h3>
                <p>{t.legalPage.refund.s1Body}</p>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">{t.legalPage.refund.s2Title}</h3>
                <p>{t.legalPage.refund.s2Body}</p>

                <h3 className="text-sm font-bold text-[#1A3020] pt-2">{t.legalPage.refund.s3Title}</h3>
                <p>{t.legalPage.refund.s3Body}</p>
              </motion.div>
            )}

            {activeLegalTab === 'complaints' && (
              <motion.div
                key="legal-complaints"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                className="space-y-4"
              >
                <h2 className="text-xl font-bold text-[#1A3020]">
                  {t.legalPage.complaints.title}
                </h2>
                <p>{t.legalPage.complaints.intro}</p>
                <h3 className="text-sm font-bold text-[#1A3020] pt-2">
                  {t.legalPage.complaints.howTitle}
                </h3>
                <ul className="list-disc ps-5 space-y-1 text-xs">
                  {t.legalPage.complaints.items.map((item, idx) => (
                    <li key={idx}>
                      <strong>{item.label}:</strong> {item.desc}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {activeLegalTab === 'cookies' && (
              <motion.div
                key="legal-cookies"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
                className="space-y-4"
              >
                <h2 className="text-xl font-bold text-[#1A3020]">{t.legalPage.cookies.title}</h2>
                <p>{t.legalPage.cookies.body}</p>
              </motion.div>
            )}
            </AnimatePresence>
          </RevealSection>
        </div>
      </section>
    </div>
  );
};
