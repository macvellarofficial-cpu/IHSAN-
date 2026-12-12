import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  FolderHeart,
  Layers,
  DollarSign,
  Users,
  ShieldAlert,
  MessageSquare,
  FileText,
  Settings,
  Database,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Download,
  Search,
  Lock,
  LogOut,
  ChevronRight,
  Copy,
  AlertCircle,
  Scale,
  RefreshCw,
  KeyRound,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import {
  Project,
  Program,
  ProgramCategory,
  DonationRecord,
  VolunteerApplication,
  SafeguardingReport,
  PartnershipInquiry,
  ContactMessage,
  BlogPost,
  Story,
  TransparencyReport,
  TransparencyRecordType,
  SiteSettings,
  CurrencyCode
} from '../types';
import {
  saveProject,
  deleteProject,
  saveTransparencyReport,
  deleteTransparencyReport,
  saveBlogPost,
  deleteBlogPost,
  saveSiteSettings,
  updateVolunteerStatus,
  updateSafeguardingStatus,
  ensureEditorialSyncedToSupabase,
  seedAllFoundationData,
  uploadProjectOrArticleImage
} from '../lib/storage';
import { SUPABASE_SQL_SCHEMA } from '../lib/supabaseSchema';
import {
  AuthSessionState,
  SUPABASE_URL,
  signInAdminWithSupabase,
  signOutAdminFromSupabase
} from '../lib/supabase';
import { ARTICLE_IMAGES } from '../data/articleImages';
import {
  countArticleWords,
  generateBlogPostingSchema,
  generateCompleteHtml,
  generateGutenbergBlocks,
  generateMarkdown,
  generateRankMathSeo
} from '../lib/articleFormats';
import { ArticleReaderModal } from '../components/common/ArticleReaderModal';
import { SeoArticleComposer } from '../components/admin/SeoArticleComposer';

type AdminTabId =
  | 'overview'
  | 'projects'
  | 'programs'
  | 'transparency'
  | 'donations'
  | 'volunteers'
  | 'safeguarding'
  | 'inquiries'
  | 'news_stories'
  | 'settings'
  | 'database';

interface AdminDashboardProps {
  onNavigate: (tab: string, meta?: any) => void;
  initialAdminTab?: string;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  programs: Program[];
  setPrograms: React.Dispatch<React.SetStateAction<Program[]>>;
  donations: DonationRecord[];
  volunteers: VolunteerApplication[];
  setVolunteers: React.Dispatch<React.SetStateAction<VolunteerApplication[]>>;
  safeguardingReports: SafeguardingReport[];
  setSafeguardingReports: React.Dispatch<React.SetStateAction<SafeguardingReport[]>>;
  partnerships: PartnershipInquiry[];
  messages: ContactMessage[];
  posts: BlogPost[];
  setPosts: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  stories: Story[];
  setStories: React.Dispatch<React.SetStateAction<Story[]>>;
  transparencyReports: TransparencyReport[];
  setTransparencyReports: React.Dispatch<React.SetStateAction<TransparencyReport[]>>;
  siteSettings: SiteSettings;
  setSiteSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  currency: CurrencyCode;
  authSession: AuthSessionState | null;
  setAuthSession: React.Dispatch<React.SetStateAction<AuthSessionState | null>>;
  supabaseHealth: {
    configured: boolean;
    connected: boolean;
    message: string;
    projectUrl: string;
  };
  liveSafeguardingAlert: SafeguardingReport | null;
  onDismissSafeguardingAlert: () => void;
  onRefreshAllData: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigate,
  initialAdminTab,
  projects,
  setProjects,
  programs,
  donations,
  volunteers,
  setVolunteers,
  safeguardingReports,
  setSafeguardingReports,
  partnerships,
  messages,
  posts,
  setPosts,
  stories,
  setStories,
  transparencyReports,
  setTransparencyReports,
  siteSettings,
  setSiteSettings,
  authSession,
  setAuthSession,
  supabaseHealth,
  liveSafeguardingAlert,
  onDismissSafeguardingAlert,
  onRefreshAllData
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>(
    (initialAdminTab as AdminTabId) || 'overview'
  );

  useEffect(() => {
    if (initialAdminTab) {
      setActiveTab(initialAdminTab as AdminTabId);
    }
  }, [initialAdminTab]);

  // Sign-In Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showSetupBeforeLogin, setShowSetupBeforeLogin] = useState(false);

