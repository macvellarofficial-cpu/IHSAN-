import React, { useState } from 'react';
import {
  Heart,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Send,
  Lock
} from 'lucide-react';
import { subscribeNewsletter } from '../../lib/storage';
import { SiteSettings } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface FooterProps {
  onNavigate: (tab: string, meta?: any) => void;
  onOpenDonate: () => void;
  onOpenSafeguarding: () => void;
  siteSettings: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenDonate,
  onOpenSafeguarding,
  siteSettings
}) => {
  const { t, getHrefForRoute } = useI18n();
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) return;
    subscribeNewsletter(emailInput);
    setSubscribed(true);
    setEmailInput('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  const renderAnchor = (tab: string, label: string, meta?: any, className?: string) => (
    <a
      href={getHrefForRoute(tab, undefined, meta)}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          onNavigate(tab, meta);
        }
      }}
      className={className}
    >
      {label}
    </a>
  );

  return (
    <footer className="bg-[#1A3020] text-[#E6E2D3] pt-16 pb-8 border-t-4 border-[#F27D26] bg-islamic-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Trust & Value Banner */}
        <div className="bg-[#2C4D35] rounded-3xl p-6 sm:p-8 mb-12 border border-[#E6E2D3]/20 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center lg:text-start max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A3020] text-[#F27D26] text-xs font-bold uppercase tracking-wider border border-[#E6E2D3]/20">
              <Heart className="w-3.5 h-3.5 fill-[#F27D26]" />
              {t.footer.spiritBadge}
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {t.footer.spiritHeadline}
            </h3>
            <p className="text-sm text-[#E6E2D3]/90 leading-relaxed">
              {t.footer.spiritQuote}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              id="footer-donate-cta-highlight"
              type="button"
              onClick={onOpenDonate}
              className="px-6 py-3 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-md transition-all transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              {t.footer.donateCta}
            </button>
            <button
              id="footer-safeguarding-quick-btn"
              type="button"
              onClick={onOpenSafeguarding}
              className="px-5 py-3 bg-[#1A3020] hover:bg-[#25422e] text-[#E6E2D3] border border-[#E6E2D3]/30 text-xs font-semibold uppercase tracking-wider rounded-full transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
              <span>{t.footer.safeguardingBtn}</span>
            </button>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10 pb-12 border-b border-[#E6E2D3]/20">
          {/* Col 1: Foundation Info & Registration */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center overflow-hidden shadow-xs shrink-0">
                <img
                  src="/assets/aistudio/albernath_photo_4434a759.png"
                  alt={t.header.logoAlt}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h4 className="font-bold text-lg text-white leading-none">
                  {t.common.brandFull}
                </h4>
                <p className="text-xs text-[#F27D26] mt-1 font-semibold uppercase tracking-wider">
                  {t.common.headquartersShort}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#E6E2D3]/80 leading-relaxed">
              {t.footer.taglineSummary}
            </p>

            {/* Official Registration Notice */}
            <div className="bg-[#142619] p-4 rounded-2xl border border-[#E6E2D3]/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F27D26]">
                <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
                <span className="uppercase tracking-wider">{t.footer.regulatoryTitle}</span>
              </div>
              <p className="text-[11px] text-[#E6E2D3] font-mono">
                {t.footer.registrationNo}{' '}
                <span className="text-[#F27D26] font-semibold">{siteSettings.ngoRegistrationNumber}</span>
              </p>
              <p className="text-[10px] text-[#E6E2D3]/70">
                {t.footer.foundedNote}
              </p>
            </div>
          </div>

          {/* Col 2: Core Programs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#F27D26] uppercase tracking-widest">
              {t.footer.colPrograms}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                {renderAnchor('programs', t.footer.programLinks.childProtection, { category: 'child_protection' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.education, { category: 'education' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.foodSecurity, { category: 'food_security' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.emergencyRelief, { category: 'emergency_relief' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.cleanWater, { category: 'clean_water' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.refugees, { category: 'refugees_displaced' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.communityHealth, { category: 'community_health' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('programs', t.footer.programLinks.winterEssentials, { category: 'winter_emergency' }, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Links & Transparency */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#F27D26] uppercase tracking-widest">
              {t.footer.colOrganisation}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                {renderAnchor('about', t.footer.orgLinks.aboutFounders, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('projects', t.footer.orgLinks.activeAppeals, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('where-we-work', t.footer.orgLinks.whereWeWork, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('transparency', t.footer.orgLinks.transparency, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('safeguarding', t.footer.orgLinks.safeguardingCharter, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('get-involved', t.footer.orgLinks.volunteerApp, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('get-involved', t.footer.orgLinks.partnerships, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
              <li>
                {renderAnchor('news-stories', t.footer.orgLinks.storiesNews, undefined, 'hover:text-[#F27D26] transition-colors text-[#E6E2D3]/90')}
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Newsletter */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-[#F27D26] uppercase tracking-widest">
              {t.footer.colContact}
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
                <span className="text-[#E6E2D3]/90">{t.common.headquartersShort}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#F27D26] shrink-0" />
                <a href="tel:+256771034023" dir="ltr" className="hover:text-white text-[#E6E2D3]/90 transition-colors">
                  +256771034023
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F27D26] shrink-0" />
                <a href="mailto:info@albernathchildrensfoundation.org" dir="ltr" className="hover:text-white text-[#E6E2D3]/90 transition-colors truncate">
                  info@albernathchildrensfoundation.org
                </a>
              </div>
            </div>

            {/* Newsletter Form */}
            <div className="pt-2">
              <p className="text-[11px] text-[#E6E2D3] mb-2 font-medium">
                {t.footer.newsletterLabel}
              </p>
              <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={t.footer.newsletterPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-[#142619] border border-[#E6E2D3]/30 rounded-xl text-white placeholder:text-[#E6E2D3]/50 focus:outline-hidden focus:border-[#F27D26]"
                  required
                />
                <button
                  type="submit"
                  className="p-2 bg-[#F27D26] hover:bg-[#d86c1e] text-white rounded-xl transition-colors shrink-0 cursor-pointer"
                  title={t.common.submit}
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {t.footer.newsletterSuccess}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Legal, Language Switcher & Disclaimers */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#E6E2D3]/70">
          <div className="text-center lg:text-start">
            <p>
              © {new Date().getFullYear()} {t.footer.copyrightPrefix} • {t.footer.copyrightSuffix}
            </p>
            <p className="text-[10px] text-[#E6E2D3]/50 mt-0.5">
              {t.footer.safeguardingDisclaimer}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <LanguageSwitcher variant="footer" />
            {renderAnchor('privacy-policy', t.footer.legalLinks.privacy, undefined, 'hover:text-[#F27D26]')}
            <span>•</span>
            {renderAnchor('terms-of-use', t.footer.legalLinks.terms, undefined, 'hover:text-[#F27D26]')}
            <span>•</span>
            {renderAnchor('donation-policy', t.footer.legalLinks.donation, undefined, 'hover:text-[#F27D26]')}
            <span>•</span>
            {renderAnchor('complaints-policy', t.footer.legalLinks.complaints, undefined, 'hover:text-[#F27D26]')}
            <span>•</span>
            {renderAnchor(
              'admin',
              t.footer.legalLinks.staffPortal,
              undefined,
              'text-[#F27D26] hover:text-white flex items-center gap-1 font-bold uppercase tracking-wider text-[11px]'
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
