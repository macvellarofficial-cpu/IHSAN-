import {
  Project,
  Program,
  Story,
  BlogPost,
  DonationRecord,
  VolunteerApplication,
  PartnershipInquiry,
  ContactMessage,
  SafeguardingReport,
  SiteSettings,
  ImpactMetric,
  TeamMember,
  TransparencyReport,
  CurrencyCode
} from '../types';
import {
  INITIAL_PROJECTS,
  INITIAL_PROGRAMS,
  INITIAL_STORIES,
  INITIAL_BLOG_POSTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_IMPACT_METRICS,
  INITIAL_TEAM,
  CURRENCIES
} from '../data/initialData';
import {
  fetchProjectsFromSupabase,
  fetchProgramsFromSupabase,
  fetchDonationsFromSupabase,
  fetchVolunteersFromSupabase,
  fetchPartnershipsFromSupabase,
  fetchContactMessagesFromSupabase,
  fetchSafeguardingReportsFromSupabase,
  fetchTransparencyReportsFromSupabase,
  fetchBlogPostsFromSupabase,
  fetchStoriesFromSupabase,
  fetchSiteSettingsFromSupabase,
  fetchImpactMetricsFromSupabase,
  fetchTeamMembersFromSupabase,
  upsertProjectToSupabase,
  deleteProjectFromSupabase,
  upsertTransparencyReportToSupabase,
  deleteTransparencyReportFromSupabase,
  syncSiteSettingsToSupabase,
  syncDonationToSupabase,
  syncVolunteerToSupabase,
  syncPartnershipToSupabase,
  syncContactMessageToSupabase,
  syncSafeguardingReportToSupabase,
  syncNewsletterSubscriberToSupabase,
  syncBlogPostsToSupabase,
  upsertBlogPostToSupabase,
  deleteBlogPostFromSupabase,
  upsertStoryToSupabase,
  uploadFoundationImage,
  replaceLegacyEditorialInSupabase,
  updateVolunteerStatusInSupabase,
  updateSafeguardingStatusInSupabase,
  seedInitialDataToSupabase
} from './supabase';