  // Action feedback
  const [adminNotice, setAdminNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [seedingBusy, setSeedingBusy] = useState(false);

  // News & Stories CMS State
  const [cmsSearch, setCmsSearch] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState<string>(posts[0]?.id || 'acf-art-01');
  const [exportFormatTab, setExportFormatTab] = useState<
    'html' | 'markdown' | 'gutenberg' | 'seo' | 'schema' | 'prompt_social'
  >('html');
  const [copiedExport, setCopiedExport] = useState(false);
  const [previewPost, setPreviewPost] = useState<BlogPost | null>(null);
  const [supabaseSyncStatus, setSupabaseSyncStatus] = useState<{
    busy: boolean;
    message?: string;
    ok?: boolean;
  }>({ busy: false });
  const [isComposingArticle, setIsComposingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<BlogPost | null>(null);
  const [confirmDeleteArticleId, setConfirmDeleteArticleId] = useState<string | null>(null);

  // New Project Form State
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectLocation, setNewProjectLocation] = useState('Kampala, Uganda');
  const [newProjectSituation, setNewProjectSituation] = useState('');
  const [newProjectObjective, setNewProjectObjective] = useState('');
  const [newProjectAmountReq, setNewProjectAmountReq] = useState(5000);
  const [newProjectCategory, setNewProjectCategory] = useState<ProgramCategory>('education');
  const [newProjectUrgent, setNewProjectUrgent] = useState(false);
  const [newProjectImage, setNewProjectImage] = useState(ARTICLE_IMAGES.lubowaCommunity);
  const [uploadingProjectPhoto, setUploadingProjectPhoto] = useState(false);
  const [projectPhotoNotice, setProjectPhotoNotice] = useState<string | null>(null);
  const [projectPhotoError, setProjectPhotoError] = useState<string | null>(null);

  // Transparency CMS Form State
  const [isEditingTransparency, setIsEditingTransparency] = useState(false);
  const [trId, setTrId] = useState<string | undefined>(undefined);
  const [trType, setTrType] = useState<TransparencyRecordType>('policy');
  const [trTitle, setTrTitle] = useState('');
  const [trCategory, setTrCategory] = useState('Governance');
  const [trSummary, setTrSummary] = useState('');
  const [trFullText, setTrFullText] = useState('');
  const [trFiscalYear, setTrFiscalYear] = useState('2026');
  const [trPercent, setTrPercent] = useState<string>('');
  const [trDocUrl, setTrDocUrl] = useState('');
  const [trOrder, setTrOrder] = useState<number>(1);
  const [trPublished, setTrPublished] = useState(true);
  const [confirmDeleteTrId, setConfirmDeleteTrId] = useState<string | null>(null);

  // Site Settings Form
  const [ngoRegNum, setNgoRegNum] = useState(siteSettings.ngoRegistrationNumber || '80034605161571');
  const [phonePrimary, setPhonePrimary] = useState(
    siteSettings.phonePrimary || siteSettings.contactPhone || '+256771034023'
  );
  const [whatsappNumber, setWhatsappNumber] = useState(siteSettings.whatsappNumber || '+256771034023');
  const [headOfficeAddress, setHeadOfficeAddress] = useState(
    siteSettings.headOfficeAddress || siteSettings.headOffice || 'Lubowa, Kampala, Uganda'
  );
  const [announcementNotice, setAnnouncementNotice] = useState(siteSettings.announcementNotice || '');
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setNgoRegNum(siteSettings.ngoRegistrationNumber || '80034605161571');
    setPhonePrimary(siteSettings.phonePrimary || siteSettings.contactPhone || '+256771034023');
    setWhatsappNumber(siteSettings.whatsappNumber || '+256771034023');
    setHeadOfficeAddress(
      siteSettings.headOfficeAddress || siteSettings.headOffice || 'Lubowa, Kampala, Uganda'
    );
    setAnnouncementNotice(siteSettings.announcementNotice || '');
  }, [siteSettings]);

  const notify = (ok: boolean, text: string) => {
    setAdminNotice({ ok, text });
    setTimeout(() => setAdminNotice(null), 5000);
  };

  // Stats
  const totalDonationsUSD = donations.reduce((acc, d) => acc + (d.amountUSD || 0), 0);
  const pendingVolunteers = volunteers.filter(
    (v) => v.status === 'new' || v.status === 'reviewing'
  );
  const activeSafeguarding = safeguardingReports.filter((s) => s.status !== 'resolved');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    const res = await signInAdminWithSupabase(loginEmail, loginPassword);
    setLoginBusy(false);
    if (!res.ok || !res.session) {
      setLoginError(res.error || 'Unable to sign in. Verify your Supabase Auth credentials.');
      return;
    }
    setAuthSession(res.session);
    await onRefreshAllData();
  };

  const handleSignOut = async () => {
    await signOutAdminFromSupabase();
    setAuthSession(null);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleDownloadSql = () => {
    const blob = new Blob([SUPABASE_SQL_SCHEMA], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '001_initial_schema.sql';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSeedInitialData = async () => {
    setSeedingBusy(true);
    const res = await seedAllFoundationData();
    setSeedingBusy(false);
    if (res.ok) {
      await onRefreshAllData();
      notify(true, res.message);
    } else {
      notify(false, res.message);
    }
  };

  const handleProjectPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProjectPhotoError(null);
    setProjectPhotoNotice(null);
    setUploadingProjectPhoto(true);
    const res = await uploadProjectOrArticleImage(file, 'projects');
    setUploadingProjectPhoto(false);
    if (!res.ok || !res.url) {
      setProjectPhotoError(res.error || 'Unable to upload project photograph.');
      return;
    }
    setNewProjectImage(res.url);
    setProjectPhotoNotice(res.notice || 'Project photograph attached.');
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHero = newProjectImage.trim() || ARTICLE_IMAGES.lubowaCommunity;
    const cleanProjectSlug =
      newProjectTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `appeal-${Date.now()}`;
    const newProj: Project = {
      id: `proj_${Date.now()}`,
      title: newProjectTitle,
      slug: cleanProjectSlug,
      situation: newProjectSituation,
      objective: newProjectObjective,
      location: newProjectLocation,
      country: 'Uganda',
      region: 'Central / Kampala',
      category: newProjectCategory,
      amountRequired: Number(newProjectAmountReq),
      amountRaised: 0,
      urgentAppeal: newProjectUrgent,
      featured: false,
      status: newProjectUrgent ? 'urgent' : 'ongoing',
      verifiedData: true,
      targetBeneficiaries: 'Vulnerable children in community',
      heroImage: cleanHero,
      galleryImages: [cleanHero],
      plannedActivities: [
        'Community outreach',
        'Distribution of supplies',
        'Direct child assistance'
      ],
      startDate: new Date().toISOString().split('T')[0]
    };

    const res = await saveProject(newProj);
    if (!res.ok) {
      notify(false, res.error || 'Could not save project to Supabase.');
      return;
    }

    await onRefreshAllData();
    setIsAddingProject(false);
    setNewProjectTitle('');
    setNewProjectSituation('');
    setNewProjectObjective('');
    setNewProjectImage(ARTICLE_IMAGES.lubowaCommunity);
    setProjectPhotoNotice(null);
    setProjectPhotoError(null);
    notify(true, `Published "${newProj.title}" to live Supabase projects.`);
  };

  const handleDeleteProject = async (id: string) => {
    const res = await deleteProject(id);
    setConfirmDeleteProjectId(null);
    if (!res.ok) {
      notify(false, res.error || 'Could not delete project from Supabase.');
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    notify(true, 'Project removed from Supabase.');
  };

  const resetTransparencyForm = () => {
    setIsEditingTransparency(false);
    setTrId(undefined);
    setTrType('policy');
    setTrTitle('');
    setTrCategory('Governance');
    setTrSummary('');
    setTrFullText('');
    setTrFiscalYear('2026');
    setTrPercent('');
    setTrDocUrl('');
    setTrOrder(transparencyReports.length + 1);
    setTrPublished(true);
  };

  const startEditTransparency = (item: TransparencyReport) => {
    setIsEditingTransparency(true);
    setTrId(item.id);
    setTrType(item.recordType);
    setTrTitle(item.title);
    setTrCategory(item.category);
    setTrSummary(item.summary);
    setTrFullText(item.fullText || '');
    setTrFiscalYear(item.fiscalYear || '');
    setTrPercent(item.allocationPercent !== undefined ? String(item.allocationPercent) : '');
    setTrDocUrl(item.documentUrl || '');
    setTrOrder(item.displayOrder || 0);
    setTrPublished(item.isPublished !== false);
  };

  const handleSaveTransparency = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveTransparencyReport({
      id: trId,
      recordType: trType,
      title: trTitle,
      category: trCategory,
      summary: trSummary,
      fullText: trFullText || undefined,
      fiscalYear: trFiscalYear || undefined,
      allocationPercent: trPercent !== '' ? Number(trPercent) : undefined,
      documentUrl: trDocUrl || undefined,
      displayOrder: Number(trOrder) || 0,
      isPublished: trPublished
    });

    if (!res.ok) {
      notify(false, res.error || 'Could not save transparency report.');
      return;
    }

    await onRefreshAllData();
    resetTransparencyForm();
    notify(true, 'Transparency record saved and synced live.');
  };

  const handleDeleteTransparency = async (id: string) => {
    const res = await deleteTransparencyReport(id);
    setConfirmDeleteTrId(null);
    if (!res.ok) {
      notify(false, res.error || 'Failed to delete transparency record.');
      return;
    }
    setTransparencyReports((prev) => prev.filter((t) => t.id !== id));
    notify(true, 'Transparency record deleted.');
  };

  const handleUpdateVolunteer = async (id: string, status: VolunteerApplication['status']) => {
    const updated = await updateVolunteerStatus(id, status, volunteers);
    setVolunteers(updated);
    notify(true, `Volunteer application marked as ${status}.`);
  };

  const handleUpdateSafeguarding = async (id: string, status: SafeguardingReport['status']) => {
    const updated = await updateSafeguardingStatus(id, status, safeguardingReports);
    setSafeguardingReports(updated);
    if (liveSafeguardingAlert?.id === id && status === 'resolved') {
      onDismissSafeguardingAlert();
    }
    notify(true, `Safeguarding case updated to ${status}.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SiteSettings = {
      ...siteSettings,
      ngoRegistrationNumber: ngoRegNum,
      contactPhone: phonePrimary,
      phonePrimary,
      whatsappNumber,
      headOffice: headOfficeAddress,
      headOfficeAddress,
      announcementNotice
    };
    const res = await saveSiteSettings(updated);
    if (!res.ok) {
      notify(false, res.error || 'Could not update site settings in Supabase.');
      return;
    }
    setSiteSettings(updated);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  const selectedCmsPost = posts.find((p) => p.id === selectedArticleId) || posts[0] || null;

  const filteredCmsPosts = posts.filter((p) => {
    const q = cmsSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q) ||
      (p.location || '').toLowerCase().includes(q)
    );
  });

  const handleTogglePostPublish = async (postId: string) => {
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const updatedTarget: BlogPost = {
      ...target,
      isPublished: target.isPublished === false
    };
    const res = await saveBlogPost(updatedTarget);
    if (!res.ok) {
      notify(false, res.error || 'Could not update article visibility in Supabase.');
      return;
    }
    setPosts((prev) => prev.map((p) => (p.id === postId ? updatedTarget : p)));
    notify(true, 'Article publication visibility synced with Supabase.');
  };

  const handleDeleteArticle = async (postId: string) => {
    const res = await deleteBlogPost(postId);
    setConfirmDeleteArticleId(null);
    if (!res.ok) {
      notify(false, res.error || 'Could not delete article from Supabase.');
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (selectedArticleId === postId) {
      const remaining = posts.filter((p) => p.id !== postId);
      setSelectedArticleId(remaining[0]?.id || '');
    }
    notify(true, 'Article deleted from Supabase.');
  };

  const handleSyncEditorialToSupabase = async () => {
    setSupabaseSyncStatus({
      busy: true,
      message: 'Purging legacy sample posts and syncing 15 articles to Supabase...'
    });
    const res = await ensureEditorialSyncedToSupabase();
    setSupabaseSyncStatus({ busy: false, ok: res.ok, message: res.message });
    if (res.ok) {
      await onRefreshAllData();
    }
  };

  const getActiveExportPayload = (post: BlogPost): { text: string; ext: string; mime: string } => {
    switch (exportFormatTab) {
      case 'html':
        return { text: generateCompleteHtml(post, posts), ext: 'html', mime: 'text/html' };
      case 'markdown':
        return { text: generateMarkdown(post, posts), ext: 'md', mime: 'text/markdown' };
      case 'gutenberg':
        return { text: generateGutenbergBlocks(post, posts), ext: 'html', mime: 'text/plain' };
      case 'seo':
        return { text: generateRankMathSeo(post), ext: 'txt', mime: 'text/plain' };
      case 'schema':
        return { text: generateBlogPostingSchema(post), ext: 'json', mime: 'application/json' };
      case 'prompt_social':
        return {
          text: [
            `FEATURED IMAGE PROMPT:\n${post.featuredImagePrompt || ''}`,
            `\nIMAGE ALT TEXT:\n${post.imageAltText || post.title}`,
            `\nFACEBOOK:\n${post.socialExcerpts?.facebook || ''}`,
            `\nLINKEDIN:\n${post.socialExcerpts?.linkedin || ''}`,
            `\nX / TWITTER:\n${post.socialExcerpts?.twitter || ''}`,
            `\nINSTAGRAM:\n${post.socialExcerpts?.instagram || ''}`
          ].join('\n'),
          ext: 'txt',
          mime: 'text/plain'
        };
    }
  };

  const handleCopyExport = (post: BlogPost) => {
    const payload = getActiveExportPayload(post);
    navigator.clipboard.writeText(payload.text);
    setCopiedExport(true);
    setTimeout(() => setCopiedExport(false), 2200);
  };

  const handleDownloadExport = (post: BlogPost) => {
    const payload = getActiveExportPayload(post);
    const blob = new Blob([payload.text], { type: `${payload.mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${post.slug}-${exportFormatTab}.${payload.ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ============================================================================
  // UNAUTHENTICATED SIGN-IN GATE (RLS PROTECTED)
  // ============================================================================
  if (!authSession?.isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FDFCF8] text-[#1A3020] pb-20">
        <header className="bg-[#1A3020] text-[#FDFCF8] border-b-4 border-[#F27D26] px-4 sm:px-6 py-4">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F27D26] text-white flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold">Albernath Secretariat Admin Portal</h1>
                <p className="text-[11px] text-[#E6E2D3]">
                  Lubowa, Kampala · Supabase Authentication Required
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-3.5 py-2 bg-[#24422c] hover:bg-[#2d5237] text-[#FDFCF8] text-xs font-semibold rounded-xl cursor-pointer"
            >
              ← Return to Public Site
            </button>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 space-y-6">
          {/* Env Health Notice */}
          <div
            className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
              supabaseHealth.configured
                ? 'bg-[#F5F2EA] border-[#E6E2D3] text-[#1A3020]'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <Database className="w-5 h-5 text-[#F27D26] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">
                {supabaseHealth.configured
                  ? 'Supabase Environment Variables Detected'
                  : 'Supabase Environment Variables Missing'}
              </p>
              <p className="opacity-90">
                {supabaseHealth.configured
                  ? `${supabaseHealth.message} Sign in with an authorized Supabase Auth admin account to unlock RLS write access, donor ledger, and safeguarding triage.`
                  : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your project environment variables, run the SQL migration below in Supabase SQL Editor, and create an admin user in Supabase Authentication.'}
              </p>
            </div>
          </div>

          {/* Sign-In Card */}
          <form
            onSubmit={handleSignIn}
            className="bg-[#F5F2EA] p-6 sm:p-8 rounded-3xl border border-[#E6E2D3] shadow-sm space-y-5"
          >
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F27D26] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Authenticated Admin Session
              </span>
              <h2 className="text-xl font-extrabold text-[#1A3020]">
                Sign In to Secretariat Console
              </h2>
              <p className="text-xs text-[#5A5A40]">
                Row Level Security permits administrative writes, donor records, and confidential safeguarding access only to authenticated Supabase sessions.
              </p>
            </div>

            {loginError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#1A3020] mb-1">
                  Admin Email Address
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="secretariat@albernathchildrensfoundation.org"
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020] focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A3020] mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your Supabase Auth password"
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020] focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={loginBusy || !supabaseHealth.configured}
                className="px-6 py-2.5 bg-[#1A3020] hover:bg-[#24422c] disabled:opacity-50 text-[#FDFCF8] text-xs font-bold rounded-xl cursor-pointer transition-colors"
              >
                {loginBusy ? 'Signing In...' : 'Sign In with Supabase'}
              </button>

              <button
                type="button"
                onClick={() => setShowSetupBeforeLogin((prev) => !prev)}
                className="text-xs font-bold text-[#F27D26] hover:underline cursor-pointer"
              >
                {showSetupBeforeLogin
                  ? 'Hide SQL Migration & Setup Guide'
                  : 'First-Time Setup: View SQL Migration & .env Guide'}
              </button>
            </div>
          </form>

          {showSetupBeforeLogin && (
            <div className="bg-[#F5F2EA] p-6 rounded-3xl border border-[#E6E2D3] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#1A3020]">
                    Supabase SQL Migration &amp; Env Setup
                  </h3>
                  <p className="text-xs text-[#5A5A40]">
                    Run this script once in Supabase SQL Editor, then create an admin user under Authentication → Users.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="px-3 py-1.5 bg-[#F27D26] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSql}
                    className="px-3 py-1.5 bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .sql</span>
                  </button>
                </div>
              </div>

              <div className="bg-[#FDFCF8] p-3.5 rounded-xl border border-[#E6E2D3] font-mono text-[11px] text-[#1A3020] space-y-1">
                <div>VITE_SUPABASE_URL=https://your-project-ref.supabase.co</div>
                <div>VITE_SUPABASE_ANON_KEY=your_supabase_anon_key</div>
              </div>

              <div className="bg-[#1A3020] text-[#E6E2D3] p-4 rounded-xl border border-[#24422c] font-mono text-[11px] overflow-x-auto max-h-72">
                <pre>{SUPABASE_SQL_SCHEMA}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATED SECRETARIAT ADMIN CONSOLE
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#1A3020] pb-24">
      {/* Admin Top Bar */}
      <header className="bg-[#1A3020] text-[#FDFCF8] border-b-4 border-[#F27D26] sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F27D26] text-white flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">
                Albernath Secretariat Management Console
              </h1>
              <p className="text-[11px] text-[#E6E2D3]">
                Signed in as {authSession.email} · {authSession.role.replace('_', ' ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => onRefreshAllData()}
              className="px-3 py-1.5 bg-[#24422c] hover:bg-[#2d5237] text-[#FDFCF8] font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Refresh live records from Supabase"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#F27D26]" />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-1.5 bg-[#24422c] hover:bg-rose-900 text-[#FDFCF8] font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-3 py-1.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Public Site</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Live Safeguarding Alert Banner */}
      {liveSafeguardingAlert && (
        <div className="bg-rose-900 text-white border-b border-rose-700 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                <strong>Realtime Safeguarding Alert ({liveSafeguardingAlert.referenceNumber}):</strong>{' '}
                {liveSafeguardingAlert.incidentLocation} ·{' '}
                <span className="uppercase font-bold">{liveSafeguardingAlert.urgencyLevel} Urgency</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('safeguarding')}
                className="px-3 py-1 bg-white text-rose-950 font-bold rounded-lg cursor-pointer"
              >
                Open Triage Desk
              </button>
              <button
                type="button"
                onClick={onDismissSafeguardingAlert}
                className="text-rose-200 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Admin Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {adminNotice && (
          <div
            className={`mb-5 p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              adminNotice.ok
                ? 'bg-[#1A3020] border-[#24422c] text-[#FDFCF8]'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <span>{adminNotice.text}</span>
            <button
              type="button"
              onClick={() => setAdminNotice(null)}
              className="opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Admin Navigation Sidebar */}
          <aside className="lg:col-span-3 space-y-2">
            <div className="bg-[#F5F2EA] p-3 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-1">
              {[
                { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard, badge: null },
                { id: 'projects', label: 'Projects & Appeals', icon: FolderHeart, badge: projects.length },
                { id: 'programs', label: 'Programs Directory', icon: Layers, badge: programs.length },
                { id: 'transparency', label: 'Transparency & Audits', icon: Scale, badge: transparencyReports.length },
                { id: 'donations', label: 'Donations & Ledger', icon: DollarSign, badge: donations.length },
                {
                  id: 'volunteers',
                  label: 'Volunteer Applications',
                  icon: Users,
                  badge: pendingVolunteers.length > 0 ? pendingVolunteers.length : null,
                  badgeColor: 'bg-[#F27D26] text-white'
                },
                {
                  id: 'safeguarding',
                  label: 'Safeguarding Triage',
                  icon: ShieldAlert,
                  badge: activeSafeguarding.length > 0 ? activeSafeguarding.length : null,
                  badgeColor: 'bg-rose-600 text-white'
                },
                {
                  id: 'inquiries',
                  label: 'Partnerships & Messages',
                  icon: MessageSquare,
                  badge: partnerships.length + messages.length
                },
                {
                  id: 'news_stories',
                  label: 'News & Stories CMS',
                  icon: FileText,
                  badge: posts.length + stories.length
                },
                { id: 'settings', label: 'Site & Registration Config', icon: Settings, badge: null },
                {
                  id: 'database',
                  label: 'Supabase SQL & Sync',
                  icon: Database,
                  badge: supabaseHealth.connected ? 'Live' : 'Setup',
                  badgeColor: 'bg-[#1A3020] text-[#FDFCF8]'
                }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id as AdminTabId)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-[#1A3020] text-[#FDFCF8] shadow-xs'
                        : 'text-[#5A5A40] hover:bg-[#E6E2D3]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#F27D26]' : 'text-[#5A5A40]'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== null && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums ${
                          item.badgeColor || 'bg-[#E6E2D3] text-[#1A3020]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Live Persistence Status */}
            <div className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] text-xs text-[#5A5A40] space-y-1.5">
              <span className="font-bold text-[#1A3020] uppercase text-[10px]">
                Live Database Status:
              </span>
              <p className="text-[11px] text-[#1A3020] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#F27D26]" />
                <span>{supabaseHealth.connected ? 'Supabase Realtime Active' : 'Pending DB Schema'}</span>
              </p>
              <p className="text-[10px] text-[#5A5A40] leading-normal">{supabaseHealth.message}</p>
            </div>
          </aside>

          {/* Admin Main Workspace */}
          <main className="lg:col-span-9 space-y-6">
            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-1">
                    <span className="text-[11px] font-bold text-[#5A5A40] uppercase">
                      Charitable Ledger
                    </span>
                    <div className="text-xl font-extrabold text-[#1A3020] font-mono tabular-nums">
                      ${totalDonationsUSD.toLocaleString()} USD
                    </div>
                    <p className="text-[11px] text-[#5A5A40]">
                      {donations.length} recorded donations
                    </p>
                  </div>

                  <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-1">
                    <span className="text-[11px] font-bold text-[#5A5A40] uppercase">
                      Active Projects
                    </span>
                    <div className="text-xl font-extrabold text-[#1A3020] font-mono tabular-nums">
                      {projects.length} Field Appeals
                    </div>
                    <p className="text-[11px] text-[#5A5A40]">
                      {projects.filter((p) => p.urgentAppeal).length} marked Urgent
                    </p>
                  </div>

                  <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-1">
                    <span className="text-[11px] font-bold text-[#5A5A40] uppercase">
                      Volunteer Roster
                    </span>
                    <div className="text-xl font-extrabold text-[#1A3020] font-mono tabular-nums">
                      {volunteers.length} Total Applicants
                    </div>
                    <p className="text-[11px] text-[#F27D26] font-semibold">
                      {pendingVolunteers.length} pending review
                    </p>
                  </div>

                  <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-1">
                    <span className="text-[11px] font-bold text-[#5A5A40] uppercase">
                      Safeguarding Desk
                    </span>
                    <div className="text-xl font-extrabold text-rose-700 font-mono tabular-nums">
                      {safeguardingReports.length} Reports Logged
                    </div>
                    <p className="text-[11px] text-[#5A5A40]">
                      {activeSafeguarding.length} active triage
                    </p>
                  </div>
                </div>

                {/* Seed Initial Data Card if DB is empty */}
                {(projects.length === 0 || posts.length === 0 || transparencyReports.length === 0) && (
                  <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#1A3020]">
                        Seed Initial Foundation Records to Supabase
                      </h3>
                      <p className="text-xs text-[#5A5A40]">
                        Populate live Supabase tables with your 6 active appeals, 8 programs, 15 field articles &amp; stories, transparency policies/audits, and verified registry settings.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={seedingBusy}
                      onClick={handleSeedInitialData}
                      className="px-4 py-2.5 bg-[#F27D26] hover:bg-[#d96b1c] disabled:opacity-60 text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                    >
                      {seedingBusy ? 'Seeding Database...' : 'Seed Initial Records'}
                    </button>
                  </div>
                )}

                {/* Recent Activity Ledger Summary */}
                <div className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D3]">
                    <h2 className="text-sm font-bold text-[#1A3020]">Recent Charitable Donations</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('donations')}
                      className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] cursor-pointer"
                    >
                      View Full Ledger →
                    </button>
                  </div>

                  {donations.length === 0 ? (
                    <p className="text-xs text-[#5A5A40] py-4">
                      No donations logged in Supabase yet. Public donor submissions appear here automatically in real time.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#FDFCF8] text-[#5A5A40] font-bold border-b border-[#E6E2D3]">
                            <th className="p-2.5">Receipt #</th>
                            <th className="p-2.5">Donor</th>
                            <th className="p-2.5">Designated Fund</th>
                            <th className="p-2.5">Amount</th>
                            <th className="p-2.5">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E6E2D3] font-medium">
                          {donations.slice(0, 5).map((d) => (
                            <tr key={d.id} className="hover:bg-[#FDFCF8]">
                              <td className="p-2.5 font-mono text-[#1A3020] font-bold">
                                {d.receiptNumber}
                              </td>
                              <td className="p-2.5 text-[#1A3020]">{d.donorName}</td>
                              <td className="p-2.5 text-[#5A5A40]">{d.fundCategory}</td>
                              <td className="p-2.5 font-mono font-bold text-[#1A3020] tabular-nums">
                                {d.currency} {d.originalAmount.toLocaleString()} (${d.amountUSD} USD)
                              </td>
                              <td className="p-2.5 text-[#5A5A40] text-[11px]">
                                {new Date(d.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#1A3020]">
                      Humanitarian Projects &amp; Appeals
                    </h2>
                    <p className="text-xs text-[#5A5A40]">
                      Synced live with Supabase `projects` table.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAddingProject(!isAddingProject)}
                    className="px-4 py-2 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Project</span>
                  </button>
                </div>

                {isAddingProject && (
                  <form
                    onSubmit={handleCreateProject}
                    className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] shadow-md space-y-4 animate-in fade-in"
                  >
                    <h3 className="text-sm font-bold text-[#1A3020]">
                      Create New Humanitarian Appeal
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Project Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={newProjectTitle}
                          onChange={(e) => setNewProjectTitle(e.target.value)}
                          placeholder="e.g. Karamoja Emergency Water Borehole"
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Location *
                        </label>
                        <input
                          type="text"
                          required
                          value={newProjectLocation}
                          onChange={(e) => setNewProjectLocation(e.target.value)}
                          placeholder="e.g. Kotido District, Karamoja"
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Required Goal (USD) *
                        </label>
                        <input
                          type="number"
                          required
                          value={newProjectAmountReq}
                          onChange={(e) => setNewProjectAmountReq(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Program Category
                        </label>
                        <select
                          value={newProjectCategory}
                          onChange={(e) => setNewProjectCategory(e.target.value as ProgramCategory)}
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                        >
                          <option value="clean_water">Clean Water (WASH)</option>
                          <option value="education">Education Support</option>
                          <option value="food_security">Food Security &amp; Malnutrition</option>
                          <option value="emergency_relief">Emergency Relief</option>
                          <option value="community_health">Community Health</option>
                          <option value="refugees_displaced">Refugee Support</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2 pt-6">
                        <input
                          type="checkbox"
                          id="urgent-proj-check"
                          checked={newProjectUrgent}
                          onChange={(e) => setNewProjectUrgent(e.target.checked)}
                          className="w-4 h-4 text-[#F27D26] rounded-sm focus:ring-[#F27D26]"
                        />
                        <label htmlFor="urgent-proj-check" className="text-xs font-semibold text-[#1A3020]">
                          Mark as Urgent Emergency Appeal
                        </label>
                      </div>
                    </div>

                    {/* Project Photograph Upload & Preview */}
                    <div className="bg-[#FDFCF8] p-4 rounded-xl border border-[#E6E2D3] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <label className="text-xs font-bold text-[#1A3020] flex items-center gap-1.5">
                            <ImageIcon className="w-4 h-4 text-[#F27D26]" />
                            <span>Project Field Photograph *</span>
                          </label>
                          <p className="text-[11px] text-[#5A5A40]">
                            Upload a JPG, PNG, or WebP photo directly from your device (max 8 MB) or provide an asset URL below.
                          </p>
                        </div>

                        <label className="px-3.5 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
                          <Upload className="w-3.5 h-3.5 text-[#F27D26]" />
                          <span>{uploadingProjectPhoto ? 'Uploading...' : 'Upload Project Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleProjectPhotoUpload}
                            disabled={uploadingProjectPhoto}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {projectPhotoError && (
                        <p className="text-xs font-semibold text-rose-700">{projectPhotoError}</p>
                      )}
                      {projectPhotoNotice && (
                        <p className="text-[11px] font-medium text-[#1A3020]">{projectPhotoNotice}</p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-4 aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2D3] bg-[#F5F2EA]">
                          <img
                            src={newProjectImage || ARTICLE_IMAGES.lubowaCommunity}
                            alt={newProjectTitle || 'Humanitarian appeal preview'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="sm:col-span-8 space-y-2">
                          <label className="block text-[11px] font-semibold text-[#5A5A40]">
                            Photo URL / Uploaded Source
                          </label>
                          <input
                            type="text"
                            value={newProjectImage}
                            onChange={(e) => setNewProjectImage(e.target.value)}
                            placeholder="/assets/aistudio/... or https://..."
                            className="w-full px-3 py-2 text-xs font-mono bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                          />
                          {newProjectImage !== ARTICLE_IMAGES.lubowaCommunity && (
                            <button
                              type="button"
                              onClick={() => {
                                setNewProjectImage(ARTICLE_IMAGES.lubowaCommunity);
                                setProjectPhotoNotice(null);
                                setProjectPhotoError(null);
                              }}
                              className="text-[11px] font-semibold text-[#5A5A40] hover:text-[#1A3020] cursor-pointer"
                            >
                              Reset to default foundation photo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Humanitarian Situation / Problem *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={newProjectSituation}
                        onChange={(e) => setNewProjectSituation(e.target.value)}
                        placeholder="Describe the urgent need or context..."
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Project Objective *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={newProjectObjective}
                        onChange={(e) => setNewProjectObjective(e.target.value)}
                        placeholder="What tangible solution will be delivered?"
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingProject(false);
                          setProjectPhotoError(null);
                          setProjectPhotoNotice(null);
                        }}
                        className="px-4 py-2 bg-[#E6E2D3] hover:bg-[#d8d3c2] text-[#1A3020] text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={uploadingProjectPhoto}
                        className="px-5 py-2 bg-[#1A3020] hover:bg-[#24422c] disabled:opacity-60 text-[#FDFCF8] text-xs font-bold rounded-xl cursor-pointer"
                      >
                        {uploadingProjectPhoto ? 'Optimizing Photo...' : 'Save Project to Supabase'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#FDFCF8] text-[#5A5A40] font-bold border-b border-[#E6E2D3]">
                        <th className="p-3">Project</th>
                        <th className="p-3">Location</th>
                        <th className="p-3">Raised / Target</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6E2D3]">
                      {projects.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-[#5A5A40]">
                            No projects in Supabase yet. Add one above or seed initial records from the Overview tab.
                          </td>
                        </tr>
                      ) : (
                        projects.map((p) => (
                          <tr key={p.id} className="hover:bg-[#FDFCF8]">
                            <td className="p-3">
                              <div className="font-bold text-[#1A3020]">{p.title}</div>
                              {p.urgentAppeal && (
                                <span className="text-[10px] font-bold text-[#F27D26] uppercase">
                                  Urgent Appeal
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-[#5A5A40]">{p.location}</td>
                            <td className="p-3 font-mono font-bold text-[#1A3020] tabular-nums">
                              ${p.amountRaised.toLocaleString()} / ${p.amountRequired.toLocaleString()} USD
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded-full bg-[#1A3020] text-[#FDFCF8] text-[10px] font-bold uppercase">
                                {p.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {confirmDeleteProjectId === p.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProject(p.id)}
                                    className="px-2 py-1 bg-rose-700 text-white text-[11px] font-bold rounded-md cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteProjectId(null)}
                                    className="px-2 py-1 bg-[#E6E2D3] text-[#1A3020] text-[11px] font-semibold rounded-md cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProjectId(p.id)}
                                  className="text-rose-600 hover:text-rose-800 p-1 rounded-md cursor-pointer"
                                  title="Delete project"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: PROGRAMS DIRECTORY */}
            {activeTab === 'programs' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#1A3020]">
                    Humanitarian Program Verticals ({programs.length})
                  </h2>
                  <p className="text-xs text-[#5A5A40]">
                    Active sectors synced from Supabase `programs` table.
                  </p>
                </div>

                {programs.length === 0 ? (
                  <div className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] text-xs text-[#5A5A40]">
                    No programs seeded in Supabase yet. Click "Seed Initial Records" on the Overview tab to populate all 8 core verticals.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {programs.map((prog) => (
                      <div
                        key={prog.id}
                        className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider">
                            {prog.category.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] font-mono text-[#5A5A40] tabular-nums">
                            {prog.activeProjectsCount} Active Projects
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#1A3020]">{prog.title}</h3>
                        <p className="text-xs text-[#5A5A40] line-clamp-2">{prog.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: TRANSPARENCY & AUDITS CMS */}
            {activeTab === 'transparency' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#1A3020]">
                      Transparency, Audits &amp; Fund Allocations CMS
                    </h2>
                    <p className="text-xs text-[#5A5A40]">
                      Manage live governance policies, annual financial audits, and allocation percentages published to the public Transparency Portal.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      resetTransparencyForm();
                      setIsEditingTransparency(true);
                    }}
                    className="px-4 py-2 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Transparency Record</span>
                  </button>
                </div>

                {isEditingTransparency && (
                  <form
                    onSubmit={handleSaveTransparency}
                    className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#1A3020]">
                        {trId ? 'Edit Transparency Record' : 'Create Transparency Record'}
                      </h3>
                      <button
                        type="button"
                        onClick={resetTransparencyForm}
                        className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Record Type *
                        </label>
                        <select
                          value={trType}
                          onChange={(e) => setTrType(e.target.value as TransparencyRecordType)}
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        >
                          <option value="policy">Governance Policy</option>
                          <option value="audit">Annual Audit / Regulatory Filing</option>
                          <option value="allocation">Fund Allocation Breakdown</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Category *
                        </label>
                        <input
                          type="text"
                          required
                          value={trCategory}
                          onChange={(e) => setTrCategory(e.target.value)}
                          placeholder="e.g. Financial Governance"
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Fiscal Year / Period
                        </label>
                        <input
                          type="text"
                          value={trFiscalYear}
                          onChange={(e) => setTrFiscalYear(e.target.value)}
                          placeholder="2026"
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Document or Allocation Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={trTitle}
                          onChange={(e) => setTrTitle(e.target.value)}
                          placeholder="e.g. Direct Field Programs"
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Allocation % (if allocation)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={trPercent}
                          onChange={(e) => setTrPercent(e.target.value)}
                          placeholder="88"
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Public Summary *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={trSummary}
                        onChange={(e) => setTrSummary(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Full Charter / Audit Findings Text
                      </label>
                      <textarea
                        rows={4}
                        value={trFullText}
                        onChange={(e) => setTrFullText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Optional External PDF URL
                        </label>
                        <input
                          type="url"
                          value={trDocUrl}
                          onChange={(e) => setTrDocUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                          Display Order
                        </label>
                        <input
                          type="number"
                          value={trOrder}
                          onChange={(e) => setTrOrder(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A3020]">
                        <input
                          type="checkbox"
                          checked={trPublished}
                          onChange={(e) => setTrPublished(e.target.checked)}
                          className="w-4 h-4 text-[#F27D26]"
                        />
                        <span>Published on Public Transparency Portal</span>
                      </label>

                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Save to Supabase
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#FDFCF8] text-[#5A5A40] font-bold border-b border-[#E6E2D3]">
                        <th className="p-3">Type</th>
                        <th className="p-3">Title &amp; Category</th>
                        <th className="p-3">Period / %</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6E2D3]">
                      {transparencyReports.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-[#5A5A40]">
                            No transparency records yet. Add policies, annual audits, or fund allocations above.
                          </td>
                        </tr>
                      ) : (
                        transparencyReports.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FDFCF8]">
                            <td className="p-3 uppercase font-bold text-[11px] text-[#F27D26]">
                              {item.recordType}
                            </td>
                            <td className="p-3">
                              <div className="font-bold text-[#1A3020]">{item.title}</div>
                              <div className="text-[11px] text-[#5A5A40]">{item.category}</div>
                            </td>
                            <td className="p-3 font-mono text-[#1A3020] tabular-nums">
                              {item.allocationPercent !== undefined
                                ? `${item.allocationPercent}%`
                                : item.fiscalYear || '—'}
                            </td>
                            <td className="p-3">
                              <span
                                className={`text-[11px] font-bold uppercase ${
                                  item.isPublished !== false ? 'text-[#1A3020]' : 'text-[#5A5A40]'
                                }`}
                              >
                                {item.isPublished !== false ? 'Published' : 'Draft'}
                              </span>
                            </td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditTransparency(item)}
                                  className="text-[#1A3020] hover:text-[#F27D26] p-1 cursor-pointer"
                                  title="Edit record"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                {confirmDeleteTrId === item.id ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTransparency(item.id)}
                                      className="px-2 py-0.5 bg-rose-700 text-white text-[10px] font-bold rounded-md cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteTrId(null)}
                                      className="px-2 py-0.5 bg-[#E6E2D3] text-[#1A3020] text-[10px] font-semibold rounded-md cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteTrId(item.id)}
                                    className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                                    title="Delete record"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: DONATIONS & LEDGER */}
            {activeTab === 'donations' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#1A3020]">Charitable Financial Ledger</h2>
                    <p className="text-xs text-[#5A5A40]">
                      Live Supabase log of contributions, currencies, and receipts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const csvContent =
                        'data:text/csv;charset=utf-8,' +
                        ['Receipt,Donor,Email,Fund,Currency,Amount,USD,Reference,Date'].join(',') +
                        '\n' +
                        donations
                          .map(
                            (d) =>
                              `"${d.receiptNumber}","${d.donorName}","${d.donorEmail}","${d.fundCategory}","${d.currency}",${d.originalAmount},${d.amountUSD},"${d.transactionReference}","${d.createdAt}"`
                          )
                          .join('\n');
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement('a');
                      link.setAttribute('href', encodedUri);
                      link.setAttribute(
                        'download',
                        `albernath_ledger_export_${new Date().toISOString().slice(0, 10)}.csv`
                      );
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    className="px-4 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Ledger CSV</span>
                  </button>
                </div>

                <div className="bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#FDFCF8] text-[#5A5A40] font-bold border-b border-[#E6E2D3]">
                        <th className="p-3">Receipt #</th>
                        <th className="p-3">Donor Name</th>
                        <th className="p-3">Designated Fund</th>
                        <th className="p-3">Payment Rail</th>
                        <th className="p-3">Original Amount</th>
                        <th className="p-3">USD Value</th>
                        <th className="p-3">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6E2D3] font-medium">
                      {donations.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-6 text-center text-[#5A5A40]">
                            No donations recorded in Supabase yet.
                          </td>
                        </tr>
                      ) : (
                        donations.map((d) => (
                          <tr key={d.id} className="hover:bg-[#FDFCF8]">
                            <td className="p-3 font-mono font-bold text-[#1A3020]">
                              {d.receiptNumber}
                            </td>
                            <td className="p-3 text-[#1A3020]">
                              <div>{d.donorName}</div>
                              <div className="text-[10px] text-[#5A5A40]">{d.donorEmail}</div>
                            </td>
                            <td className="p-3 text-[#5A5A40]">{d.fundCategory}</td>
                            <td className="p-3 uppercase font-mono text-[10px] text-[#5A5A40]">
                              {d.paymentMethod}
                            </td>
                            <td className="p-3 font-mono text-[#1A3020] tabular-nums">
                              {d.currency} {d.originalAmount.toLocaleString()}
                            </td>
                            <td className="p-3 font-mono font-bold text-[#1A3020] tabular-nums">
                              ${d.amountUSD.toLocaleString()}
                            </td>
                            <td className="p-3 font-mono text-[10px] text-[#5A5A40]">
                              {d.transactionReference}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: VOLUNTEERS */}
            {activeTab === 'volunteers' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#1A3020]">Volunteer Applications</h2>
                  <p className="text-xs text-[#5A5A40]">
                    Review volunteer profiles, skills, and safeguarding pledges.
                  </p>
                </div>

                {volunteers.length === 0 ? (
                  <div className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] text-xs text-[#5A5A40]">
                    No volunteer applications submitted to Supabase yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {volunteers.map((vol) => (
                      <div
                        key={vol.id}
                        className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-[#1A3020]">{vol.fullName}</h3>
                            <p className="text-xs text-[#5A5A40]">
                              {vol.profession} · {vol.locationCity}, {vol.country} · {vol.phone} ·{' '}
                              {vol.email}
                            </p>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                              vol.status === 'approved' || vol.status === 'accepted'
                                ? 'bg-[#1A3020] text-[#FDFCF8]'
                                : vol.status === 'reviewed' || vol.status === 'reviewing'
                                ? 'bg-[#E6E2D3] text-[#1A3020]'
                                : vol.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-[#F27D26] text-white'
                            }`}
                          >
                            {vol.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FDFCF8] p-3 rounded-xl border border-[#E6E2D3]">
                          <div>
                            <strong className="text-[#1A3020]">Area of Interest: </strong>
                            <span className="text-[#5A5A40]">
                              {vol.areaOfInterest} ({vol.availability})
                            </span>
                          </div>
                          <div>
                            <strong className="text-[#1A3020]">Skills: </strong>
                            <span className="text-[#5A5A40]">{vol.skills.join(', ')}</span>
                          </div>
                        </div>

                        {vol.motivation && (
                          <p className="text-xs text-[#5A5A40] italic">"{vol.motivation}"</p>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-[#E6E2D3] text-xs">
                          <span className="text-[10px] text-[#5A5A40]">
                            Safeguarding Pledge:{' '}
                            {vol.hasChildProtectionConsent ? 'Verified ✓' : 'Pending'}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateVolunteer(vol.id, 'approved')}
                              className="px-3 py-1 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-lg cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateVolunteer(vol.id, 'reviewed')}
                              className="px-3 py-1 bg-[#E6E2D3] hover:bg-[#d8d3c2] text-[#1A3020] text-xs font-bold rounded-lg cursor-pointer"
                            >
                              Mark Reviewed
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: SAFEGUARDING */}
            {activeTab === 'safeguarding' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#1A3020] flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-[#F27D26]" />
                    <span>Child Safeguarding Confidential Triage Desk</span>
                  </h2>
                  <p className="text-xs text-[#5A5A40]">
                    RLS-protected channel streamed live via Supabase Realtime for child protection officers.
                  </p>
                </div>

                {safeguardingReports.length === 0 ? (
                  <div className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] text-xs text-[#5A5A40]">
                    No safeguarding incident reports currently logged. New submissions trigger a live Realtime alert automatically.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {safeguardingReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono font-bold text-[#1A3020]">
                              {rep.referenceNumber}
                            </span>
                            <span
                              className={`ml-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                rep.urgencyLevel === 'critical'
                                  ? 'bg-rose-600 text-white'
                                  : rep.urgencyLevel === 'high'
                                  ? 'bg-[#F27D26] text-white'
                                  : 'bg-[#E6E2D3] text-[#1A3020]'
                              }`}
                            >
                              {rep.urgencyLevel} Urgency
                            </span>
                          </div>
                          <span className="text-[11px] text-[#5A5A40]">
                            {new Date(rep.createdAt || rep.submittedAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="text-xs text-[#1A3020] space-y-1">
                          <p>
                            <strong>Location:</strong> {rep.incidentLocation}
                          </p>
                          <p>
                            <strong>Reporter Type:</strong>{' '}
                            {rep.reporterType === 'confidential'
                              ? '100% Anonymous'
                              : `${rep.reporterName || 'Named Reporter'} (${
                                  rep.reporterEmail || rep.reporterPhone || 'No contact provided'
                                })`}
                          </p>
                        </div>

                        <div className="p-3 bg-[#FDFCF8] rounded-xl text-xs text-[#1A3020] border border-[#E6E2D3]">
                          {rep.incidentDetails}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#E6E2D3] text-xs">
                          <span className="font-bold text-[#1A3020]">
                            Status: {rep.status.toUpperCase()}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateSafeguarding(rep.id, 'investigating')}
                              className="px-3 py-1 bg-[#F27D26] text-white font-bold rounded-lg text-xs cursor-pointer"
                            >
                              Set Investigating
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateSafeguarding(rep.id, 'resolved')}
                              className="px-3 py-1 bg-[#1A3020] text-[#FDFCF8] font-bold rounded-lg text-xs cursor-pointer"
                            >
                              Mark Resolved
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: INQUIRIES & PARTNERSHIPS */}
            {activeTab === 'inquiries' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#1A3020]">
                    Partnerships &amp; Contact Inquiries
                  </h2>
                  <p className="text-xs text-[#5A5A40]">
                    Proposals and inquiries received in Supabase from partners and supporters.
                  </p>
                </div>

                {partnerships.length === 0 && messages.length === 0 ? (
                  <div className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] text-xs text-[#5A5A40]">
                    No partnership proposals or contact inquiries recorded yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {partnerships.map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-[#F27D26] text-white font-bold text-[10px] rounded-md uppercase">
                            {p.partnershipType || p.organizationType} Partnership
                          </span>
                          <span className="text-[11px] text-[#5A5A40]">
                            {new Date(p.createdAt || p.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#1A3020]">{p.organizationName}</h3>
                        <p className="text-xs text-[#5A5A40]">
                          Contact: {p.contactPerson} · {p.email} · {p.phone}
                        </p>
                        <p className="text-xs text-[#1A3020] bg-[#FDFCF8] p-3 rounded-xl border border-[#E6E2D3]">
                          {p.proposalDetails || p.message}
                        </p>
                      </div>
                    ))}

                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 bg-[#1A3020] text-[#FDFCF8] font-bold text-[10px] rounded-md uppercase">
                            General Message: {m.subject}
                          </span>
                          <span className="text-[11px] text-[#5A5A40]">
                            {new Date(m.createdAt || m.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#1A3020]">
                          {m.fullName || m.name} ({m.email})
                        </h3>
                        <p className="text-xs text-[#1A3020] bg-[#FDFCF8] p-3 rounded-xl border border-[#E6E2D3]">
                          {m.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: NEWS & STORIES CMS */}
            {activeTab === 'news_stories' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#1A3020]">
                      News &amp; Stories Editorial CMS ({posts.length} Field Articles)
                    </h2>
                    <p className="text-xs text-[#5A5A40]">
                      Compose new SEO-optimized field articles, edit existing stories, sync with Supabase, and export Complete HTML, Markdown, Gutenberg, Rank Math SEO, or JSON-LD Schema.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingArticle(null);
                        setIsComposingArticle((prev) => !prev);
                      }}
                      className="px-4 py-2.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-[#F27D26]" />
                      <span>{isComposingArticle && !editingArticle ? 'Hide Composer' : 'New SEO Article'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={supabaseSyncStatus.busy}
                      onClick={handleSyncEditorialToSupabase}
                      className="px-4 py-2.5 bg-[#F27D26] hover:bg-[#d96b1c] disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Database className="w-4 h-4" />
                      <span>
                        {supabaseSyncStatus.busy
                          ? 'Syncing Supabase...'
                          : 'Sync Editorial Library'}
                      </span>
                    </button>
                  </div>
                </div>

                {isComposingArticle && (
                  <SeoArticleComposer
                    key={editingArticle?.id || 'new-article'}
                    editingPost={editingArticle}
                    allPosts={posts}
                    onCancel={() => {
                      setIsComposingArticle(false);
                      setEditingArticle(null);
                    }}
                    onSaved={async (savedPost, savedId, alsoStory) => {
                      await onRefreshAllData();
                      setSelectedArticleId(savedId);
                      setIsComposingArticle(false);
                      setEditingArticle(null);
                      notify(
                        true,
                        alsoStory
                          ? `Saved "${savedPost.title}" with SEO metadata to Field Articles & Stories of Hope.`
                          : `Saved "${savedPost.title}" with full SEO metadata to live Supabase.`
                      );
                    }}
                  />
                )}

                {supabaseSyncStatus.message && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-semibold border ${
                      supabaseSyncStatus.ok === false
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-[#1A3020] border-[#24422c] text-[#FDFCF8]'
                    }`}
                  >
                    {supabaseSyncStatus.message}
                  </div>
                )}

                <div className="bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] overflow-hidden shadow-2xs">
                  <div className="p-4 border-b border-[#E6E2D3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-[#5A5A40] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cmsSearch}
                        onChange={(e) => setCmsSearch(e.target.value)}
                        placeholder="Filter articles by title, category, or district..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020] focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#5A5A40] tabular-nums">
                      Showing {filteredCmsPosts.length} of {posts.length} articles · Click any row to inspect exports
                    </span>
                  </div>

                  <div className="overflow-x-auto max-h-80 overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="sticky top-0 bg-[#FDFCF8] z-10">
                        <tr className="text-[#5A5A40] font-bold border-b border-[#E6E2D3]">
                          <th className="p-3">Article Title &amp; Author</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Words</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6E2D3]">
                        {filteredCmsPosts.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-[#5A5A40]">
                              No articles in Supabase yet. Click "New SEO Article" or "Sync Editorial Library" above.
                            </td>
                          </tr>
                        ) : (
                          filteredCmsPosts.map((post) => {
                            const isSelected = selectedCmsPost?.id === post.id;
                            const words = countArticleWords(post);
                            return (
                              <tr
                                key={post.id}
                                onClick={() => setSelectedArticleId(post.id)}
                                className={`cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#FDFCF8] ring-1 ring-inset ring-[#F27D26]'
                                    : 'hover:bg-[#FDFCF8]/70'
                                }`}
                              >
                                <td className="p-3">
                                  <div className="font-bold text-[#1A3020] line-clamp-1">
                                    {post.title}
                                  </div>
                                  <div className="text-[11px] text-[#5A5A40]">
                                    {post.author} · {post.date}
                                  </div>
                                </td>
                                <td className="p-3 whitespace-nowrap text-[#1A3020] font-semibold">
                                  {post.category}
                                </td>
                                <td className="p-3 whitespace-nowrap font-mono text-[#1A3020] tabular-nums">
                                  {words.toLocaleString()}
                                </td>
                                <td className="p-3 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTogglePostPublish(post.id);
                                    }}
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer ${
                                      post.isPublished !== false
                                        ? 'bg-[#1A3020] text-[#FDFCF8]'
                                        : 'bg-[#E6E2D3] text-[#5A5A40]'
                                    }`}
                                  >
                                    {post.isPublished !== false ? 'Published' : 'Hidden'}
                                  </button>
                                </td>
                                <td className="p-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setPreviewPost(post);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-[#FDFCF8] border border-[#E6E2D3] hover:border-[#1A3020] text-[#1A3020] font-semibold text-[11px] cursor-pointer"
                                    >
                                      Preview
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingArticle(post);
                                        setIsComposingArticle(true);
                                      }}
                                      className="p-1.5 rounded-lg bg-[#FDFCF8] border border-[#E6E2D3] hover:border-[#F27D26] text-[#1A3020] cursor-pointer"
                                      title="Edit article & SEO"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedArticleId(post.id);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-[#F27D26]/15 text-[#F27D26] font-bold text-[11px] cursor-pointer"
                                    >
                                      Export
                                    </button>
                                    {confirmDeleteArticleId === post.id ? (
                                      <>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteArticle(post.id);
                                          }}
                                          className="px-2 py-1 bg-rose-700 text-white text-[10px] font-bold rounded-md cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setConfirmDeleteArticleId(null);
                                          }}
                                          className="px-2 py-1 bg-[#E6E2D3] text-[#1A3020] text-[10px] font-semibold rounded-md cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setConfirmDeleteArticleId(post.id);
                                        }}
                                        className="p-1.5 text-rose-600 hover:text-rose-800 rounded-md cursor-pointer"
                                        title="Delete article"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {selectedCmsPost && (
                  <div className="bg-[#F5F2EA] p-5 sm:p-6 rounded-2xl border border-[#E6E2D3] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6E2D3]">
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#F27D26]">
                          CMS Export Inspector · {selectedCmsPost.category}
                        </span>
                        <h3 className="text-sm font-bold text-[#1A3020] line-clamp-1">
                          {selectedCmsPost.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyExport(selectedCmsPost)}
                          className="px-3.5 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedExport ? (
                            <Check className="w-3.5 h-3.5 text-[#F27D26]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedExport ? 'Copied' : 'Copy Output'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadExport(selectedCmsPost)}
                          className="px-3.5 py-2 bg-[#FDFCF8] hover:bg-[#E6E2D3] border border-[#E6E2D3] text-[#1A3020] text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ['html', 'Complete HTML'],
                          ['markdown', 'Markdown'],
                          ['gutenberg', 'WordPress Gutenberg'],
                          ['seo', 'Rank Math SEO'],
                          ['schema', 'JSON-LD Schema'],
                          ['prompt_social', 'Image Prompt & Social']
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setExportFormatTab(key)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            exportFormatTab === key
                              ? 'bg-[#F27D26] text-white'
                              : 'bg-[#FDFCF8] text-[#5A5A40] border border-[#E6E2D3] hover:text-[#1A3020]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {exportFormatTab === 'prompt_social' ? (
                      <div className="space-y-4">
                        <div className="bg-[#FDFCF8] p-4 rounded-xl border border-[#E6E2D3] space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A3020]">
                            Documentary Featured Image Prompt
                          </h4>
                          <p className="text-xs text-[#5A5A40] leading-relaxed">
                            {selectedCmsPost.featuredImagePrompt || 'Not specified'}
                          </p>
                          <p className="text-[11px] text-[#1A3020] pt-1 border-t border-[#E6E2D3]">
                            <strong>Alt Text:</strong>{' '}
                            {selectedCmsPost.imageAltText || selectedCmsPost.title}
                          </p>
                        </div>

                        {selectedCmsPost.socialExcerpts && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {(
                              [
                                ['Facebook', selectedCmsPost.socialExcerpts.facebook],
                                ['LinkedIn', selectedCmsPost.socialExcerpts.linkedin],
                                ['X / Twitter', selectedCmsPost.socialExcerpts.twitter],
                                ['Instagram', selectedCmsPost.socialExcerpts.instagram]
                              ] as const
                            ).map(([platform, text]) => (
                              <div
                                key={platform}
                                className="bg-[#FDFCF8] p-3.5 rounded-xl border border-[#E6E2D3] space-y-1"
                              >
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F27D26]">
                                  {platform}
                                </span>
                                <p className="text-xs text-[#1A3020] leading-relaxed">{text}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-[#1A3020] text-[#E6E2D3] p-4 rounded-xl border border-[#24422c] font-mono text-[11px] overflow-x-auto max-h-80 overflow-y-auto">
                        <pre className="whitespace-pre-wrap break-words">
                          {getActiveExportPayload(selectedCmsPost).text}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB: SETTINGS */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#1A3020]">
                    Foundation Configuration &amp; Registry Data
                  </h2>
                  <p className="text-xs text-[#5A5A40]">
                    Update official contact coordinates and Uganda NGO numbers directly in Supabase.
                  </p>
                </div>

                <form
                  onSubmit={handleSaveSettings}
                  className="bg-[#F5F2EA] p-6 rounded-2xl border border-[#E6E2D3] shadow-2xs space-y-4"
                >
                  {settingsSaved && (
                    <div className="p-3 bg-[#1A3020] text-[#FDFCF8] text-xs font-bold rounded-xl">
                      Site settings saved and synced live via Supabase.
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Uganda NGO Registration Number
                      </label>
                      <input
                        type="text"
                        value={ngoRegNum}
                        onChange={(e) => setNgoRegNum(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl font-mono focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Head Office Address
                      </label>
                      <input
                        type="text"
                        value={headOfficeAddress}
                        onChange={(e) => setHeadOfficeAddress(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Primary Voice Phone
                      </label>
                      <input
                        type="text"
                        value={phonePrimary}
                        onChange={(e) => setPhonePrimary(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                        Official WhatsApp Phone
                      </label>
                      <input
                        type="text"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      Global Announcement Banner Notice
                    </label>
                    <input
                      type="text"
                      value={announcementNotice}
                      onChange={(e) => setAnnouncementNotice(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Save Changes to Supabase
                  </button>
                </form>
              </div>
            )}

            {/* TAB: SUPABASE DATABASE & SQL MIGRATION CONSOLE */}
            {activeTab === 'database' && (
              <div className="space-y-6">
                <div className="bg-[#F5F2EA] p-5 rounded-2xl border border-[#E6E2D3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          supabaseHealth.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                        }`}
                      />
                      <span className="text-xs font-bold text-[#1A3020]">
                        {supabaseHealth.connected
                          ? 'Supabase Live Database Connected'
                          : 'Supabase Schema / Connection Notice'}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-[#5A5A40] break-all">
                      {SUPABASE_URL || 'VITE_SUPABASE_URL not set'}
                    </p>
                    <p className="text-[11px] text-[#5A5A40]">{supabaseHealth.message}</p>
                  </div>

                  <button
                    type="button"
                    disabled={seedingBusy}
                    onClick={handleSeedInitialData}
                    className="px-4 py-2 bg-[#1A3020] hover:bg-[#24422c] disabled:opacity-60 text-[#FDFCF8] font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                  >
                    {seedingBusy ? 'Seeding...' : 'Seed Initial Records to Supabase'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#1A3020] flex items-center gap-2">
                      <Database className="w-5 h-5 text-[#F27D26]" />
                      <span>Supabase PostgreSQL Schema, RLS &amp; Realtime Migration</span>
                    </h2>
                    <p className="text-xs text-[#5A5A40]">
                      Paste directly into your Supabase SQL Editor to create all 14 tables, RLS rules, Realtime publication, and starter seeds.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopySql}
                      className="px-4 py-2 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedSql ? 'SQL Copied' : 'Copy SQL Migration'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSql}
                      className="px-4 py-2 bg-[#F5F2EA] hover:bg-[#E6E2D3] border border-[#E6E2D3] text-[#1A3020] font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download .sql</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#1A3020] text-[#E6E2D3] p-6 rounded-2xl border border-[#24422c] font-mono text-xs overflow-x-auto max-h-96">
                  <pre>{SUPABASE_SQL_SCHEMA}</pre>
                </div>

                <div className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] space-y-1">
                  <h4 className="font-bold text-[#1A3020]">Supabase Deployment Steps:</h4>
                  <p className="text-[#5A5A40]">
                    1. Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your environment.
                  </p>
                  <p className="text-[#5A5A40]">
                    2. Open Supabase Dashboard → SQL Editor, paste the migration script above, and run it.
                  </p>
                  <p className="text-[#5A5A40]">
                    3. Create your Admin user under Authentication → Users, then click{' '}
                    <strong>Seed Initial Records to Supabase</strong> above.
                  </p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Live Preview Modal inside Admin CMS */}
      <ArticleReaderModal
        post={previewPost}
        allPosts={posts}
        onClose={() => setPreviewPost(null)}
        onSelectPost={setPreviewPost}
        onOpenDonate={() => {
          setPreviewPost(null);
          onNavigate('home');
        }}
        onOpenVolunteer={() => {
          setPreviewPost(null);
          onNavigate('get-involved');
        }}
      />
    </div>
  );
};
