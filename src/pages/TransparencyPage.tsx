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
  const [activeReportModal, setActiveReportModal] = useState<TransparencyReport | null>(null);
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

    setDownloadNotice(
      `Downloaded verified summary for "${report.title}". Official signed archive copies are held at ${siteSettings.headOffice}.`
    );
    setTimeout(() => setDownloadNotice(null), 5000);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <p className="inline-flex items-center gap-2 text-[#F27D26] text-xs font-semibold uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
            <span>Open Governance · Fiduciary Trust</span>
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            Transparency &amp; Accountability Portal
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            We hold ourselves to the highest ethical, legal, and financial standards. Explore our regulatory registration status, annual audits, fund allocations, and live governance policies.
          </p>
        </div>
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
        <div className="bg-[#FDFCF8] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D3]">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
                Regulatory Credentials
              </span>
              <h2 className="text-2xl font-extrabold text-[#1A3020]">
                Uganda NGO Registration &amp; Governance Status
              </h2>
            </div>
            <div className="px-4 py-2 bg-[#F5F2EA] rounded-xl border border-[#E6E2D3] text-xs text-[#1A3020] font-mono font-bold">
              Status: Active Charitable Entity
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">
                Registration Number
              </span>
              <p className="text-base font-mono font-bold text-[#1A3020] tabular-nums">
                {siteSettings.ngoRegistrationNumber}
              </p>
              <p className="text-[11px] text-[#5A5A40] leading-normal">
                Registered non-governmental charitable organisation in Uganda.
              </p>
            </div>

            <div className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">
                Head Office Secretariat
              </span>
              <p className="text-sm font-bold text-[#1A3020]">{siteSettings.headOffice}</p>
              <p className="text-[11px] text-[#5A5A40] leading-normal">
                {siteSettings.officeHours}
              </p>
            </div>

            <div className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <span className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">
                Founding Year &amp; Leadership
              </span>
              <p className="text-sm font-bold text-[#1A3020]">
                Founded {siteSettings.foundedYear}
              </p>
              <p className="text-[11px] text-[#5A5A40] leading-normal">
                Co-Founders: {(siteSettings.founders || ['Mr. Ssebandeke Nathan', 'Mr. Mawejje Herbert']).join(' & ')}
              </p>
            </div>
          </div>

          {/* Compliance note */}
          <div className="p-4 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#F27D26] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#1A3020]">Truth in Public Communication: </strong>
              Albernath Children's Foundation adheres strictly to verifiable public reporting. We never exaggerate beneficiary metrics, fabricate partner endorsements, or misrepresent financial statements.
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Financial Allocation Model */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#F5F2EA] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3] space-y-8">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-extrabold text-[#1A3020]">
              How Charitable Contributions Are Stewarded
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A40]">
              Live stewardship breakdown synchronized directly from our Transparency ledger in Supabase.
            </p>
          </div>

          {allocations.length === 0 ? (
            <div className="bg-[#FDFCF8] p-8 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
              <Database className="w-6 h-6 text-[#F27D26] mx-auto" />
              <p className="text-sm font-bold text-[#1A3020]">
                {isSupabaseConfigured
                  ? 'No published fund allocation records yet.'
                  : 'Connect Supabase to display live fund allocation breakdowns.'}
              </p>
              <p className="text-xs text-[#5A5A40]">
                Administrators can add or seed fund allocations from the Transparency CMS tab.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {allocations.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] text-center space-y-2"
                >
                  <div
                    className={`text-3xl font-extrabold font-mono tabular-nums ${
                      idx === 1 ? 'text-[#F27D26]' : idx === 2 ? 'text-[#5A5A40]' : 'text-[#1A3020]'
                    }`}
                  >
                    {item.allocationPercent !== undefined ? `${item.allocationPercent}%` : 'Verified'}
                  </div>
                  <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                    {item.title}
                  </h3>
                  {item.fiscalYear && (
                    <p className="text-[10px] font-semibold text-[#F27D26] uppercase tracking-wider">
                      {item.category} · FY {item.fiscalYear}
                    </p>
                  )}
                  <p className="text-xs text-[#5A5A40] leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Annual Audits & Statutory Filings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
            Independent Reviews · Regulatory Filings
          </span>
          <h2 className="text-2xl font-extrabold text-[#1A3020]">
            Annual Audits &amp; Compliance Reports
          </h2>
        </div>

        {audits.length === 0 ? (
          <div className="bg-[#F5F2EA] p-8 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
            <FileCheck2 className="w-6 h-6 text-[#5A5A40] mx-auto" />
            <p className="text-sm font-bold text-[#1A3020]">
              {isSupabaseConfigured
                ? 'No published annual audit reports in database yet.'
                : 'Annual audit filings will appear once Supabase is connected.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {audits.map((audit) => (
              <div
                key={audit.id}
                className="bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] hover:border-[#F27D26] transition-all space-y-3 flex flex-col justify-between"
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
                    <span>Read Audit Summary</span>
                  </button>

                  {audit.documentUrl ? (
                    <a
                      href={audit.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Document</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownloadSummary(audit)}
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Dossier</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Governance Policies Repository */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
              Policy Repository
            </span>
            <h2 className="text-2xl font-extrabold text-[#1A3020]">
              Institutional Governance Policies
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('safeguarding')}
            className="px-4 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Child Safeguarding Portal →
          </button>
        </div>

        {policies.length === 0 ? (
          <div className="bg-[#F5F2EA] p-8 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
            <FileText className="w-6 h-6 text-[#5A5A40] mx-auto" />
            <p className="text-sm font-bold text-[#1A3020]">
              {isSupabaseConfigured
                ? 'No published governance policies found.'
                : 'Governance policies will appear once Supabase is connected.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {policies.map((p) => (
              <div
                key={p.id}
                className="bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] shadow-2xs hover:border-[#F27D26] transition-all space-y-3 flex flex-col justify-between"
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
                    <span>View Policy Details</span>
                  </button>
                  {p.documentUrl ? (
                    <a
                      href={p.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownloadSummary(p)}
                      className="text-xs font-semibold text-[#5A5A40] hover:text-[#1A3020] flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Summary</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Policy / Audit Details Modal */}
      {activeReportModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FDFCF8] w-full max-w-2xl rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative animate-in fade-in">
            <div className="bg-[#1A3020] text-white p-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#F27D26] font-bold uppercase">
                  {activeReportModal.category}
                  {activeReportModal.fiscalYear ? ` · ${activeReportModal.fiscalYear}` : ''}
                </span>
                <h3 className="text-lg font-bold text-[#FDFCF8]">{activeReportModal.title}</h3>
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
              {activeReportModal.fullText || activeReportModal.summary}
            </div>

            <div className="p-4 bg-[#F5F2EA] border-t border-[#E6E2D3] flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDownloadSummary(activeReportModal)}
                className="px-4 py-2 bg-[#FDFCF8] hover:bg-[#E6E2D3] border border-[#E6E2D3] text-[#1A3020] text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Summary</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveReportModal(null)}
                className="px-5 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
