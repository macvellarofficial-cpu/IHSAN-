import { createClient, SupabaseClient, Session } from '@supabase/supabase-js';
import {
  DonationRecord,
  VolunteerApplication,
  PartnershipInquiry,
  ContactMessage,
  SafeguardingReport,
  Project,
  Program,
  Story,
  BlogPost,
  SiteSettings,
  ImpactMetric,
  TeamMember,
  TransparencyReport,
  AdminRole
} from '../types';
import { ARTICLE_IMAGES } from '../data/articleImages';
import {
  EDITORIAL_POSTS_BY_ID,
  EDITORIAL_POSTS_BY_SLUG,
  EDITORIAL_STORIES_BY_ID,
  EDITORIAL_STORIES_BY_SLUG,
  LEGACY_SAMPLE_POST_IDS,
  LEGACY_SAMPLE_POST_SLUGS,
  LEGACY_SAMPLE_STORY_IDS,
  LEGACY_SAMPLE_STORY_SLUGS
} from '../data/editorialArticles';

export const SUPABASE_URL: string = (import.meta.env.VITE_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY: string = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    /^https?:\/\//i.test(SUPABASE_URL) &&
    !SUPABASE_ANON_KEY.includes('your_supabase_anon_key')
  );
};

// Reusable Supabase client strictly initialized from Vite environment variables
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    })
  : null;

const getClient = (): SupabaseClient | null => supabase;

export const getSupabaseHealthStatus = async (): Promise<{
  configured: boolean;
  connected: boolean;
  message: string;
  projectUrl: string;
}> => {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      configured: false,
      connected: false,
      message: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.',
      projectUrl: SUPABASE_URL
    };
  }

  try {
    const { error } = await supabase.from('site_settings').select('id').limit(1);
    if (error) {
      return {
        configured: true,
        connected: false,
        message: `Connected to endpoint, pending schema or RLS setup: ${error.message}`,
        projectUrl: SUPABASE_URL
      };
    }
    return {
      configured: true,
      connected: true,
      message: 'Live Supabase database connected.',
      projectUrl: SUPABASE_URL
    };
  } catch (err: any) {
    return {
      configured: true,
      connected: false,
      message: err?.message || 'Unable to verify Supabase endpoint.',
      projectUrl: SUPABASE_URL
    };
  }
};

export const checkSupabaseConnection = async (): Promise<{
  connected: boolean;
  message: string;
  projectUrl: string;
}> => {
  const status = await getSupabaseHealthStatus();
  return {
    connected: status.connected,
    message: status.message,
    projectUrl: status.projectUrl
  };
};

// ============================================================================
// AUTHENTICATION HELPERS (Required for Authenticated Admin RLS Writes)
// ============================================================================

export interface AuthSessionState {
  isAuthenticated: boolean;
  userId: string;
  email: string;
  fullName: string;
  role: AdminRole;
}

const resolveProfileForSession = async (session: Session): Promise<AuthSessionState> => {
  const fallback: AuthSessionState = {
    isAuthenticated: true,
    userId: session.user.id,
    email: session.user.email || '',
    fullName: (session.user.user_metadata?.full_name as string) || session.user.email || 'Secretariat Administrator',
    role: 'super_admin'
  };

  if (!supabase) return fallback;

  try {
    const { data } = await supabase
      .from('profiles')
      .select('full_name, role, email')
      .eq('id', session.user.id)
      .maybeSingle();

    if (data) {
      return {
        isAuthenticated: true,
        userId: session.user.id,
        email: data.email || fallback.email,
        fullName: data.full_name || fallback.fullName,
        role: (data.role as AdminRole) || 'super_admin'
      };
    }
  } catch {
    // Profile row optional; authenticated session still satisfies RLS
  }
  return fallback;
};

export const getCurrentAdminSession = async (): Promise<AuthSessionState | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    if (!data.session) return null;
    return await resolveProfileForSession(data.session);
  } catch {
    return null;
  }
};

export const signInAdminWithSupabase = async (
  email: string,
  password: string
): Promise<{ ok: boolean; session?: AuthSessionState; error?: string }> => {
  const client = getClient();
  if (!client) {
    return {
      ok: false,
      error: 'Supabase environment variables are not configured.'
    };
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error || !data.session) {
      return {
        ok: false,
        error: error?.message || 'Invalid credentials.'
      };
    }
    const resolved = await resolveProfileForSession(data.session);
    return { ok: true, session: resolved };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || 'Sign-in failed.'
    };
  }
};

export const signOutAdminFromSupabase = async (): Promise<void> => {
  const client = getClient();
  if (!client) return;
  try {
    await client.auth.signOut();
  } catch {
    // ignore
  }
};

export const subscribeToAdminAuthChanges = (
  callback: (session: AuthSessionState | null) => void
): (() => void) => {
  const client = getClient();
  if (!client) return () => {};
  const {
    data: { subscription }
  } = client.auth.onAuthStateChange((_event, session) => {
    if (!session) {
      callback(null);
      return;
    }
    resolveProfileForSession(session)
      .then(callback)
      .catch(() => callback(null));
  });
  return () => {
    subscription.unsubscribe();
  };
};

// ============================================================================
// ROW MAPPERS
// ============================================================================

export const mapProjectRow = (row: any): Project => ({
  id: row.id,
  title: row.title || '',
  slug: row.slug || '',
  category: row.category || 'education',
  status: row.status || 'ongoing',
  location: row.location || 'Uganda',
  country: row.country || 'Uganda',
  region: row.region || 'Central Uganda',
  heroImage: row.hero_image || ARTICLE_IMAGES.lubowaCommunity,
  galleryImages: Array.isArray(row.gallery_images) ? row.gallery_images : [],
  situation: row.situation || '',
  objective: row.objective || '',
  plannedActivities: Array.isArray(row.planned_activities) ? row.planned_activities : [],
  targetBeneficiaries: row.target_beneficiaries || '',
  targetBeneficiariesNote: row.target_beneficiaries_note || undefined,
  amountRequired: Number(row.amount_required) || 0,
  amountRaised: Number(row.amount_raised) || 0,
  featured: Boolean(row.featured),
  urgentAppeal: Boolean(row.urgent_appeal),
  verifiedData: row.verified_data !== false,
  startDate: row.start_date || '',
  completionDate: row.completion_date || undefined,
  updates: Array.isArray(row.updates) ? row.updates : []
});