export const INITIAL_TRANSPARENCY_SEED: Omit<TransparencyReport, 'id'>[] = [
  {
    recordType: 'allocation',
    title: 'Direct Field Programs',
    category: 'Program Delivery',
    summary:
      'Scholastic materials, food parcels, clean water boreholes, safe homes, and medical outreach directly serving children.',
    fiscalYear: '2026',
    allocationPercent: 88,
    displayOrder: 1,
    isPublished: true
  },
  {
    recordType: 'allocation',
    title: 'Field Logistics & Safeguarding',
    category: 'Operations & Vetting',
    summary:
      'Community transport, local warehouse stewardship, volunteer background screening, and safeguarding oversight.',
    fiscalYear: '2026',
    allocationPercent: 7,
    displayOrder: 2,
    isPublished: true
  },
  {
    recordType: 'allocation',
    title: 'Administration & Audits',
    category: 'Governance',
    summary:
      'Secretariat utilities, Uganda NGO Bureau regulatory compliance, bank transaction fees, and independent external audits.',
    fiscalYear: '2026',
    allocationPercent: 5,
    displayOrder: 3,
    isPublished: true
  },
  {
    recordType: 'audit',
    title: 'Uganda NGO Bureau Registration & Compliance Dossier',
    category: 'Regulatory Filing',
    summary:
      'Active NGO Bureau compliance standing under Registration Number 80034605161571 for Lubowa, Kampala operations.',
    fullText: `ALBERNATH CHILDREN'S FOUNDATION - REGULATORY COMPLIANCE SUMMARY

Entity Name: Albernath Children's Foundation
Registration No: 80034605161571
Headquarters: Lubowa, Kampala, Uganda
Year Established: 2019
Founding Trustees: Mr. Ssebandeke Nathan & Mr. Mawejje Herbert

All statutory filings, safeguarding audits, and beneficiary reconciliation logs are maintained on file for partner and donor review.`,
    fiscalYear: '2025-2026',
    displayOrder: 4,
    isPublished: true
  },
  {
    recordType: 'audit',
    title: 'Annual Program & Financial Stewardship Audit Review',
    category: 'Independent Audit',
    summary:
      'Verified reconciliation of project disbursements across Karamoja, Wakiso, Kampala, and Western Uganda relief appeals.',
    fullText: `ANNUAL STEWARDSHIP AUDIT SUMMARY (2025 FISCAL YEAR)

1. Restricted Fund Integrity: 100% of ring-fenced appeals (clean water, school bags, nutrition relief) reconciled against signed community handover receipts.
2. Dual-Signatory Controls: Every procurement disbursement above threshold verified with dual Secretariat signatures.
3. Safeguarding Compliance: Zero unresolved child protection compliance exceptions.`,
    fiscalYear: '2025',
    displayOrder: 5,
    isPublished: true
  },
  {
    recordType: 'policy',
    title: 'Child Protection & Safeguarding Policy',
    category: 'Child Welfare & Protection',
    summary:
      'Mandatory zero-tolerance procedures governing child safety, staff/volunteer background screening, dignified photography, and 24-hour incident escalation.',
    fullText: `ALBERNATH CHILDREN'S FOUNDATION - CHILD SAFEGUARDING CHARTER

1. Core Mandate: Every child has an inherent right to protection from abuse, exploitation, neglect, and violence.
2. Mandatory Vetting: All staff, volunteers, drivers, and visitors undergo reference checks and sign our enforceable protection charter.
3. Dignified Storytelling: Identifiable real names of vulnerable minors and exact household locations are never published publicly.
4. Confidential Escalation: Reports reach our Designated Safeguarding Officer immediately for 24-hour triage.`,
    fiscalYear: '2026',
    displayOrder: 6,
    isPublished: true
  },
  {
    recordType: 'policy',
    title: 'Anti-Fraud, Bribery & Corruption Policy',
    category: 'Financial Governance',
    summary:
      'Zero-tolerance financial governance enforcing dual-signatory procurement, spot field verification, and protected whistleblowing.',
    fullText: `ANTI-FRAUD & INTEGRITY FRAMEWORK

1. Fiduciary Stewardship: Every contribution is tracked from receipt number to beneficiary handover.
2. Procurement Separation: Field coordinators cannot single-handedly authorize payments to vendors.
3. Spot Audits: Unannounced distribution inspections across rural partner schools and water sites.`,
    fiscalYear: '2026',
    displayOrder: 7,
    isPublished: true
  },
  {
    recordType: 'policy',
    title: 'Conflict of Interest & Governance Charter',
    category: 'Board & Trustee Oversight',
    summary:
      'Annual disclosure and recusal mandates preventing self-dealing or vendor bias across trustees and staff.',
    fullText: `CONFLICT OF INTEREST CODE

1. Annual Declarations: All trustees and executives submit annual conflict disclosures.
2. Mandatory Recusal: Any officer with familial or financial ties to a vendor recuses from evaluation.`,
    fiscalYear: '2026',
    displayOrder: 8,
    isPublished: true
  },
  {
    recordType: 'policy',
    title: 'Complaints, Feedback & Whistleblower Procedure',
    category: 'Community Accountability',
    summary:
      'Retaliation-free grievance mechanism guaranteeing 48-hour acknowledgment and 14-day resolution reviews.',
    fullText: `COMPLAINTS & WHISTLEBLOWER PROCEDURE

1. Community Access: Confidential feedback channels at Lubowa Secretariat and field hubs.
2. SLA: Written acknowledgment within 48 hours and independent investigation within 14 business days.`,
    fiscalYear: '2026',
    displayOrder: 9,
    isPublished: true
  },
  {
    recordType: 'policy',
    title: 'Donation Acceptance & Ethical Fundraising Policy',
    category: 'Fundraising Integrity',
    summary:
      'Guarantees ring-fenced appeal integrity and principled refusal of illicit or coercive funding.',
    fullText: `DONATION ACCEPTANCE POLICY

1. Designated Appeals: Gifts designated to specific projects remain strictly ring-fenced.
2. Ethical Screening: Contributions incompatible with child dignity are declined.`,
    fiscalYear: '2026',
    displayOrder: 10,
    isPublished: true
  }
];

// ============================================================================
// LIVE SUPABASE FETCH QUERIES (Zero mock fallbacks on live business tables)
// ============================================================================

export const fetchProjects = async (): Promise<Project[]> => {
  const remote = await fetchProjectsFromSupabase();
  return remote ?? [];
};

export const fetchPrograms = async (): Promise<Program[]> => {
  const remote = await fetchProgramsFromSupabase();
  return remote ?? [];
};

export const fetchStories = async (): Promise<Story[]> => {
  const remote = await fetchStoriesFromSupabase();
  return remote ?? [];
};

export const fetchBlogPosts = async (): Promise<BlogPost[]> => {
  const remote = await fetchBlogPostsFromSupabase();
  return remote ?? [];
};

