import React, { useState } from 'react';
import {
  Heart,
  Menu,
  X,
  Phone,
  Globe,
  ShieldCheck,
  Lock,
  ChevronDown,
  MapPin
} from 'lucide-react';
import { CurrencyCode, SiteSettings } from '../../types';
import { CURRENCIES } from '../../data/initialData';
import { useI18n } from '../../i18n/I18nContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { AnimatePresence, motion } from 'motion/react';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface HeaderProps {
  currentTab: string;
  onNavigate: (tab: string, meta?: any) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenDonate: (fundCategory?: string) => void;
  onOpenSafeguarding: () => void;
  siteSettings: SiteSettings;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onNavigate,
  currency,
  onCurrencyChange,
  onOpenDonate,
  onOpenSafeguarding
}) => {
  const { t, getHrefForRoute } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: t.header.nav.home },
    { id: 'about', label: t.header.nav.about },
    { id: 'programs', label: t.header.nav.programs },
    { id: 'projects', label: t.header.nav.projects },
    { id: 'where-we-work', label: t.header.nav.whereWeWork },
    { id: 'get-involved', label: t.header.nav.getInvolved },
    { id: 'news-stories', label: t.header.nav.newsStories },
    { id: 'transparency', label: t.header.nav.transparency },
    { id: 'safeguarding', label: t.header.nav.safeguarding },
    { id: 'contact', label: t.header.nav.contact }
  ];

  const handleNavClick = (tabId: string) => {
    onNavigate(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs border-b border-[#E6E2D3] transition-all">
      {/* Top Notification / Trust Bar */}
      <div className="bg-[#1A3020] text-[#E6E2D3] text-xs py-2 px-4 sm:px-6 border-b border-[#1A3020]/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Left info */}
          <div className="flex items-center flex-wrap justify-center sm:justify-start gap-3 sm:gap-5 text-[#E6E2D3]">
            <span className="inline-flex items-center gap-1.5 font-medium text-white whitespace-nowrap shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>{t.common.headquartersShort}</span>
            </span>
            <span className="hidden md:inline-block text-[#E6E2D3]/40">•</span>
            <span className="hidden md:inline-flex items-center gap-1 text-[#E6E2D3]/90 whitespace-nowrap shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>{t.header.establishedBadge}</span>
            </span>
            <span className="hidden lg:inline-block text-[#E6E2D3]/40">•</span>
            <a
              href="tel:+256771034023"
              className="inline-flex items-center gap-1 hover:text-[#F27D26] transition-colors whitespace-nowrap shrink-0"
              dir="ltr"
            >
              <Phone className="w-3 h-3 text-[#F27D26]" />
              <span>+256771034023</span>
            </a>
          </div>

          {/* Right actions: Confidential Safeguarding + Currency + Language Switcher + Admin Portal */}
          <div className="flex items-center flex-wrap justify-center gap-2 sm:gap-2.5">
            {/* Safeguarding Report Quick Link */}
            <button
              id="header-safeguarding-quick-btn"
              type="button"
              onClick={onOpenSafeguarding}
              className="inline-flex items-center gap-1 text-[11px] text-[#FDFCF8] hover:text-[#F27D26] bg-[#2C4D35] px-2.5 py-1 rounded-full border border-[#E6E2D3]/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title={t.header.reportSafeguarding}
            >
              <ShieldCheck className="w-3 h-3 text-[#F27D26]" />
              <span className="hidden sm:inline">{t.header.reportSafeguarding}</span>
              <span className="sm:hidden">{t.header.safeguardingShort}</span>
            </button>

            {/* Currency Selector */}
            <div className="relative">
              <button
                id="header-currency-selector-btn"
                type="button"
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#2C4D35] hover:bg-[#3D6647] rounded-full text-[11px] font-medium text-white transition-colors border border-[#E6E2D3]/30 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-3 h-3 text-[#F27D26]" />
                <span>{currency}</span>
                <ChevronDown className="w-3 h-3 text-[#E6E2D3]" />
              </button>

              <AnimatePresence>
                {currencyDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                    className="absolute end-0 mt-1.5 w-36 bg-[#FDFCF8] text-[#1A3020] rounded-xl shadow-xl border border-[#E6E2D3] py-1 z-50 origin-top-right"
                  >
                    <div className="px-3 py-1 text-[10px] font-semibold text-[#5A5A40] uppercase tracking-wider border-b border-[#E6E2D3]">
                      {t.header.selectCurrency}
                    </div>
                    {Object.values(CURRENCIES).map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          onCurrencyChange(c.code);
                          setCurrencyDropdownOpen(false);
                        }}
                        className={`w-full text-start px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[#F5F2EA] transition-colors cursor-pointer ${
                          currency === c.code ? 'font-bold text-[#F27D26] bg-[#F5F2EA]' : 'text-[#1A3020]'
                        }`}
                      >
                        <span>{c.label}</span>
                        <span className="text-[11px] text-[#5A5A40] font-mono">{c.symbol}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Crawlable Language Switcher */}
            <LanguageSwitcher variant="header" />

            {/* Admin Management Link */}
            <a
              id="header-admin-portal-link"
              href={getHrefForRoute('admin')}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  handleNavClick('admin');
                }
              }}
              className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full transition-colors whitespace-nowrap shrink-0 ${
                currentTab === 'admin'
                  ? 'bg-[#F27D26] text-white font-bold'
                  : 'text-[#E6E2D3] hover:text-white hover:bg-[#2C4D35]'
              }`}
              title={t.header.adminPortal}
            >
              <Lock className="w-3 h-3" />
              <span>{t.header.adminPortal}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        {/* Foundation Identity Logo */}
        <a
          id="header-logo-home-btn"
          href={getHrefForRoute('home')}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              handleNavClick('home');
            }
          }}
          className="flex items-center gap-3 text-start group focus:outline-hidden shrink-0"
        >
          <div className="w-11 h-11 bg-white rounded-xl p-1 border border-[#E6E2D3] flex items-center justify-center shadow-xs group-hover:border-[#F27D26] transition-colors overflow-hidden shrink-0">
            <img
              src="/assets/aistudio/albernath_photo_4434a759.png"
              alt={t.header.logoAlt}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight leading-none text-[#1A3020] uppercase whitespace-nowrap">
              {t.common.brandShort}
            </span>
            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#5A5A40] mt-0.5 whitespace-nowrap">
              {t.common.brandFull.replace(/^Albernath\s*/i, '') || "Children's Foundation"}
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links (crawlable anchors preserving current locale) */}
        <nav aria-label="Main Navigation" className="hidden xl:flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <a
                key={link.id}
                id={`nav-link-${link.id}`}
                href={getHrefForRoute(link.id)}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    handleNavClick(link.id);
                  }
                }}
                className={`relative px-2.5 py-2 text-[12px] font-semibold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#F27D26] font-bold'
                    : 'text-[#1A3020]/80 hover:text-[#F27D26]'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className="absolute bottom-0 inset-x-2 h-0.5 bg-[#F27D26] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Primary CTA: Donate Now */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <motion.button
            id="header-donate-cta-btn"
            type="button"
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.14 }}
            onClick={() => onOpenDonate()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-bold text-xs tracking-wider uppercase rounded-full shadow-xs hover:shadow-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Heart className="w-3.5 h-3.5 fill-white" />
            <span>{t.common.donateNow}</span>
          </motion.button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex items-center gap-2 xl:hidden shrink-0">
          <button
            id="mobile-donate-cta-compact"
            type="button"
            onClick={() => onOpenDonate()}
            className="sm:hidden px-3.5 py-1.5 bg-[#F27D26] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-xs flex items-center gap-1 whitespace-nowrap"
          >
            <Heart className="w-3.5 h-3.5 fill-white" />
            <span>{t.common.donate}</span>
          </button>

          <button
            id="header-mobile-menu-toggle"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-[#1A3020] hover:bg-[#F5F2EA] focus:outline-hidden cursor-pointer"
            aria-label={t.header.toggleMenuAria}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="xl:hidden overflow-hidden bg-[#FDFCF8] border-b border-[#E6E2D3] shadow-xl px-4 pt-2 pb-6 space-y-1"
          >
            <div className="p-3 bg-[#F5F2EA] rounded-xl mb-3 flex items-center justify-between border border-[#E6E2D3]">
              <span className="text-xs font-semibold text-[#1A3020]">{t.header.mobileHqLabel}</span>
              <span className="text-[10px] text-[#F27D26] font-bold bg-white px-2.5 py-0.5 rounded-full border border-[#E6E2D3]">
                {t.header.mobileFoundedLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mb-4">
              {navLinks.map((link) => {
                const isActive = currentTab === link.id;
                return (
                  <a
                    key={link.id}
                    id={`mobile-nav-${link.id}`}
                    href={getHrefForRoute(link.id)}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        handleNavClick(link.id);
                      }
                    }}
                    className={`text-start px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-between ${
                      isActive
                        ? 'bg-[#F27D26] text-white font-bold'
                        : 'text-[#1A3020] bg-white border border-[#E6E2D3] hover:bg-[#F5F2EA]'
                    }`}
                  >
                    <span className="truncate">{link.label}</span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0"></span>}
                  </a>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E6E2D3] flex flex-col gap-2">
              <button
                id="mobile-menu-full-donate-btn"
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDonate();
                }}
                className="w-full py-3 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-bold text-center rounded-full shadow-xs flex items-center justify-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>{t.common.donateNow}</span>
              </button>

              <button
                id="mobile-menu-safeguarding-btn"
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSafeguarding();
                }}
                className="w-full py-2.5 bg-[#1A3020] text-[#E6E2D3] hover:text-white font-medium text-xs rounded-full flex items-center justify-center gap-1.5 border border-[#E6E2D3]/30 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
                <span>{t.header.reportSafeguarding}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