export const mapProgramRow = (row: any): Program => ({
  id: row.id,
  slug: row.slug || '',
  title: row.title || '',
  category: row.category || 'education',
  tagline: row.tagline || '',
  description: row.description || '',
  detailedScope: Array.isArray(row.detailed_scope) ? row.detailed_scope : [],
  keyObjectives: Array.isArray(row.key_objectives) ? row.key_objectives : [],
  image: row.image_url || row.image || ARTICLE_IMAGES.lubowaCommunity,
  iconName: row.icon_name || 'Heart',
  activeProjectsCount: Number(row.active_projects_count) || 1,
  highlightColor: row.highlight_color || undefined
});

export const mapDonationRow = (row: any): DonationRecord => ({
  id: row.id,
  donorName: row.donor_name || 'Anonymous Supporter',
  donorEmail: row.donor_email || '',
  donorPhone: row.donor_phone || undefined,
  amountUSD: Number(row.amount_usd) || 0,
  currency: row.currency || 'USD',
  originalAmount: Number(row.original_amount) || Number(row.amount_usd) || 0,
  frequency: row.frequency || 'one_time',
  fundCategory: row.fund_category || 'General Fund',
  paymentMethod: row.payment_method || 'card',
  status: row.status || 'completed',
  transactionReference: row.transaction_reference || `TXN-${Date.now()}`,
  receiptNumber: row.receipt_number || `REC-${Date.now()}`,
  isAnonymous: Boolean(row.is_anonymous),
  notes: row.notes || undefined,
  createdAt: row.created_at || new Date().toISOString()
});

export const mapVolunteerRow = (row: any): VolunteerApplication => ({
  id: row.id,
  fullName: row.full_name || '',
  email: row.email || '',
  phone: row.phone || '',
  country: row.country || '',
  locationCity: row.location_city || '',
  profession: row.profession || '',
  skills: Array.isArray(row.skills) ? row.skills : row.skills ? [row.skills] : [],
  areaOfInterest: row.area_of_interest || '',
  availability: row.availability || 'flexible',
  experienceSummary: row.experience_summary || '',
  motivation: row.motivation || '',
  hasChildProtectionConsent: row.has_child_protection_consent !== false,
  status: row.status || 'new',
  adminNotes: row.admin_notes || undefined,
  submittedAt: row.created_at || row.submitted_at || new Date().toISOString()
});

export const mapPartnershipRow = (row: any): PartnershipInquiry => ({
  id: row.id,
  organizationName: row.organization_name || '',
  organizationType: row.organization_type || 'ngo',
  contactPerson: row.contact_person || '',
  email: row.email || '',
  phone: row.phone || '',
  country: row.country || '',
  partnershipScope: row.partnership_scope || row.partnership_type || 'Program Funding & Grants',
  partnershipType: row.partnership_type || row.partnership_scope,
  proposalDetails: row.message || row.proposal_details || '',
  message: row.message || row.proposal_details || '',
  status: row.status || 'new',
  submittedAt: row.created_at || new Date().toISOString(),
  createdAt: row.created_at || new Date().toISOString()
});

export const mapContactMessageRow = (row: any): ContactMessage => ({
  id: row.id,
  name: row.name || row.full_name || '',
  fullName: row.full_name || row.name || '',
  email: row.email || '',
  phone: row.phone || undefined,
  subject: row.subject || '',
  message: row.message || '',
  submittedAt: row.created_at || new Date().toISOString(),
  createdAt: row.created_at || new Date().toISOString(),
  isRead: Boolean(row.is_read),
  isReplied: Boolean(row.is_replied)
});

export const mapSafeguardingRow = (row: any): SafeguardingReport => ({
  id: row.id,
  referenceNumber: row.reference_number || `SAFE-${Date.now()}`,
  reporterType: row.reporter_type || 'confidential',
  reporterName: row.reporter_name || undefined,
  reporterEmail: row.reporter_email || undefined,
  reporterPhone: row.reporter_phone || undefined,
  incidentLocation: row.incident_location || '',
  incidentDate: row.incident_date || undefined,
  incidentDetails: row.incident_details || '',
  urgencyLevel: row.urgency_level || 'high',
  status: row.status || 'received',
  investigationNotes: row.investigation_notes || row.admin_notes || undefined,
  adminNotes: row.investigation_notes || row.admin_notes || undefined,
  submittedAt: row.created_at || new Date().toISOString(),
  createdAt: row.created_at || new Date().toISOString()
});

export const mapTransparencyRow = (row: any): TransparencyReport => ({
  id: row.id,
  recordType: row.record_type || 'policy',
  title: row.title || '',
  category: row.category || 'Governance',
  summary: row.summary || '',
  fullText: row.full_text || undefined,
  fiscalYear: row.fiscal_year || undefined,
  allocationPercent:
    row.allocation_percent !== null && row.allocation_percent !== undefined
      ? Number(row.allocation_percent)
      : undefined,
  documentUrl: row.document_url || undefined,
  displayOrder: Number(row.display_order) || 0,
  isPublished: row.is_published !== false,
  updatedAt: row.updated_at || row.created_at || undefined
});

