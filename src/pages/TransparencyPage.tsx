import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Download,
  Lock,
  Eye,
  X,
  FileCheck2,
  Database
} from 'lucide-react';
import { SiteSettings, TransparencyReport } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { AnimatedProgressBar } from '../components/common/AnimatedProgressBar';
import {
  AnimatedCounter,
  AnimatedModalShell,
  RevealSection,
  StaggerGrid,
  StaggerItem,
  useCachedModalValue
} from '../components/common/MotionPrimitives';

interface TransparencyPageProps {
  onNavigate: (tab: string, meta?: any) => void;
  siteSettings: SiteSettings;
  transparencyReports: TransparencyReport[];
  isSupabaseConfigured: boolean;
}

export const TransparencyPage: React.FC<TransparencyPageProps> = ({
  onNavigate,
  siteSettings,
  transparencyReports,
  isSupabaseConfigured
}) => {
  const { t } = useI18n();
  const [activeReportModal, setActiveReportModal] = useState<TransparencyReport | null>(null);
  const modalReport = useCachedModalValue(activeReportModal);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const publishedReports = useMemo(
    () =>
      transparencyReports
        .filter((r) => r.isPublished !== false)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [transparencyReports]
  );

  const allocations = useMemo(
    () => publishedReports.filter((r) => r.recordType === 'allocation'),
    [publishedReports]
  );

  const audits = useMemo(
    () => publishedReports.filter((r) => r.recordType === 'audit'),
    [publishedReports]
  );

  const policies = useMemo(
    () => publishedReports.filter((r) => r.recordType === 'policy'),
    [publishedReports]
  );

  const handleDownloadSummary = (report: TransparencyReport) => {
    const body = [
      "ALBERNATH CHILDREN'S FOUNDATION — PUBLIC ACCOUNTABILITY RECORD",
      `NGO Registration No: ${siteSettings.ngoRegistrationNumber}`,
      `Head Office: ${siteSettings.headOffice}`,
      `Document Type: ${report.recordType.toUpperCase()}`,
      `Category: ${report.category}`,
      report.fiscalYear ? `Fiscal Period: ${report.fiscalYear}` : '',
      `Title: ${report.title}`,
      '',
      'SUMMARY:',
      report.summary,
      '',
      report.fullText ? 'FULL GOVERNANCE TEXT:\n' + report.fullText : ''
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadNotice(`${t.transparencyPage.downloadNoticePrefix} "${report.title}".`);
    setTimeout(() => setDownloadNotice(null), 5000);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <p className="inline-flex items-center gap-2 text-[#F27D26] text-xs font-semibold uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
            <span>{t.transparencyPage.heroBadge}</span>
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.transparencyPage.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            {t.transparencyPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {downloadNotice && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="p-4 rounded-2xl bg-[#1A3020] text-[#FDFCF8] text-xs font-semibold flex items-center justify-between gap-4 border border-[#24422c]">
            <span>{downloadNotice}</span>
            <button
              type="button"
              onClick={() => setDownloadNotice(null)}
              className="text-[#E6E2D3] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 1. Legal Status & NGO Registration Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <RevealSection className="bg-[#FDFCF8] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D3]">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
                {t.transparencyPage.regSectionBadge}
              </span>
              <h2 className="text-2xl font-extrabold text-[#1A3020]">
                {t.transparencyPage.regSectionTitle}
              </h2>
            </div>
            <div className="px-4 py-2 bg-[#F5F2EA] rounded-xl border border-[#E6E2D3] text-xs text-[#1A3020] font-mono font-bold">
              {t.transparencyPage.statusActiveBadge}
            </div>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">
                {t.transparencyPage.regNoLabel}
              </span>
              <p className="text-base font-mono font-bold text-[#1A3020] tabular-nums">
                {siteSettings.ngoRegistrationNumber}
              </p>
              <p className="text-[11px] text-[#5A5A40] leading-normal">
                {t.transparencyPage.regNoDesc}
              </p>
            </StaggerItem>

            <StaggerItem className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">
                {t.transparencyPage.officeLabel}
              </span>
              <p className="text-sm font-bold text-[#1A3020]">{siteSettings.headOffice}</p>
              <p className="text-[11px] text-[#5A5A40] leading-normal">
                {siteSettings.officeHours}
              </p>
            </StaggerItem>

            <StaggerItem className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">
                {t.transparencyPage.foundedLabel}
              </span>
              <p className="text-sm font-bold text-[#1A3020]">
                {t.transparencyPage.foundedWord} {siteSettings.foundedYear}
              </p>
              <p className="text-[11px] text-[#5A5A40] leading-normal">
                {t.transparencyPage.coFoundersPrefix}{' '}
                {(siteSettings.founders || ['Mr. Ssebandeke Nathan', 'Mr. Mawejje Herbert']).join(' & ')}
              </p>
            </StaggerItem>
          </StaggerGrid>

          <div className="p-4 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#F27D26] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#1A3020]">{t.transparencyPage.truthTitle} </strong>
              {t.transparencyPage.truthBody}
            </div>
          </div>
        </RevealSection>
      </section>

      {/* 2. Live Financial Allocation Model */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <RevealSection className="bg-[#F5F2EA] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] space-y-8">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-extrabold text-[#1A3020]">
              {t.transparencyPage.stewardshipTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A40]">
              {t.transparencyPage.stewardshipSubtitle}
            </p>
          </div>

          {allocations.length === 0 ? (
            <div className="bg-[#FDFCF8] p-8 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
              <Database className="w-6 h-6 text-[#F27D26] mx-auto" />
              <p className="text-sm font-bold text-[#1A3020]">
                {isSupabaseConfigured
                  ? t.transparencyPage.noAllocationsConnected
                  : t.transparencyPage.noAllocationsDisconnected}
              </p>
              <p className="text-xs text-[#5A5A40]">{t.transparencyPage.noAllocationsHint}</p>
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {allocations.map((item, idx) => (
                <StaggerItem
                  key={item.id}
                  hoverLift
                  className="bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow text-center space-y-3"
                >
                  <div
                    className={`text-3xl font-extrabold font-mono tabular-nums ${
                      idx === 1 ? 'text-[#F27D26]' : idx === 2 ? 'text-[#5A5A40]' : 'text-[#1A3020]'
                    }`}
                  >
                    {item.allocationPercent !== undefined ? (
                      <AnimatedCounter value={`${item.allocationPercent}%`} />
                    ) : (
                      t.transparencyPage.verifiedLabel
                    )}
                  </div>
                  {item.allocationPercent !== undefined && (
                    <AnimatedProgressBar
                      percentage={item.allocationPercent}
                      heightClass="h-2.5"
                      trackBgClass="bg-[#E6E2D3]"
                      barColorClass={
                        idx === 1 ? 'bg-[#F27D26]' : idx === 2 ? 'bg-[#5A5A40]' : 'bg-[#1A3020]'
                      }
                      delay={0.12 * idx}
                      duration={1.1}
                    />
                  )}
                  <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                    {item.title}
                  </h3>
                  {item.fiscalYear && (
                    <p className="text-[10px] font-semibold text-[#F27D26] uppercase tracking-wider">
                      {item.category} · FY {item.fiscalYear}
                    </p>
                  )}
                  <p className="text-xs text-[#5A5A40] leading-relaxed">{item.summary}</p>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </RevealSection>
      </section>

      {/* 3. Annual Audits & Statutory Filings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <RevealSection className="space-y-1">
          <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
            {t.transparencyPage.auditsBadge}
          </span>
          <h2 className="text-2xl font-extrabold text-[#1A3020]">
            {t.transparencyPage.auditsTitle}
          </h2>
        </RevealSection>

        {audits.length === 0 ? (
          <div className="bg-[#F5F2EA] p-8 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
            <FileCheck2 className="w-6 h-6 text-[#5A5A40] mx-auto" />
            <p className="text-sm font-bold text-[#1A3020]">
              {isSupabaseConfigured
                ? t.transparencyPage.noAuditsConnected
                : t.transparencyPage.noAuditsDisconnected}
            </p>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {audits.map((audit) => (
              <StaggerItem
                key={audit.id}
                hoverLift
                className="bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] hover:border-[#F27D26] hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider">
                    {audit.category} {audit.fiscalYear ? `· FY ${audit.fiscalYear}` : ''}
                  </p>
                  <h3 className="text-base font-bold text-[#1A3020]">{audit.title}</h3>
                  <p className="text-xs text-[#5A5A40] leading-relaxed">{audit.summary}</p>
                </div>

                <div className="pt-3 border-t border-[#E6E2D3] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveReportModal(audit)}
                    className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.transparencyPage.readAuditBtn}</span>
                  </button>

                  {audit.documentUrl ? (
                    <a
                      href={audit.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.transparencyPage.downloadDocBtn}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownloadSummary(audit)}
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.transparencyPage.downloadDossierBtn}</span>
                    </button>
                  )}
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* 4. Governance Policies Repository */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <RevealSection className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
              {t.transparencyPage.policiesBadge}
            </span>
            <h2 className="text-2xl font-extrabold text-[#1A3020]">
              {t.transparencyPage.policiesTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('safeguarding')}
            className="px-4 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.transparencyPage.safeguardingPortalBtn}
          </button>
        </RevealSection>

        {policies.length === 0 ? (
          <div className="bg-[#F5F2EA] p-8 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
            <FileText className="w-6 h-6 text-[#5A5A40] mx-auto" />
            <p className="text-sm font-bold text-[#1A3020]">
              {isSupabaseConfigured
                ? t.transparencyPage.noPoliciesConnected
                : t.transparencyPage.noPoliciesDisconnected}
            </p>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {policies.map((p) => (
              <StaggerItem
                key={p.id}
                hoverLift
                className="bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] shadow-2xs hover:border-[#F27D26] hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider">
                    {p.category} {p.fiscalYear ? `· ${p.fiscalYear}` : ''}
                  </p>
                  <h3 className="text-base font-bold text-[#1A3020]">{p.title}</h3>
                  <p className="text-xs text-[#5A5A40] leading-relaxed">{p.summary}</p>
                </div>

                <div className="pt-3 border-t border-[#E6E2D3] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveReportModal(p)}
                    className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t.transparencyPage.viewPolicyBtn}</span>
                  </button>
                  {p.documentUrl ? (
                    <a
                      href={p.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.transparencyPage.downloadPdfBtn}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownloadSummary(p)}
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.transparencyPage.downloadSummaryBtn}</span>
                    </button>
                  )}
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* Policy / Audit Details Modal */}
      <AnimatedModalShell
        isOpen={Boolean(activeReportModal)}
        onClose={() => setActiveReportModal(null)}
        maxWidthClass="max-w-2xl"
        ariaLabel={modalReport?.title}
      >
        {modalReport && (
          <div className="bg-[#FDFCF8] rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative">
            <div className="bg-[#1A3020] text-white p-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#F27D26] font-bold uppercase">
                  {modalReport.category}
                  {modalReport.fiscalYear ? ` · ${modalReport.fiscalYear}` : ''}
                </span>
                <h3 className="text-lg font-bold text-[#FDFCF8]">{modalReport.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReportModal(null)}
                className="text-[#E6E2D3] hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 text-xs sm:text-sm text-[#1A3020] whitespace-pre-line leading-relaxed font-sans">
              {modalReport.fullText || modalReport.summary}
            </div>

            <div className="p-4 bg-[#F5F2EA] border-t border-[#E6E2D3] flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDownloadSummary(modalReport)}
                className="px-4 py-2 bg-[#FDFCF8] hover:bg-[#E6E2D3] border border-[#E6E2D3] text-[#1A3020] text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.transparencyPage.downloadSummaryBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveReportModal(null)}
                className="px-5 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </AnimatedModalShell>
    </div>
  );
};
