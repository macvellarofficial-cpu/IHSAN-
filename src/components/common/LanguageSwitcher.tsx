import React, { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { buildLocalizedPath, SUPPORTED_LOCALES } from '../../i18n/seoConfig';
import { useI18n } from '../../i18n/I18nContext';
import { AnimatePresence, motion } from 'motion/react';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface LanguageSwitcherProps {
  variant?: 'header' | 'footer';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant = 'header' }) => {
  const { locale, localeMeta, routeKey, articleSlug, t, switchLocale } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isHeader = variant === 'header';

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`${t.languageSwitcher.chooseLanguage}: ${localeMeta.nativeName}`}
        className={
          isHeader
            ? 'inline-flex items-center gap-1.5 bg-emerald-900/70 hover:bg-emerald-900 text-emerald-100 rounded-md px-2.5 py-1 text-xs font-medium border border-emerald-700/60 transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 bg-emerald-900/60 hover:bg-emerald-900 text-emerald-100 rounded-xl px-3.5 py-2 text-xs font-semibold border border-emerald-700/60 transition-colors cursor-pointer whitespace-nowrap shrink-0'
        }
      >
        <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span className="font-bold tracking-wide text-amber-300">{localeMeta.shortCode}</span>
        <span className={isHeader ? 'hidden sm:inline' : 'inline'}>{localeMeta.nativeName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-emerald-300 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            aria-label={t.languageSwitcher.chooseLanguage}
            initial={{ opacity: 0, y: isHeader ? -6 : 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: isHeader ? -6 : 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
            className={
              isHeader
                ? 'absolute end-0 mt-2 w-60 rounded-xl bg-white text-slate-800 shadow-2xl border border-slate-200 py-1.5 z-50'
                : 'absolute bottom-full end-0 mb-2 w-60 rounded-xl bg-white text-slate-800 shadow-2xl border border-slate-200 py-1.5 z-50'
            }
          >
            <div className="px-3.5 py-1.5 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {t.languageSwitcher.chooseLanguage}
            </div>
            <div className="py-1 max-h-80 overflow-y-auto">
              {SUPPORTED_LOCALES.map((item) => {
                const targetHref = buildLocalizedPath(routeKey, item.code, articleSlug);
                const isActive = item.code === locale;

                return (
                  <a
                    key={item.code}
                    href={targetHref}
                    hrefLang={item.hreflang}
                    lang={item.code}
                    dir={item.dir}
                    role="menuitem"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        switchLocale(item.code);
                        setIsOpen(false);
                      }
                    }}
                    className={`flex items-center justify-between px-3.5 py-2 text-xs transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-900 font-bold'
                        : 'text-slate-700 hover:bg-amber-50 hover:text-emerald-950 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-5 rounded text-[10px] font-bold uppercase shrink-0 ${
                          isActive
                            ? 'bg-emerald-800 text-amber-300'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.shortCode}
                      </span>
                      <span className="truncate">{item.nativeName}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {item.dir === 'rtl' && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                          {t.languageSwitcher.rtlBadge}
                        </span>
                      )}
                      {isActive && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                    </span>
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