export const mapBlogPostRow = (row: any): BlogPost => {
  const canonical = EDITORIAL_POSTS_BY_SLUG[row.slug] || EDITORIAL_POSTS_BY_ID[row.id];
  const remoteImage = typeof row.featured_image === 'string' ? row.featured_image : '';
  const hasLegacyUnsplash = !remoteImage || /images\.unsplash\.com/i.test(remoteImage);
  const formattedDate = row.created_at
    ? new Date(row.created_at).toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric'
      })
    : 'March 01, 2026';

  if (canonical) {
    return {
      ...canonical,
      id: row.id || canonical.id,
      title: row.title || canonical.title,
      category: row.category || canonical.category,
      author: row.author || canonical.author,
      featuredImage: hasLegacyUnsplash ? canonical.featuredImage : remoteImage,
      imageAltText: row.image_alt_text || canonical.imageAltText,
      featuredImagePrompt: row.featured_image_prompt || canonical.featuredImagePrompt,
      seoTitle: row.seo_title || canonical.seoTitle,
      metaDescription: row.meta_description || canonical.metaDescription,
      summary: row.summary || canonical.summary,
      featuredQuote: row.featured_quote || canonical.featuredQuote,
      pullQuotes:
        Array.isArray(row.pull_quotes) && row.pull_quotes.length > 0
          ? row.pull_quotes
          : canonical.pullQuotes,
      sections:
        Array.isArray(row.sections) && row.sections.length > 0
          ? row.sections
          : canonical.sections,
      content: row.content || canonical.content,
      tags: Array.isArray(row.tags) && row.tags.length > 0 ? row.tags : canonical.tags,
      focusKeywords:
        Array.isArray(row.focus_keywords) && row.focus_keywords.length > 0
          ? row.focus_keywords
          : canonical.focusKeywords,
      readingTime: row.reading_time || canonical.readingTime,
      location: row.location || canonical.location,
      donateCategory: row.donate_category || canonical.donateCategory,
      ctaHeadline: row.cta_headline || canonical.ctaHeadline,
      ctaBody: row.cta_body || canonical.ctaBody,
      safeguardingNotice: row.safeguarding_notice || canonical.safeguardingNotice,
      impactOutcome: row.impact_outcome || canonical.impactOutcome,
      relatedArticleIds:
        Array.isArray(row.related_article_ids) && row.related_article_ids.length > 0
          ? row.related_article_ids
          : canonical.relatedArticleIds,
      socialExcerpts:
        row.social_excerpts &&
        typeof row.social_excerpts === 'object' &&
        Object.keys(row.social_excerpts).length > 0
          ? row.social_excerpts
          : canonical.socialExcerpts,
      isPublished: row.is_published !== false
    };
  }

  return {
    id: row.id,
    title: row.title || '',
    slug: row.slug || '',
    category: row.category || 'Foundation News',
    author: row.author || 'Albernath Communications Team',
    date: formattedDate,
    readingTime: row.reading_time || row.read_time || '8 min read',
    featuredImage: hasLegacyUnsplash ? ARTICLE_IMAGES.lubowaCommunity : remoteImage,
    imageAltText: row.image_alt_text || row.title || '',
    featuredImagePrompt: row.featured_image_prompt || undefined,
    seoTitle: row.seo_title || row.title || '',
    metaDescription: row.meta_description || row.summary || '',
    focusKeywords: Array.isArray(row.focus_keywords) ? row.focus_keywords : [],
    summary: row.summary || '',
    featuredQuote: row.featured_quote || undefined,
    pullQuotes: Array.isArray(row.pull_quotes) ? row.pull_quotes : undefined,
    sections: Array.isArray(row.sections) ? row.sections : undefined,
    content: row.content || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    location: row.location || 'Uganda',
    donateCategory: row.donate_category || undefined,
    ctaHeadline: row.cta_headline || undefined,
    ctaBody: row.cta_body || undefined,
    safeguardingNotice: row.safeguarding_notice || undefined,
    impactOutcome: row.impact_outcome || undefined,
    relatedArticleIds: Array.isArray(row.related_article_ids) ? row.related_article_ids : [],
    socialExcerpts:
      row.social_excerpts &&
      typeof row.social_excerpts === 'object' &&
      Object.keys(row.social_excerpts).length > 0
        ? row.social_excerpts
        : undefined,
    isPublished: row.is_published !== false
  };
};

