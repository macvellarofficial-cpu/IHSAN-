import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getDictionary } from './index';
import {
  buildLocalizedPath,
  DEFAULT_LOCALE,
  getLocaleMeta,
  getLocalizedRouteSeo,
  isSupportedLocale,
  LocaleMeta,
  normalizeBaseUrl,
  parseLocalizedPath,
  RouteKey,
  SUPPORTED_LOCALES,
  SupportedLocale
} from './seoConfig';
import { TranslationDictionary } from './types';

export interface ArticleSeoOverride {
  slug?: string;
  title?: string;
  description?: string;
  image?: string;
}

interface NavigationMeta {
  legalTab?: string;
  category?: string;
  subject?: string;
  adminTab?: string;
  articleSlug?: string;
  [key: string]: unknown;
}

interface I18nContextValue {
  locale: SupportedLocale;
  localeMeta: LocaleMeta;
  t: TranslationDictionary;
  routeKey: RouteKey;
  articleSlug?: string;
  navMeta: NavigationMeta | null;
  suggestedLocale: SupportedLocale | null;
  dismissSuggestion: () => void;
  navigateRoute: (targetTab: string, meta?: NavigationMeta, options?: { skipPushState?: boolean }) => void;
  switchLocale: (targetLocale: SupportedLocale) => void;
  getHrefForRoute: (targetTab: string, overrideLocale?: SupportedLocale, meta?: NavigationMeta) => string;
  setArticleSeoOverride: (override: ArticleSeoOverride | null) => void;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

const DISMISS_BANNER_STORAGE_KEY = 'acf_lang_banner_dismissed_v1';

export function resolveRouteKeyFromTab(tab: string, meta?: NavigationMeta): RouteKey {
  if (tab === 'legal') {
    switch (meta?.legalTab) {
      case 'terms':
        return 'terms-of-use';
      case 'refund':
        return 'donation-policy';
      case 'complaints':
        return 'complaints-policy';
      case 'privacy':
      default:
        return 'privacy-policy';
    }
  }

  const validRoutes: RouteKey[] = [
    'home',
    'about',
    'programs',
    'projects',
    'where-we-work',
    'get-involved',
    'news-stories',
    'transparency',
    'safeguarding',
    'contact',
    'privacy-policy',
    'terms-of-use',
    'donation-policy',
    'complaints-policy',
    'admin'
  ];

  if (validRoutes.includes(tab as RouteKey)) {
    return tab as RouteKey;
  }
  return 'home';
}

function syncHeadMetadata(
  locale: SupportedLocale,
  routeKey: RouteKey,
  articleSlug?: string,
  articleSeo?: ArticleSeoOverride | null
) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const localeMeta = getLocaleMeta(locale);
  document.documentElement.lang = locale;
  document.documentElement.dir = localeMeta.dir;

  const baseUrl = normalizeBaseUrl(window.location.origin);
  const seo = getLocalizedRouteSeo(routeKey, locale);
  const activeSlug = articleSeo?.slug || articleSlug;