export const fetchTransparencyReports = async (): Promise<TransparencyReport[]> => {
  const remote = await fetchTransparencyReportsFromSupabase();
  return remote ?? [];
};

export const fetchDonations = async (): Promise<DonationRecord[]> => {
  const remote = await fetchDonationsFromSupabase();
  return remote ?? [];
};

export const fetchVolunteers = async (): Promise<VolunteerApplication[]> => {
  const remote = await fetchVolunteersFromSupabase();
  return remote ?? [];
};

export const fetchPartnerships = async (): Promise<PartnershipInquiry[]> => {
  const remote = await fetchPartnershipsFromSupabase();
  return remote ?? [];
};

export const fetchContactMessages = async (): Promise<ContactMessage[]> => {
  const remote = await fetchContactMessagesFromSupabase();
  return remote ?? [];
};

export const fetchSafeguardingReports = async (): Promise<SafeguardingReport[]> => {
  const remote = await fetchSafeguardingReportsFromSupabase();
  return remote ?? [];
};

export const fetchSiteSettings = async (): Promise<SiteSettings> => {
  const remote = await fetchSiteSettingsFromSupabase();
  return remote ?? INITIAL_SITE_SETTINGS;
};

export const fetchImpactMetrics = async (): Promise<ImpactMetric[]> => {
  const remote = await fetchImpactMetricsFromSupabase();
  return remote ?? [];
};

export const fetchTeamMembers = async (): Promise<TeamMember[]> => {
  const remote = await fetchTeamMembersFromSupabase();
  return remote && remote.length > 0 ? remote : INITIAL_TEAM;
};

// ============================================================================
// LIVE SUPABASE MUTATION WRAPPERS
// ============================================================================

export const saveProject = async (project: Project): Promise<{ ok: boolean; error?: string }> => {
  return upsertProjectToSupabase(project);
};

export const saveProjects = async (projects: Project[]): Promise<{ ok: boolean; error?: string }> => {
  for (const p of projects) {
    const res = await upsertProjectToSupabase(p);
    if (!res.ok) return res;
  }
  return { ok: true };
};

export const deleteProject = async (id: string): Promise<{ ok: boolean; error?: string }> => {
  return deleteProjectFromSupabase(id);
};

export const saveTransparencyReport = async (
  report: Omit<TransparencyReport, 'id'> & { id?: string }
): Promise<{ ok: boolean; error?: string }> => {
  return upsertTransparencyReportToSupabase(report);
};

export const deleteTransparencyReport = async (
  id: string
): Promise<{ ok: boolean; error?: string }> => {
  return deleteTransparencyReportFromSupabase(id);
};

export const saveBlogPosts = async (posts: BlogPost[]) => {
  return syncBlogPostsToSupabase(posts);
};

export const saveBlogPost = async (post: BlogPost) => {
  return upsertBlogPostToSupabase(post);
};

export const deleteBlogPost = async (id: string) => {
  return deleteBlogPostFromSupabase(id);
};

export const saveStory = async (story: Story) => {
  return upsertStoryToSupabase(story);
};

export const uploadProjectOrArticleImage = async (
  file: File,
  folder: 'projects' | 'articles'
) => {
  return uploadFoundationImage(file, folder);
};

export const saveStories = async (stories: Story[], currentPosts: BlogPost[] = INITIAL_BLOG_POSTS) => {
  return replaceLegacyEditorialInSupabase(currentPosts, stories);
};

export const ensureEditorialSyncedToSupabase = async (): Promise<{
  ok: boolean;
  synced: number;
  message: string;
}> => {
  return replaceLegacyEditorialInSupabase(INITIAL_BLOG_POSTS, INITIAL_STORIES);
};

export const seedAllFoundationData = async (): Promise<{ ok: boolean; message: string }> => {
  return seedInitialDataToSupabase({
    projects: INITIAL_PROJECTS,
    programs: INITIAL_PROGRAMS,
    posts: INITIAL_BLOG_POSTS,
    stories: INITIAL_STORIES,
    transparencyReports: INITIAL_TRANSPARENCY_SEED,
    siteSettings: INITIAL_SITE_SETTINGS
  });
};

export const saveSiteSettings = async (
  settings: SiteSettings
): Promise<{ ok: boolean; error?: string }> => {
  return syncSiteSettingsToSupabase(settings);
};