export const mapStoryRow = (row: any): Story => {
  const canonical = EDITORIAL_STORIES_BY_SLUG[row.slug] || EDITORIAL_STORIES_BY_ID[row.id];
  const remoteImage =
    typeof row.featured_image === 'string'
      ? row.featured_image
      : typeof row.hero_image === 'string'
      ? row.hero_image
      : '';
  const hasLegacyUnsplash = !remoteImage || /images\.unsplash\.com/i.test(remoteImage);

  if (canonical) {
    return {
      ...canonical,
      id: row.id || canonical.id,
      title: row.title || canonical.title,
      category: row.category || canonical.category,
      location: row.location || canonical.location,
      author: row.author || canonical.author,
      featuredImage: hasLegacyUnsplash ? canonical.featuredImage : remoteImage,
      summary: row.summary || canonical.summary,
      impactOutcome: row.impact_outcome || canonical.impactOutcome,
      safeguardingNotice: row.safeguarding_notice || canonical.safeguardingNotice,
      isPublished: row.is_published !== false
    };
  }

  return {
    id: row.id,
    title: row.title || '',
    slug:
      row.slug ||
      (row.title ? row.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') : `story-${row.id}`),
    category: row.category || 'Stories of Hope',
    location: row.location || 'Uganda',
    date:
      row.date ||
      (row.created_at
        ? new Date(row.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : '2026'),
    author: row.author || 'Field Communications Team',
    featuredImage: hasLegacyUnsplash ? ARTICLE_IMAGES.lubowaCommunity : remoteImage,
    imageAltText: row.image_alt_text || row.title || '',
    summary: row.summary || row.background || '',
    content: Array.isArray(row.content) ? row.content : [row.content || row.intervention || ''],
    fullStory: row.full_story || undefined,
    impactOutcome:
      row.impact_outcome || row.outcome || 'Improved community outcomes and child safety.',
    safeguardingNotice:
      row.safeguarding_notice ||
      'Names and identifying details protected in compliance with our Child Safeguarding Policy.',
    relatedProjectId: row.related_project_id || undefined,
    linkedArticleId: row.linked_article_id || undefined,
    isPublished: row.is_published !== false
  };
};

export const mapSiteSettingsRow = (row: any): SiteSettings => {
  const isLegacyName = !row.ngo_name || /ihsan/i.test(row.ngo_name);
  const isLegacyOffice = !row.head_office || /mutundwe/i.test(row.head_office);
  const isLegacyPhone = !row.contact_phone || /741\s*799\s*231/.test(row.contact_phone);
  const isLegacyWhatsapp = !row.whatsapp_number || /702\s*570\s*802/.test(row.whatsapp_number);
  const isLegacyEmail = !row.contact_email || /ihsanchildrensfoundation\.org/i.test(row.contact_email);
  const isLegacyFounders =
    !Array.isArray(row.founders) ||
    row.founders.some((f: string) => /hakimu|jeremiah|sulaiman|amina/i.test(f));

  const isLegacyReg =
    !row.ngo_registration_number || /ADD VERIFIED REGISTRATION/i.test(row.ngo_registration_number);
  const resolvedOffice = isLegacyOffice ? 'Lubowa, Kampala, Uganda' : row.head_office;
  const resolvedPhone = isLegacyPhone ? '+256771034023' : row.contact_phone;
  const resolvedEmail = isLegacyEmail
    ? 'info@albernathchildrensfoundation.org'
    : row.contact_email;

  return {
    ngoName: isLegacyName ? "Albernath Children's Foundation" : row.ngo_name,
    headOffice: resolvedOffice,
    headOfficeAddress:
      !row.head_office_address || /mutundwe/i.test(row.head_office_address)
        ? resolvedOffice
        : row.head_office_address,
    foundedYear: row.founded_year || 2019,
    founders: isLegacyFounders
      ? ['Mr. Ssebandeke Nathan', 'Mr. Mawejje Herbert']
      : row.founders,
    ngoRegistrationNumber: isLegacyReg ? '80034605161571' : row.ngo_registration_number,
    isRegistrationVerified: isLegacyReg ? true : Boolean(row.is_registration_verified),
    contactPhone: resolvedPhone,
    phonePrimary:
      !row.phone_primary || /741\s*799\s*231/.test(row.phone_primary)
        ? resolvedPhone
        : row.phone_primary,
    whatsappNumber: isLegacyWhatsapp ? '+256771034023' : row.whatsapp_number,
    contactEmail: resolvedEmail,
    emailGeneral:
      !row.email_general || /ihsanchildrensfoundation\.org/i.test(row.email_general)
        ? resolvedEmail
        : row.email_general,
    officeHours: row.office_hours || 'Mon - Fri: 8:30 AM - 5:00 PM EAT',
    emergencyHotline:
      !row.emergency_hotline || /702\s*570\s*802/.test(row.emergency_hotline)
        ? '+256771034023'
        : row.emergency_hotline,
    announcementNotice:
      row.announcement_notice ||
      'Emergency School & Child Nutrition Relief Active: Supporting vulnerable children across Uganda.',
    showAnnouncement: row.show_announcement !== false
  };
};

export const mapImpactMetricRow = (row: any): ImpactMetric => ({
  id: row.id,
  label: row.label || '',
  value: row.value || '',
  isVerified: Boolean(row.is_verified),
  placeholderText: row.placeholder_text || 'Metric in field audit',
  iconName: row.icon_name || 'Users',
  description: row.description || ''
});

// ============================================================================
// ASYNCHRONOUS LIVE SUPABASE QUERIES
// ============================================================================

export const fetchProjectsFromSupabase = async (): Promise<Project[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map(mapProjectRow);
  } catch (err) {
    console.warn('Error fetching projects from Supabase:', err);
    return null;
  }
};

export const fetchProgramsFromSupabase = async (): Promise<Program[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('programs')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) return null;
    return (data || []).map(mapProgramRow);
  } catch (err) {
    console.warn('Error fetching programs from Supabase:', err);
    return null;
  }
};

export const fetchDonationsFromSupabase = async (): Promise<DonationRecord[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('donations')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map(mapDonationRow);
  } catch (err) {
    console.warn('Error fetching donations from Supabase:', err);
    return null;
  }
};

export const fetchVolunteersFromSupabase = async (): Promise<VolunteerApplication[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('volunteer_applications')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map(mapVolunteerRow);
  } catch (err) {
    console.warn('Error fetching volunteer applications from Supabase:', err);
    return null;
  }
};

export const fetchPartnershipsFromSupabase = async (): Promise<PartnershipInquiry[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('partnership_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map(mapPartnershipRow);
  } catch (err) {
    console.warn('Error fetching partnership requests from Supabase:', err);
    return null;
  }
};

export const fetchContactMessagesFromSupabase = async (): Promise<ContactMessage[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map(mapContactMessageRow);
  } catch (err) {
    console.warn('Error fetching contact messages from Supabase:', err);
    return null;
  }
};

export const fetchSafeguardingReportsFromSupabase = async (): Promise<SafeguardingReport[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('safeguarding_reports')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return (data || []).map(mapSafeguardingRow);
  } catch (err) {
    console.warn('Error fetching safeguarding reports from Supabase:', err);
    return null;
  }
};

export const fetchTransparencyReportsFromSupabase = async (): Promise<TransparencyReport[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('transparency_reports')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) return null;
    return (data || []).map(mapTransparencyRow);
  } catch (err) {
    console.warn('Error fetching transparency reports from Supabase:', err);
    return null;
  }
};

export const fetchBlogPostsFromSupabase = async (): Promise<BlogPost[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;

    return (data || [])
      .filter(
        (row: any) =>
          !LEGACY_SAMPLE_POST_IDS.includes(String(row.id)) &&
          !LEGACY_SAMPLE_POST_SLUGS.includes(String(row.slug))
      )
      .map(mapBlogPostRow);
  } catch (err) {
    console.warn('Error fetching blog posts from Supabase:', err);
    return null;
  }
};