  const finalTitle = articleSeo?.title || seo.title;
  const finalDescription = articleSeo?.description || seo.description;
  const canonicalPath = buildLocalizedPath(routeKey, locale, activeSlug);
  const canonicalUrl = `${baseUrl}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const defaultPath = buildLocalizedPath(routeKey, DEFAULT_LOCALE, activeSlug);
  const defaultUrl = `${baseUrl}${defaultPath === '/' ? '/' : defaultPath}`;

  document.title = finalTitle;

  const setOrUpdateMeta = (attrName: 'name' | 'property', attrValue: string, content: string) => {
    let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setOrUpdateMeta('name', 'description', finalDescription);
  setOrUpdateMeta('name', 'keywords', seo.keywords);
  setOrUpdateMeta('name', 'robots', routeKey === 'admin' ? 'noindex, nofollow' : 'index, follow');
  setOrUpdateMeta('property', 'og:locale', localeMeta.ogLocale);
  setOrUpdateMeta('property', 'og:url', canonicalUrl);
  setOrUpdateMeta('property', 'og:title', finalTitle);
  setOrUpdateMeta('property', 'og:description', finalDescription);
  setOrUpdateMeta('property', 'twitter:url', canonicalUrl);
  setOrUpdateMeta('property', 'twitter:title', finalTitle);
  setOrUpdateMeta('property', 'twitter:description', finalDescription);
  if (articleSeo?.image) {
    setOrUpdateMeta('property', 'og:image', articleSeo.image);
    setOrUpdateMeta('property', 'twitter:image', articleSeo.image);
  }

  let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  // Sync alternate hreflang links cleanly
  const existingAlternates = document.head.querySelectorAll('link[rel="alternate"][hreflang]');
  existingAlternates.forEach((node) => node.remove());

  if (routeKey !== 'admin') {
    SUPPORTED_LOCALES.forEach((loc) => {
      const link = document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', loc.hreflang);
      const p = buildLocalizedPath(routeKey, loc.code, activeSlug);
      link.setAttribute('href', `${baseUrl}${p === '/' ? '/' : p}`);
      document.head.appendChild(link);
    });

    const xDefault = document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    xDefault.setAttribute('href', defaultUrl);
    document.head.appendChild(xDefault);
  }
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParsed = useMemo(() => {
    if (typeof window === 'undefined') {
      return { locale: DEFAULT_LOCALE, routeKey: 'home' as RouteKey, articleSlug: undefined, hasExplicitLocalePrefix: false };
    }
    return parseLocalizedPath(window.location.pathname);
  }, []);

  const [locale, setLocale] = useState<SupportedLocale>(initialParsed.locale);
  const [routeKey, setRouteKey] = useState<RouteKey>(initialParsed.routeKey);
  const [articleSlug, setArticleSlug] = useState<string | undefined>(initialParsed.articleSlug);
  const [navMeta, setNavMeta] = useState<NavigationMeta | null>(null);
  const [articleSeoOverride, setArticleSeoOverride] = useState<ArticleSeoOverride | null>(null);
  const [suggestedLocale, setSuggestedLocale] = useState<SupportedLocale | null>(null);

  // Detect browser language preference once on initial default-English visit (suggestion banner only, never force redirect)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (initialParsed.hasExplicitLocalePrefix || initialParsed.routeKey === 'admin') return;
    try {
      if (window.sessionStorage.getItem(DISMISS_BANNER_STORAGE_KEY) === '1') return;
    } catch {
      // Ignore storage access restrictions
    }

    const browserLanguages = navigator.languages && navigator.languages.length > 0 ? navigator.languages : [navigator.language];
    for (const rawLang of browserLanguages) {
      if (!rawLang) continue;
      const baseCode = rawLang.toLowerCase().split('-')[0];
      if (baseCode === 'en') break; // User already prefers English
      if (isSupportedLocale(baseCode)) {
        setSuggestedLocale(baseCode);
        break;
      }
    }
  }, [initialParsed.hasExplicitLocalePrefix, initialParsed.routeKey]);

  const dismissSuggestion = useCallback(() => {
    setSuggestedLocale(null);
    try {
      window.sessionStorage.setItem(DISMISS_BANNER_STORAGE_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Listen to browser Back/Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseLocalizedPath(window.location.pathname);
      setLocale(parsed.locale);
      setRouteKey(parsed.routeKey);
      setArticleSlug(parsed.articleSlug);
      setNavMeta(null);
      setArticleSeoOverride(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync HTML lang/dir, title, description, canonical, and hreflang tags
  useEffect(() => {
    syncHeadMetadata(locale, routeKey, articleSlug, articleSeoOverride);
  }, [locale, routeKey, articleSlug, articleSeoOverride]);

  const navigateRoute = useCallback(
    (targetTab: string, meta?: NavigationMeta, options?: { skipPushState?: boolean }) => {
      const nextRouteKey = resolveRouteKeyFromTab(targetTab, meta);
      const nextArticleSlug =
        nextRouteKey === 'news-stories' && typeof meta?.articleSlug === 'string'
          ? meta.articleSlug
          : undefined;

      setRouteKey(nextRouteKey);
      setArticleSlug(nextArticleSlug);
      setNavMeta(meta || null);
      if (nextRouteKey !== 'news-stories') {
        setArticleSeoOverride(null);
      }

      if (!options?.skipPushState && typeof window !== 'undefined') {
        const nextPath = buildLocalizedPath(nextRouteKey, locale, nextArticleSlug);
        if (window.location.pathname !== nextPath) {
          window.history.pushState({ locale, routeKey: nextRouteKey, articleSlug: nextArticleSlug }, '', nextPath);
        }
      }

      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [locale]
  );

  const switchLocale = useCallback(
    (targetLocale: SupportedLocale) => {
      const activeSlug = articleSeoOverride?.slug || articleSlug;
      setLocale(targetLocale);
      setSuggestedLocale(null);
      try {
        window.sessionStorage.setItem(DISMISS_BANNER_STORAGE_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }

      if (typeof window !== 'undefined') {
        const nextPath = buildLocalizedPath(routeKey, targetLocale, activeSlug);
        if (window.location.pathname !== nextPath) {
          window.history.pushState({ locale: targetLocale, routeKey, articleSlug: activeSlug }, '', nextPath);
        }
      }
    },
    [routeKey, articleSlug, articleSeoOverride?.slug]
  );

  const getHrefForRoute = useCallback(
    (targetTab: string, overrideLocale?: SupportedLocale, meta?: NavigationMeta): string => {
      const resolvedKey = resolveRouteKeyFromTab(targetTab, meta);
      const resolvedSlug = typeof meta?.articleSlug === 'string' ? meta.articleSlug : undefined;
      return buildLocalizedPath(resolvedKey, overrideLocale || locale, resolvedSlug);
    },
    [locale]
  );

  const dictionary = useMemo(() => getDictionary(locale), [locale]);
  const localeMeta = useMemo(() => getLocaleMeta(locale), [locale]);

  const value: I18nContextValue = useMemo(
    () => ({
      locale,
      localeMeta,
      t: dictionary,
      routeKey,
      articleSlug,
      navMeta,
      suggestedLocale,
      dismissSuggestion,
      navigateRoute,
      switchLocale,
      getHrefForRoute,
      setArticleSeoOverride
    }),
    [
      locale,
      localeMeta,
      dictionary,
      routeKey,
      articleSlug,
      navMeta,
      suggestedLocale,
      dismissSuggestion,
      navigateRoute,
      switchLocale,
      getHrefForRoute
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
