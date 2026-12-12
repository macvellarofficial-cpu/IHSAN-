import React, { useState, useEffect, useCallback } from 'react';
import {
  Project,
  Program,
  DonationRecord,
  VolunteerApplication,
  SafeguardingReport,
  PartnershipInquiry,
  ContactMessage,
  BlogPost,
  Story,
  SiteSettings,
  ImpactMetric,
  TeamMember,
  TransparencyReport,
  CurrencyCode
} from './types';
import {
  getStoredSiteSettings,
  getStoredTeamMembers,
  fetchProjects,
  fetchPrograms,
  fetchDonations,
  fetchVolunteers,
  fetchPartnerships,
  fetchContactMessages,
  fetchSafeguardingReports,
  fetchTransparencyReports,
  fetchBlogPosts,
  fetchStories,
  fetchSiteSettings,
  fetchImpactMetrics,
  fetchTeamMembers
} from './lib/storage';
import {
  AuthSessionState,
  getCurrentAdminSession,
  getSupabaseHealthStatus,
  isSupabaseConfigured,
  mapSafeguardingRow,
  subscribeToAdminAuthChanges,
  subscribeToFoundationRealtime
} from './lib/supabase';

// Common UI Components
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { DonationModal } from './components/common/DonationModal';
import { ReceiptModal } from './components/common/ReceiptModal';
import { SafeguardingModal } from './components/common/SafeguardingModal';
import { VolunteerModal } from './components/common/VolunteerModal';
import { ProjectDetailModal } from './components/common/ProjectDetailModal';
import { FloatingActions } from './components/common/FloatingActions';
import { ScrollProgressBar } from './components/common/ScrollProgressBar';
import { ArticleReaderModal } from './components/common/ArticleReaderModal';

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProgramsPage } from './pages/ProgramsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { WhereWeWorkPage } from './pages/WhereWeWorkPage';
import { GetInvolvedPage } from './pages/GetInvolvedPage';
import { StoriesNewsPage } from './pages/StoriesNewsPage';
import { TransparencyPage } from './pages/TransparencyPage';
import { SafeguardingPage } from './pages/SafeguardingPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPages } from './pages/LegalPages';
import { AdminDashboard } from './pages/AdminDashboard';
import { AlertTriangle, Globe, ShieldAlert, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { EDITORIAL_EASE } from './components/common/MotionPrimitives';
import { getDictionary, getLocaleMeta } from './i18n';
import { useI18n } from './i18n/I18nContext';

export function App() {
  const {
    locale,
    t,
    routeKey,
    articleSlug,
    navMeta,
    suggestedLocale,
    dismissSuggestion,
    navigateRoute,
    switchLocale,
    setArticleSeoOverride
  } = useI18n();
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  // Supabase connection & Auth state
  const [authSession, setAuthSession] = useState<AuthSessionState | null>(null);
  const [supabaseHealth, setSupabaseHealth] = useState<{
    configured: boolean;
    connected: boolean;
    message: string;
    projectUrl: string;
  }>({
    configured: isSupabaseConfigured(),
    connected: false,
    message: isSupabaseConfigured()
      ? 'Connecting to live Supabase database...'
      : 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.',
    projectUrl: ''
  });
  const [setupBannerDismissed, setSetupBannerDismissed] = useState(false);
  const [liveSafeguardingAlert, setLiveSafeguardingAlert] = useState<SafeguardingReport | null>(null);

  // Live Application Data States (driven by Supabase)
  const [projects, setProjects] = useState<Project[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerApplication[]>([]);
  const [safeguardingReports, setSafeguardingReports] = useState<SafeguardingReport[]>([]);
  const [partnerships, setPartnerships] = useState<PartnershipInquiry[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [transparencyReports, setTransparencyReports] = useState<TransparencyReport[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(getStoredSiteSettings());
  const [impactMetrics, setImpactMetrics] = useState<ImpactMetric[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(getStoredTeamMembers());

  // Modals
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [donateInitialFund, setDonateInitialFund] = useState<string | undefined>(undefined);
  const [activeReceipt, setActiveReceipt] = useState<DonationRecord | null>(null);
  const [isSafeguardingOpen, setIsSafeguardingOpen] = useState(false);
  const [isVolunteerOpen, setIsVolunteerOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const loadPublicData = useCallback(async () => {
    const [
      remoteProjects,
      remotePrograms,
      remotePosts,
      remoteStories,
      remoteTransparency,
      remoteSettings,
      remoteMetrics,
      remoteTeam
    ] = await Promise.allSettled([
      fetchProjects(),
      fetchPrograms(),
      fetchBlogPosts(),
      fetchStories(),
      fetchTransparencyReports(),
      fetchSiteSettings(),
      fetchImpactMetrics(),
      fetchTeamMembers()
    ]);

    if (remoteProjects.status === 'fulfilled') setProjects(remoteProjects.value);
    if (remotePrograms.status === 'fulfilled') setPrograms(remotePrograms.value);
    if (remotePosts.status === 'fulfilled') setPosts(remotePosts.value);
    if (remoteStories.status === 'fulfilled') setStories(remoteStories.value);
    if (remoteTransparency.status === 'fulfilled') setTransparencyReports(remoteTransparency.value);
    if (remoteSettings.status === 'fulfilled') setSiteSettings(remoteSettings.value);
    if (remoteMetrics.status === 'fulfilled') setImpactMetrics(remoteMetrics.value);
    if (remoteTeam.status === 'fulfilled') setTeamMembers(remoteTeam.value);
  }, []);

  const loadProtectedAdminData = useCallback(async () => {
    const [
      remoteDonations,
      remoteVolunteers,
      remoteSafeguarding,
      remotePartnerships,
      remoteMessages
    ] = await Promise.allSettled([
      fetchDonations(),
      fetchVolunteers(),
      fetchSafeguardingReports(),
      fetchPartnerships(),
      fetchContactMessages()
    ]);

    if (remoteDonations.status === 'fulfilled') setDonations(remoteDonations.value);
    if (remoteVolunteers.status === 'fulfilled') setVolunteers(remoteVolunteers.value);
    if (remoteSafeguarding.status === 'fulfilled') setSafeguardingReports(remoteSafeguarding.value);
    if (remotePartnerships.status === 'fulfilled') setPartnerships(remotePartnerships.value);
    if (remoteMessages.status === 'fulfilled') setMessages(remoteMessages.value);
  }, []);

  // Initial health check, auth listener, and public fetch
  useEffect(() => {
    getSupabaseHealthStatus().then(setSupabaseHealth).catch(() => {});
    getCurrentAdminSession().then(setAuthSession).catch(() => {});
    loadPublicData().catch(() => {});

    const unsubscribeAuth = subscribeToAdminAuthChanges((session) => {
      setAuthSession(session);
    });

    return () => {
      unsubscribeAuth();
    };
  }, [loadPublicData]);

  // Fetch or clear protected Admin tables based on live Auth session
  useEffect(() => {
    if (authSession?.isAuthenticated) {
      loadProtectedAdminData().catch(() => {});
    } else {
      setDonations([]);
      setVolunteers([]);
      setSafeguardingReports([]);
      setPartnerships([]);
      setMessages([]);
      setLiveSafeguardingAlert(null);
    }
  }, [authSession?.isAuthenticated, loadProtectedAdminData]);

  // Live Supabase Realtime subscriptions across public and admin tables
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const unsubscribeRealtime = subscribeToFoundationRealtime({
      onProjectsChange: () => {
        fetchProjects().then(setProjects).catch(() => {});
      },
      onProgramsChange: () => {
        fetchPrograms().then(setPrograms).catch(() => {});
      },
      onPostsChange: () => {
        fetchBlogPosts().then(setPosts).catch(() => {});
      },
      onStoriesChange: () => {
        fetchStories().then(setStories).catch(() => {});
      },
      onTransparencyChange: () => {
        fetchTransparencyReports().then(setTransparencyReports).catch(() => {});
      },
      onSettingsChange: () => {
        fetchSiteSettings().then(setSiteSettings).catch(() => {});
      },
      onMetricsChange: () => {
        fetchImpactMetrics().then(setImpactMetrics).catch(() => {});
      },
      onDonationsChange: () => {
        if (authSession?.isAuthenticated) {
          fetchDonations().then(setDonations).catch(() => {});
        }
      },
      onVolunteersChange: () => {
        if (authSession?.isAuthenticated) {
          fetchVolunteers().then(setVolunteers).catch(() => {});
        }
      },
      onSafeguardingChange: (eventType, newRow) => {
        if (authSession?.isAuthenticated) {
          fetchSafeguardingReports().then(setSafeguardingReports).catch(() => {});
          if (eventType === 'INSERT' && newRow) {
            setLiveSafeguardingAlert(mapSafeguardingRow(newRow));
          }
        }
      }
    });

    return () => {
      unsubscribeRealtime();
    };
  }, [authSession?.isAuthenticated]);

  const handleNavigate = useCallback(
    (tab: string, meta?: any) => {
      if (tab !== 'news-stories') {
        setSelectedPost(null);
        setSelectedStory(null);
        setArticleSeoOverride(null);
      }
      navigateRoute(tab, meta);
    },
    [navigateRoute, setArticleSeoOverride]
  );

  // Open matching article automatically when visiting /news-stories/:slug or /:lang/news-stories/:slug
  useEffect(() => {
    if (routeKey === 'news-stories' && articleSlug && posts.length > 0) {
      const matched = posts.find((p) => p.slug === articleSlug);
      if (matched) {
        setSelectedStory(null);
        setSelectedPost(matched);
      }
    }
  }, [routeKey, articleSlug, posts]);

  const activeModalPost: BlogPost | null =
    selectedPost ||
    (selectedStory
      ? posts.find(
          (p) =>
            (selectedStory.linkedArticleId && p.id === selectedStory.linkedArticleId) ||
            p.slug === selectedStory.slug
        ) || {
          id: selectedStory.id,
          title: selectedStory.title,
          slug: selectedStory.slug,
          category: String(selectedStory.category),
          author: selectedStory.author,
          date: selectedStory.date,
          featuredImage: selectedStory.featuredImage,
          imageAltText: selectedStory.imageAltText || selectedStory.title,
          metaDescription: selectedStory.summary,
          summary: selectedStory.summary,
          content: selectedStory.fullStory || selectedStory.content.join('\n\n'),
          tags: [String(selectedStory.category)],
          readingTime: '9 min read',
          location: selectedStory.location,
          donateCategory: String(selectedStory.category),
          safeguardingNotice: selectedStory.safeguardingNotice,
          impactOutcome: selectedStory.impactOutcome,
          isPublished: selectedStory.isPublished
        }
      : null);

  useEffect(() => {
    if (activeModalPost) {
      setArticleSeoOverride({
        slug: activeModalPost.slug,
        title: activeModalPost.seoTitle || activeModalPost.title,
        description: activeModalPost.metaDescription || activeModalPost.summary,
        image: activeModalPost.featuredImage
      });
    } else {
      setArticleSeoOverride(null);
    }
  }, [activeModalPost, setArticleSeoOverride]);

  const handleOpenPostDetail = (post: BlogPost) => {
    setSelectedStory(null);
    setSelectedPost(post);
    if (post.slug) {
      navigateRoute('news-stories', { articleSlug: post.slug });
    }
  };

  const handleOpenStoryDetail = (story: Story) => {
    setSelectedPost(null);
    setSelectedStory(story);
    if (story.slug) {
      navigateRoute('news-stories', { articleSlug: story.slug });
    }
  };

  const handleCloseArticleModal = () => {
    setSelectedPost(null);
    setSelectedStory(null);
    setArticleSeoOverride(null);
    if (routeKey === 'news-stories' && articleSlug) {
      navigateRoute('news-stories');
    }
  };

  const handleOpenDonate = (fundCategory?: string) => {
    setDonateInitialFund(fundCategory);
    setIsDonateOpen(true);
  };

  const handleDonationComplete = (receipt: DonationRecord) => {
    setActiveReceipt(receipt);
    if (authSession?.isAuthenticated) {
      fetchDonations().then(setDonations).catch(() => {});
    }
    fetchProjects().then(setProjects).catch(() => {});
  };

  const refreshAllLiveData = async () => {
    const health = await getSupabaseHealthStatus();
    setSupabaseHealth(health);
    await loadPublicData();
    if (authSession?.isAuthenticated) {
      await loadProtectedAdminData();
    }
  };

  const suggestedMeta = suggestedLocale ? getLocaleMeta(suggestedLocale) : null;
  const suggestedDict = suggestedLocale ? getDictionary(suggestedLocale) : null;

  const isLegalRoute =
    routeKey === 'privacy-policy' ||
    routeKey === 'terms-of-use' ||
    routeKey === 'donation-policy' ||
    routeKey === 'complaints-policy';

  const legalInitialTab =
    routeKey === 'terms-of-use'
      ? 'terms'
      : routeKey === 'donation-policy'
        ? 'refund'
        : routeKey === 'complaints-policy'
          ? 'complaints'
          : (navMeta?.legalTab as string) || 'privacy';

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans selection:bg-amber-500 selection:text-slate-950">
      <ScrollProgressBar />

      {/* Non-intrusive Browser Language Suggestion Banner (never forces auto-redirect) */}
      <AnimatePresence>
        {suggestedLocale && suggestedMeta && suggestedDict && routeKey !== 'admin' && locale !== suggestedLocale && (
          <motion.div
            key="lang-suggestion-banner"
            role="region"
            aria-label={suggestedDict.languageSwitcher.chooseLanguage}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="overflow-hidden bg-emerald-950 text-emerald-50 border-b border-emerald-800 px-4 py-2 text-xs"
          >
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {suggestedDict.languageSwitcher.bannerPrompt.replace(
                    '{language}',
                    suggestedMeta.nativeName
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => switchLocale(suggestedLocale)}
                  className="px-3 py-1 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold rounded-lg cursor-pointer transition-colors"
                >
                  {suggestedDict.languageSwitcher.bannerSwitchCta.replace(
                    '{language}',
                    suggestedMeta.nativeName
                  )}
                </button>
                <button
                  type="button"
                  onClick={dismissSuggestion}
                  aria-label={t.languageSwitcher.bannerDismiss}
                  className="text-emerald-200 hover:text-white px-2 py-1 cursor-pointer"
                >
                  {t.languageSwitcher.bannerDismiss}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Missing Supabase Env Setup Notice */}
      <AnimatePresence>
        {!supabaseHealth.configured && !setupBannerDismissed && routeKey !== 'admin' && (
          <motion.div
            key="supabase-setup-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="overflow-hidden bg-amber-950 text-[#FDFCF8] border-b border-amber-700 px-4 py-2.5 text-xs"
          >
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F27D26] shrink-0" />
                <span>
                  <strong>Supabase Database Setup Required:</strong> Configure{' '}
                  <code className="font-mono text-amber-200">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono text-amber-200">VITE_SUPABASE_ANON_KEY</code> to stream live projects, articles, transparency records, and donations.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavigate('admin', { adminTab: 'database' })}
                  className="px-3 py-1 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold rounded-lg cursor-pointer"
                >
                  Open Setup &amp; SQL Guide
                </button>
                <button
                  type="button"
                  onClick={() => setSetupBannerDismissed(true)}
                  aria-label="Dismiss setup notice"
                  className="text-amber-200 hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Realtime Safeguarding Alert for Authenticated Admins */}
      <AnimatePresence>
        {authSession?.isAuthenticated && liveSafeguardingAlert && routeKey !== 'admin' && (
          <motion.div
            key="safeguarding-live-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="overflow-hidden bg-rose-900 text-white border-b border-rose-700 px-4 py-2.5 text-xs"
          >
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  <strong>New Safeguarding Report Logged ({liveSafeguardingAlert.referenceNumber}):</strong>{' '}
                  {liveSafeguardingAlert.incidentLocation} ·{' '}
                  <span className="uppercase font-bold">{liveSafeguardingAlert.urgencyLevel} Urgency</span>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavigate('admin', { adminTab: 'safeguarding' })}
                  className="px-3 py-1 bg-white text-rose-950 font-bold rounded-lg cursor-pointer"
                >
                  Review in Triage Desk
                </button>
                <button
                  type="button"
                  onClick={() => setLiveSafeguardingAlert(null)}
                  aria-label="Dismiss safeguarding alert"
                  className="text-rose-200 hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Header */}
      {routeKey !== 'admin' && (
        <Header
          currentTab={routeKey}
          onNavigate={handleNavigate}
          onOpenDonate={handleOpenDonate}
          onOpenSafeguarding={() => setIsSafeguardingOpen(true)}
          currency={currency}
          onCurrencyChange={setCurrency}
          siteSettings={siteSettings}
        />
      )}

      {/* Main Routed Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${routeKey}-${locale}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          >
            {routeKey === 'home' && (
              <HomePage
                onNavigate={handleNavigate}
                onOpenDonate={handleOpenDonate}
                onOpenVolunteer={() => setIsVolunteerOpen(true)}
                onOpenProjectDetail={setSelectedProject}
                onOpenStoryDetail={handleOpenStoryDetail}
                onOpenPostDetail={handleOpenPostDetail}
                projects={projects}
                programs={programs}
                stories={stories}
                posts={posts}
                impactMetrics={impactMetrics}
                siteSettings={siteSettings}
                currency={currency}
              />
            )}

            {routeKey === 'about' && (
              <AboutPage
                onNavigate={handleNavigate}
                onOpenDonate={() => handleOpenDonate()}
                onOpenVolunteer={() => setIsVolunteerOpen(true)}
                teamMembers={teamMembers}
                siteSettings={siteSettings}
              />
            )}

            {routeKey === 'programs' && (
              <ProgramsPage
                onNavigate={handleNavigate}
                onOpenDonate={handleOpenDonate}
                onOpenProjectDetail={setSelectedProject}
                programs={programs}
                projects={projects}
                currency={currency}
                initialCategory={typeof navMeta?.category === 'string' ? navMeta.category : undefined}
              />
            )}

            {routeKey === 'projects' && (
              <ProjectsPage
                onNavigate={handleNavigate}
                onOpenDonate={handleOpenDonate}
                onOpenProjectDetail={setSelectedProject}
                projects={projects}
                currency={currency}
              />
            )}

            {routeKey === 'where-we-work' && (
              <WhereWeWorkPage
                onNavigate={handleNavigate}
                onOpenDonate={handleOpenDonate}
                projects={projects}
                currency={currency}
              />
            )}

            {routeKey === 'get-involved' && (
              <GetInvolvedPage
                onNavigate={handleNavigate}
                onOpenDonate={handleOpenDonate}
                onOpenVolunteer={() => setIsVolunteerOpen(true)}
              />
            )}

            {routeKey === 'news-stories' && (
              <StoriesNewsPage
                onNavigate={handleNavigate}
                onOpenDonate={handleOpenDonate}
                onOpenStoryDetail={handleOpenStoryDetail}
                onOpenPostDetail={handleOpenPostDetail}
                stories={stories}
                posts={posts}
              />
            )}

            {routeKey === 'transparency' && (
              <TransparencyPage
                onNavigate={handleNavigate}
                siteSettings={siteSettings}
                transparencyReports={transparencyReports}
                isSupabaseConfigured={supabaseHealth.configured}
              />
            )}

            {routeKey === 'safeguarding' && (
              <SafeguardingPage onOpenSafeguardingModal={() => setIsSafeguardingOpen(true)} />
            )}

            {routeKey === 'contact' && (
              <ContactPage
                siteSettings={siteSettings}
                initialSubject={typeof navMeta?.subject === 'string' ? navMeta.subject : undefined}
              />
            )}

            {isLegalRoute && (
              <LegalPages
                initialTab={legalInitialTab}
                siteSettings={siteSettings}
                onNavigate={handleNavigate}
              />
            )}

            {routeKey === 'admin' && (
              <AdminDashboard
                onNavigate={handleNavigate}
                initialAdminTab={typeof navMeta?.adminTab === 'string' ? navMeta.adminTab : undefined}
                projects={projects}
                setProjects={setProjects}
                programs={programs}
                setPrograms={setPrograms}
                donations={donations}
                volunteers={volunteers}
                setVolunteers={setVolunteers}
                safeguardingReports={safeguardingReports}
                setSafeguardingReports={setSafeguardingReports}
                partnerships={partnerships}
                messages={messages}
                posts={posts}
                setPosts={setPosts}
                stories={stories}
                setStories={setStories}
                transparencyReports={transparencyReports}
                setTransparencyReports={setTransparencyReports}
                siteSettings={siteSettings}
                setSiteSettings={setSiteSettings}
                currency={currency}
                authSession={authSession}
                setAuthSession={setAuthSession}
                supabaseHealth={supabaseHealth}
                liveSafeguardingAlert={liveSafeguardingAlert}
                onDismissSafeguardingAlert={() => setLiveSafeguardingAlert(null)}
                onRefreshAllData={refreshAllLiveData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Footer */}
      {routeKey !== 'admin' && (
        <Footer
          onNavigate={handleNavigate}
          onOpenDonate={() => handleOpenDonate()}
          onOpenSafeguarding={() => setIsSafeguardingOpen(true)}
          siteSettings={siteSettings}
        />
      )}

      {/* Floating Action Triggers */}
      {routeKey !== 'admin' && (
        <FloatingActions
          onOpenDonate={() => handleOpenDonate()}
          onOpenVolunteer={() => setIsVolunteerOpen(true)}
          onOpenSafeguarding={() => setIsSafeguardingOpen(true)}
          siteSettings={siteSettings}
        />
      )}

      {/* GLOBAL MODALS */}
      <DonationModal
        isOpen={isDonateOpen}
        onClose={() => setIsDonateOpen(false)}
        initialFundCategory={donateInitialFund}
        currency={currency}
        onCurrencyChange={setCurrency}
        onShowReceipt={handleDonationComplete}
      />

      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />

      <SafeguardingModal
        isOpen={isSafeguardingOpen}
        onClose={() => setIsSafeguardingOpen(false)}
      />

      <VolunteerModal isOpen={isVolunteerOpen} onClose={() => setIsVolunteerOpen(false)} />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        currency={currency}
        onOpenDonateForProject={handleOpenDonate}
      />

      <ArticleReaderModal
        post={activeModalPost}
        allPosts={posts}
        onClose={handleCloseArticleModal}
        onSelectPost={handleOpenPostDetail}
        onOpenDonate={handleOpenDonate}
        onOpenVolunteer={() => setIsVolunteerOpen(true)}
      />
    </div>
    </MotionConfig>
  );
}

export default App;