export const fetchStoriesFromSupabase = async (): Promise<Story[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('stories')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;

    return (data || [])
      .filter(
        (row: any) =>
          !LEGACY_SAMPLE_STORY_IDS.includes(String(row.id)) &&
          !LEGACY_SAMPLE_STORY_SLUGS.includes(String(row.slug))
      )
      .map(mapStoryRow);
  } catch {
    return null;
  }
};

export const fetchSiteSettingsFromSupabase = async (): Promise<SiteSettings | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error || !data) return null;
    return mapSiteSettingsRow(data);
  } catch {
    return null;
  }
};

export const fetchImpactMetricsFromSupabase = async (): Promise<ImpactMetric[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client.from('impact_metrics').select('*');
    if (error) return null;
    return (data || []).map(mapImpactMetricRow);
  } catch {
    return null;
  }
};

export const fetchTeamMembersFromSupabase = async (): Promise<TeamMember[] | null> => {
  const client = getClient();
  if (!client) return null;
  try {
    const { data, error } = await client.from('profiles').select('*');
    if (!error && data && data.length > 0) {
      return data.map((d: any) => ({
        id: d.id,
        name: d.full_name || 'Secretariat Staff',
        role: d.role || 'Program Officer',
        category: 'management',
        bio: "Dedicated humanitarian professional serving with Albernath Children's Foundation.",
        isPlaceholderBio: false,
        photo: '/assets/aistudio/who_we_are_84661448.png'
      }));
    }
  } catch {
    // ignore
  }
  return null;
};

// ============================================================================
// MUTATIONS & SYNC SERVICES (Parameterized via Supabase SDK)
// ============================================================================

export const upsertProjectToSupabase = async (
  p: Project
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const row: Record<string, any> = {
      title: p.title,
      slug: p.slug,
      category: p.category,
      status: p.status,
      location: p.location,
      country: p.country,
      region: p.region,
      hero_image: p.heroImage,
      gallery_images: p.galleryImages || [],
      situation: p.situation,
      objective: p.objective,
      planned_activities: p.plannedActivities || [],
      target_beneficiaries: p.targetBeneficiaries,
      target_beneficiaries_note: p.targetBeneficiariesNote || null,
      amount_required: p.amountRequired,
      amount_raised: p.amountRaised,
      featured: Boolean(p.featured),
      urgent_appeal: Boolean(p.urgentAppeal),
      verified_data: p.verifiedData !== false,
      start_date: p.startDate || new Date().toISOString().split('T')[0],
      completion_date: p.completionDate || null,
      updates: p.updates || [],
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('projects').upsert(row, { onConflict: 'slug' });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to save project' };
  }
};

export const deleteProjectFromSupabase = async (
  id: string
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to delete project' };
  }
};

export const upsertTransparencyReportToSupabase = async (
  report: Omit<TransparencyReport, 'id'> & { id?: string }
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const payload: Record<string, any> = {
      record_type: report.recordType,
      title: report.title,
      category: report.category,
      summary: report.summary,
      full_text: report.fullText || null,
      fiscal_year: report.fiscalYear || null,
      allocation_percent:
        typeof report.allocationPercent === 'number' ? report.allocationPercent : null,
      document_url: report.documentUrl || null,
      display_order: Number(report.displayOrder) || 0,
      is_published: report.isPublished !== false,
      updated_at: new Date().toISOString()
    };
    const isUuid = report.id && /^[0-9a-f-]{36}$/i.test(report.id);
    const { error } = isUuid
      ? await client.from('transparency_reports').update(payload).eq('id', report.id!)
      : await client
          .from('transparency_reports')
          .upsert(payload, { onConflict: 'record_type,title' });

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to save transparency report' };
  }
};

export const deleteTransparencyReportFromSupabase = async (
  id: string
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const { error } = await client.from('transparency_reports').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to delete transparency report' };
  }
};

export const syncSiteSettingsToSupabase = async (
  settings: SiteSettings
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const { data: existing } = await client
      .from('site_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    const payload = {
      ngo_name: settings.ngoName,
      head_office: settings.headOffice,
      founded_year: settings.foundedYear,
      founders: settings.founders,
      ngo_registration_number: settings.ngoRegistrationNumber,
      is_registration_verified: settings.isRegistrationVerified,
      contact_phone: settings.contactPhone,
      whatsapp_number: settings.whatsappNumber,
      contact_email: settings.contactEmail,
      office_hours: settings.officeHours,
      emergency_hotline: settings.emergencyHotline,
      announcement_notice: settings.announcementNotice,
      show_announcement: settings.showAnnouncement,
      updated_at: new Date().toISOString()
    };

    const { error } = existing?.id
      ? await client.from('site_settings').update(payload).eq('id', existing.id)
      : await client.from('site_settings').insert([payload]);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to save site settings' };
  }
};

export const syncDonationToSupabase = async (donation: DonationRecord): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client.from('donations').insert([
      {
        donor_name: donation.donorName,
        donor_email: donation.donorEmail,
        donor_phone: donation.donorPhone || null,
        amount_usd: donation.amountUSD,
        currency: donation.currency,
        original_amount: donation.originalAmount,
        frequency: donation.frequency,
        fund_category: donation.fundCategory,
        payment_method: donation.paymentMethod,
        status: donation.status,
        transaction_reference: donation.transactionReference,
        receipt_number: donation.receiptNumber,
        is_anonymous: donation.isAnonymous,
        notes: donation.notes || null,
        created_at: donation.createdAt || new Date().toISOString()
      }
    ]);
    if (error) {
      console.warn('Supabase donation sync notice:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Supabase donation sync exception:', e);
    return false;
  }
};