export const recordDonation = (
  donation: Omit<DonationRecord, 'id' | 'receiptNumber' | 'transactionReference' | 'createdAt'>
): DonationRecord => {
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const receiptNumber = `ACF-REC-${dateStr}-${randNum}`;
  const transactionReference = `TXN-${donation.paymentMethod.toUpperCase()}-${Date.now().toString().slice(-6)}`;

  const newRecord: DonationRecord = {
    ...donation,
    id: `don-${Date.now()}`,
    receiptNumber,
    transactionReference,
    createdAt: new Date().toISOString()
  };

  syncDonationToSupabase(newRecord).catch(() => {});
  return newRecord;
};

export const submitVolunteerApplication = (
  app: Omit<VolunteerApplication, 'id' | 'submittedAt' | 'status'>
): VolunteerApplication => {
  const newApp: VolunteerApplication = {
    ...app,
    id: `vol-${Date.now()}`,
    status: 'new',
    submittedAt: new Date().toISOString()
  };

  syncVolunteerToSupabase(newApp).catch(() => {});
  return newApp;
};

export const updateVolunteerStatus = async (
  id: string,
  status: VolunteerApplication['status'],
  currentList: VolunteerApplication[] = [],
  adminNotes?: string
): Promise<VolunteerApplication[]> => {
  await updateVolunteerStatusInSupabase(id, status, adminNotes);
  return currentList.map((v) =>
    v.id === id ? { ...v, status, adminNotes: adminNotes || v.adminNotes } : v
  );
};

export const submitPartnershipInquiry = (
  inquiry: Omit<PartnershipInquiry, 'id' | 'submittedAt' | 'status'>
): PartnershipInquiry => {
  const newInquiry: PartnershipInquiry = {
    ...inquiry,
    id: `part-${Date.now()}`,
    status: 'new',
    submittedAt: new Date().toISOString()
  };

  syncPartnershipToSupabase(newInquiry).catch(() => {});
  return newInquiry;
};

export const submitContactMessage = (
  msg: Omit<ContactMessage, 'id' | 'submittedAt' | 'isRead' | 'isReplied'>
): ContactMessage => {
  const newMsg: ContactMessage = {
    ...msg,
    id: `msg-${Date.now()}`,
    submittedAt: new Date().toISOString(),
    isRead: false,
    isReplied: false
  };

  syncContactMessageToSupabase(newMsg).catch(() => {});
  return newMsg;
};

export const submitSafeguardingReport = (
  report: Omit<SafeguardingReport, 'id' | 'referenceNumber' | 'submittedAt' | 'status'>
): SafeguardingReport => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ref = `SAFE-${new Date().getFullYear()}-${rand}`;
  const newReport: SafeguardingReport = {
    ...report,
    id: `safe-${Date.now()}`,
    referenceNumber: ref,
    status: 'received',
    submittedAt: new Date().toISOString()
  };

  syncSafeguardingReportToSupabase(newReport).catch(() => {});
  return newReport;
};

export const updateSafeguardingStatus = async (
  id: string,
  status: SafeguardingReport['status'],
  currentList: SafeguardingReport[] = [],
  adminNotes?: string
): Promise<SafeguardingReport[]> => {
  await updateSafeguardingStatusInSupabase(id, status, adminNotes);
  return currentList.map((s) =>
    s.id === id ? { ...s, status, adminNotes: adminNotes || s.adminNotes } : s
  );
};

export const subscribeNewsletter = (email: string): boolean => {
  syncNewsletterSubscriberToSupabase(email).catch(() => {});
  return true;
};

// Static brand defaults while initial async query runs
export const getSiteSettings = (): SiteSettings => INITIAL_SITE_SETTINGS;
export const getStoredSiteSettings = getSiteSettings;
export const getStoredImpactMetrics = (): ImpactMetric[] => INITIAL_IMPACT_METRICS;
export const getStoredTeamMembers = (): TeamMember[] => INITIAL_TEAM;

// Multi-currency formatter helper
export const formatCurrency = (amountUSD: number, targetCurrency: CurrencyCode = 'USD'): string => {
  const conf = CURRENCIES[targetCurrency] || CURRENCIES.USD;
  const converted = amountUSD * conf.rateFromUSD;

  if (targetCurrency === 'UGX') {
    return `${conf.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${conf.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
};

export const convertFromCurrency = (
  amountInTarget: number,
  sourceCurrency: CurrencyCode = 'USD'
): number => {
  const conf = CURRENCIES[sourceCurrency] || CURRENCIES.USD;
  return amountInTarget / conf.rateFromUSD;
};