export const syncVolunteerToSupabase = async (vol: VolunteerApplication): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client.from('volunteer_applications').insert([
      {
        full_name: vol.fullName,
        email: vol.email,
        phone: vol.phone,
        country: vol.country,
        location_city: vol.locationCity,
        profession: vol.profession,
        skills: vol.skills,
        area_of_interest: vol.areaOfInterest,
        availability: vol.availability,
        experience_summary: vol.experienceSummary || null,
        motivation: vol.motivation,
        has_child_protection_consent: vol.hasChildProtectionConsent,
        status: vol.status || 'new',
        admin_notes: vol.adminNotes || null,
        created_at: vol.submittedAt || new Date().toISOString()
      }
    ]);
    return !error;
  } catch {
    return false;
  }
};

export const syncPartnershipToSupabase = async (p: PartnershipInquiry): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client.from('partnership_requests').insert([
      {
        organization_name: p.organizationName,
        organization_type: p.partnershipType || p.organizationType,
        contact_person: p.contactPerson,
        email: p.email,
        phone: p.phone,
        country: p.country,
        partnership_scope: p.partnershipScope || p.partnershipType,
        message: p.proposalDetails || p.message,
        status: 'new',
        created_at: p.submittedAt || new Date().toISOString()
      }
    ]);
    return !error;
  } catch {
    return false;
  }
};

export const syncContactMessageToSupabase = async (msg: ContactMessage): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client.from('contact_messages').insert([
      {
        name: msg.fullName || msg.name,
        email: msg.email,
        phone: msg.phone || null,
        subject: msg.subject,
        message: msg.message,
        is_read: msg.isRead || false,
        is_replied: msg.isReplied || false,
        created_at: msg.submittedAt || new Date().toISOString()
      }
    ]);
    return !error;
  } catch {
    return false;
  }
};

export const syncSafeguardingReportToSupabase = async (
  rep: SafeguardingReport
): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client.from('safeguarding_reports').insert([
      {
        reference_number: rep.referenceNumber,
        reporter_type: rep.reporterType,
        reporter_name: rep.reporterName || null,
        reporter_email: rep.reporterEmail || null,
        reporter_phone: rep.reporterPhone || null,
        incident_location: rep.incidentLocation,
        incident_date: rep.incidentDate || null,
        incident_details: rep.incidentDetails,
        urgency_level: rep.urgencyLevel,
        status: rep.status,
        investigation_notes: rep.adminNotes || rep.investigationNotes || null,
        created_at: rep.submittedAt || new Date().toISOString()
      }
    ]);
    return !error;
  } catch {
    return false;
  }
};

export const updateVolunteerStatusInSupabase = async (
  id: string,
  status: string,
  adminNotes?: string
): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client
      .from('volunteer_applications')
      .update({ status, admin_notes: adminNotes, updated_at: new Date().toISOString() })
      .eq('id', id);
    return !error;
  } catch {
    return false;
  }
};

export const updateSafeguardingStatusInSupabase = async (
  id: string,
  status: string,
  notes?: string
): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client
      .from('safeguarding_reports')
      .update({ status, investigation_notes: notes, updated_at: new Date().toISOString() })
      .eq('id', id);
    return !error;
  } catch {
    return false;
  }
};

export const syncNewsletterSubscriberToSupabase = async (email: string): Promise<boolean> => {
  const client = getClient();
  if (!client) return false;
  try {
    const { error } = await client.from('newsletter_subscribers').insert([
      {
        email,
        is_active: true,
        created_at: new Date().toISOString()
      }
    ]);
    return !error;
  } catch {
    return false;
  }
};

const formatSupabaseWriteError = (tableName: string, message: string): string => {
  if (/permission denied|row-level security/i.test(message)) {
    return `Permission denied on table "${tableName}" (${message}). Open the "Supabase SQL & Sync" tab, copy the updated SQL migration script, and run it in your Supabase SQL Editor to apply GRANT privileges and RLS policies.`;
  }
  return `Failed writing "${tableName}": ${message}`;
};

export const syncBlogPostsToSupabase = async (
  posts: BlogPost[]
): Promise<{ ok: boolean; synced: number; message: string }> => {
  const client = getClient();
  if (!client) {
    return { ok: false, synced: 0, message: 'Supabase environment variables not configured.' };
  }
  try {
    const { error: deleteError } = await client
      .from('blog_posts')
      .delete()
      .in('slug', LEGACY_SAMPLE_POST_SLUGS);
    if (deleteError && /permission denied|row-level security/i.test(deleteError.message)) {
      return {
        ok: false,
        synced: 0,
        message: formatSupabaseWriteError('blog_posts', deleteError.message)
      };
    }

    const rows = posts.map((p) => ({
      title: p.title,
      slug: p.slug,
      category: p.category,
      author: p.author,
      featured_image: p.featuredImage,
      image_alt_text: p.imageAltText || p.title,
      featured_image_prompt: p.featuredImagePrompt || null,
      seo_title: p.seoTitle || p.title,
      meta_description: p.metaDescription,
      summary: p.summary,
      featured_quote: p.featuredQuote || null,
      pull_quotes: p.pullQuotes || [],
      sections: p.sections || [],
      content: p.content,
      tags: p.tags || [],
      focus_keywords: p.focusKeywords || [],
      reading_time: p.readingTime || '9 min read',
      location: p.location || 'Uganda',
      donate_category: p.donateCategory || p.category,
      cta_headline: p.ctaHeadline || null,
      cta_body: p.ctaBody || null,
      safeguarding_notice: p.safeguardingNotice || null,
      impact_outcome: p.impactOutcome || null,
      related_article_ids: p.relatedArticleIds || [],
      social_excerpts: p.socialExcerpts || {},
      is_published: p.isPublished !== false,
      updated_at: new Date().toISOString()
    }));

    const { error } = await client.from('blog_posts').upsert(rows, { onConflict: 'slug' });
    if (error) {
      return {
        ok: false,
        synced: 0,
        message: formatSupabaseWriteError('blog_posts', error.message)
      };
    }

    return {
      ok: true,
      synced: rows.length,
      message: `Synced ${rows.length} field articles to live Supabase.`
    };
  } catch (err: any) {
    return {
      ok: false,
      synced: 0,
      message: err?.message || 'Unable to sync blog_posts.'
    };
  }
};

// ============================================================================
// MEDIA UPLOAD & INDIVIDUAL ARTICLE / STORY CRUD
// ============================================================================

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB raw limit

const compressImageForWeb = async (
  file: File,
  maxDimension = 1400,
  quality = 0.84
): Promise<{ blob: Blob; dataUrl: string; contentType: string; ext: string }> => {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file.'));
      el.src = objectUrl;
    });

    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;
    if (targetW > maxDimension || targetH > maxDimension) {
      if (targetW >= targetH) {
        targetH = Math.max(1, Math.round((targetH * maxDimension) / targetW));
        targetW = maxDimension;
      } else {
        targetW = Math.max(1, Math.round((targetW * maxDimension) / targetH));
        targetH = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas unavailable for image optimization.');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
    const outExt = outType === 'image/webp' ? 'webp' : 'jpg';
    const dataUrl = canvas.toDataURL(outType, quality);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error('Image compression failed.'))),
        outType,
        quality
      );
    });

    return { blob, dataUrl, contentType: outType, ext: outExt };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

export const uploadFoundationImage = async (
  file: File,
  folder: 'projects' | 'articles'
): Promise<{
  ok: boolean;
  url?: string;
  storageMode?: 'bucket' | 'embedded';
  notice?: string;
  error?: string;
}> => {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Unsupported image format. Please upload a JPG, PNG, or WebP photograph.'
    };
  }

  if (file.size > MAX_RAW_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'Image file exceeds the 8 MB limit. Please select a smaller photograph.'
    };
  }

  try {
    const processed = await compressImageForWeb(file);
    const client = getClient();

    if (client) {
      const baseName = file.name
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'field-photo';
      const objectPath = `${folder}/${Date.now()}-${baseName}.${processed.ext}`;

      try {
        const { error: uploadErr } = await client.storage
          .from('foundation-media')
          .upload(objectPath, processed.blob, {
            contentType: processed.contentType,
            upsert: true
          });

        if (!uploadErr) {
          const { data: publicData } = client.storage
            .from('foundation-media')
            .getPublicUrl(objectPath);
          if (publicData?.publicUrl) {
            return {
              ok: true,
              url: publicData.publicUrl,
              storageMode: 'bucket',
              notice: 'Photo uploaded to Supabase Storage (foundation-media bucket).'
            };
          }
        }
      } catch {
        // Storage bucket optional; falls back cleanly to optimized embedded payload below
      }
    }

    return {
      ok: true,
      url: processed.dataUrl,
      storageMode: 'embedded',
      notice:
        'Photo optimized and ready for database save. (Optional: run the updated SQL script to enable Supabase Storage CDN URLs.)'
    };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message || 'Unable to process the selected image file.'
    };
  }
};

export const upsertBlogPostToSupabase = async (
  p: BlogPost
): Promise<{ ok: boolean; savedId?: string; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const row: Record<string, any> = {
      title: p.title,
      slug: p.slug,
      category: p.category,
      author: p.author,
      featured_image: p.featuredImage,
      image_alt_text: p.imageAltText || p.title,
      featured_image_prompt: p.featuredImagePrompt || null,
      seo_title: p.seoTitle || p.title,
      meta_description: p.metaDescription,
      summary: p.summary,
      featured_quote: p.featuredQuote || null,
      pull_quotes: p.pullQuotes || [],
      sections: p.sections || [],
      content: p.content,
      tags: p.tags || [],
      focus_keywords: p.focusKeywords || [],
      reading_time: p.readingTime || '8 min read',
      location: p.location || 'Uganda',
      donate_category: p.donateCategory || p.category,
      cta_headline: p.ctaHeadline || null,
      cta_body: p.ctaBody || null,
      safeguarding_notice: p.safeguardingNotice || null,
      impact_outcome: p.impactOutcome || null,
      related_article_ids: p.relatedArticleIds || [],
      social_excerpts: p.socialExcerpts || {},
      is_published: p.isPublished !== false,
      updated_at: new Date().toISOString()
    };

    const isUuid = Boolean(p.id && /^[0-9a-f-]{36}$/i.test(p.id));
    const { data, error } = isUuid
      ? await client
          .from('blog_posts')
          .update(row)
          .eq('id', p.id)
          .select('id')
          .maybeSingle()
      : await client
          .from('blog_posts')
          .upsert(row, { onConflict: 'slug' })
          .select('id')
          .maybeSingle();

    if (error) {
      return { ok: false, error: formatSupabaseWriteError('blog_posts', error.message) };
    }
    return { ok: true, savedId: data?.id || p.id };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to save article.' };
  }
};

export const deleteBlogPostFromSupabase = async (
  id: string
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const { error } = await client.from('blog_posts').delete().eq('id', id);
    if (error) return { ok: false, error: formatSupabaseWriteError('blog_posts', error.message) };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to delete article.' };
  }
};

export const upsertStoryToSupabase = async (
  s: Story
): Promise<{ ok: boolean; error?: string }> => {
  const client = getClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  try {
    const row = {
      title: s.title,
      slug: s.slug,
      category: String(s.category),
      location: s.location,
      date: s.date,
      author: s.author,
      featured_image: s.featuredImage,
      image_alt_text: s.imageAltText || s.title,
      summary: s.summary,
      content: Array.isArray(s.content) ? s.content : [s.summary],
      full_story: s.fullStory || null,
      impact_outcome: s.impactOutcome,
      safeguarding_notice: s.safeguardingNotice,
      related_project_id: s.relatedProjectId || null,
      linked_article_id: s.linkedArticleId || null,
      is_published: s.isPublished !== false,
      updated_at: new Date().toISOString()
    };
    const { error } = await client.from('stories').upsert(row, { onConflict: 'slug' });
    if (error) return { ok: false, error: formatSupabaseWriteError('stories', error.message) };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to save story.' };
  }
};

export const replaceLegacyEditorialInSupabase = async (
  posts: BlogPost[],
  stories: Story[]
): Promise<{ ok: boolean; synced: number; message: string }> => {
  const client = getClient();
  if (!client) {
    return { ok: false, synced: 0, message: 'Supabase environment variables not configured.' };
  }

  const blogResult = await syncBlogPostsToSupabase(posts);
  if (!blogResult.ok) return blogResult;

  try {
    await client.from('stories').delete().in('slug', LEGACY_SAMPLE_STORY_SLUGS);

    const storyRows = stories.map((s) => ({
      title: s.title,
      slug: s.slug,
      category: String(s.category),
      location: s.location,
      date: s.date,
      author: s.author,
      featured_image: s.featuredImage,
      image_alt_text: s.imageAltText || s.title,
      summary: s.summary,
      content: Array.isArray(s.content) ? s.content : [s.summary],
      full_story: s.fullStory || null,
      impact_outcome: s.impactOutcome,
      safeguarding_notice: s.safeguardingNotice,
      related_project_id: s.relatedProjectId || null,
      linked_article_id: s.linkedArticleId || null,
      is_published: s.isPublished !== false,
      updated_at: new Date().toISOString()
    }));

    const { error: storyErr } = await client.from('stories').upsert(storyRows, { onConflict: 'slug' });
    if (storyErr) {
      return {
        ok: false,
        synced: blogResult.synced,
        message: formatSupabaseWriteError('stories', storyErr.message)
      };
    }
  } catch (err: any) {
    return {
      ok: false,
      synced: blogResult.synced,
      message: err?.message || 'Unable to sync stories.'
    };
  }

  return blogResult;
};

export const seedInitialDataToSupabase = async (payload: {
  projects: Project[];
  programs: Program[];
  posts: BlogPost[];
  stories: Story[];
  transparencyReports: Omit<TransparencyReport, 'id'>[];
  siteSettings: SiteSettings;
}): Promise<{ ok: boolean; message: string }> => {
  const client = getClient();
  if (!client) {
    return { ok: false, message: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.' };
  }

  try {
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData.session) {
      return {
        ok: false,
        message: 'Active authenticated admin session required before seeding Supabase.'
      };
    }

    for (const p of payload.projects) {
      const projRes = await upsertProjectToSupabase(p);
      if (!projRes.ok && projRes.error) {
        return { ok: false, message: formatSupabaseWriteError('projects', projRes.error) };
      }
    }

    const programRows = payload.programs.map((pr) => ({
      slug: pr.slug,
      title: pr.title,
      category: pr.category,
      tagline: pr.tagline,
      description: pr.description,
      detailed_scope: pr.detailedScope || [],
      key_objectives: pr.keyObjectives || [],
      image_url: pr.image,
      icon_name: pr.iconName,
      active_projects_count: pr.activeProjectsCount || 1,
      is_active: true,
      updated_at: new Date().toISOString()
    }));
    const { error: progErr } = await client
      .from('programs')
      .upsert(programRows, { onConflict: 'slug' });
    if (progErr) {
      return { ok: false, message: formatSupabaseWriteError('programs', progErr.message) };
    }

    const trRows = payload.transparencyReports.map((t) => ({
      record_type: t.recordType,
      title: t.title,
      category: t.category,
      summary: t.summary,
      full_text: t.fullText || null,
      fiscal_year: t.fiscalYear || null,
      allocation_percent: typeof t.allocationPercent === 'number' ? t.allocationPercent : null,
      document_url: t.documentUrl || null,
      display_order: t.displayOrder,
      is_published: t.isPublished !== false,
      updated_at: new Date().toISOString()
    }));
    const { error: trErr } = await client
      .from('transparency_reports')
      .upsert(trRows, { onConflict: 'record_type,title' });
    if (trErr) {
      return {
        ok: false,
        message: formatSupabaseWriteError('transparency_reports', trErr.message)
      };
    }

    const settingsRes = await syncSiteSettingsToSupabase(payload.siteSettings);
    if (!settingsRes.ok && settingsRes.error) {
      return {
        ok: false,
        message: formatSupabaseWriteError('site_settings', settingsRes.error)
      };
    }

    const editorialRes = await replaceLegacyEditorialInSupabase(payload.posts, payload.stories);
    if (!editorialRes.ok) {
      return { ok: false, message: editorialRes.message };
    }

    return {
      ok: true,
      message:
        'Seeded projects, programs, transparency records, site settings, and 15 articles to live Supabase.'
    };
  } catch (err: any) {
    return { ok: false, message: err?.message || 'Error seeding Supabase database.' };
  }
};

// ============================================================================
// REALTIME POSTGRES SUBSCRIPTIONS
// ============================================================================

export interface RealtimeSyncHandlers {
  onProjectsChange?: () => void;
  onProgramsChange?: () => void;
  onPostsChange?: () => void;
  onStoriesChange?: () => void;
  onTransparencyChange?: () => void;
  onDonationsChange?: () => void;
  onSafeguardingChange?: (eventType: 'INSERT' | 'UPDATE' | 'DELETE', newRow?: any) => void;
  onVolunteersChange?: () => void;
  onSettingsChange?: () => void;
  onMetricsChange?: () => void;
}

export const subscribeToFoundationRealtime = (
  handlers: RealtimeSyncHandlers
): (() => void) => {
  const client = getClient();
  if (!client) return () => {};

  const channel = client
    .channel('acf-live-database-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
      handlers.onProjectsChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'programs' }, () => {
      handlers.onProgramsChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'blog_posts' }, () => {
      handlers.onPostsChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, () => {
      handlers.onStoriesChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'transparency_reports' }, () => {
      handlers.onTransparencyChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'donations' }, () => {
      handlers.onDonationsChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'safeguarding_reports' }, (payload) => {
      handlers.onSafeguardingChange?.(
        payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
        payload.new
      );
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'volunteer_applications' }, () => {
      handlers.onVolunteersChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
      handlers.onSettingsChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'impact_metrics' }, () => {
      handlers.onMetricsChange?.();
    })
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
};
