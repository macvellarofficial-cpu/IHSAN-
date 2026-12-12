import React, { useState } from 'react';
import { X, ShieldAlert, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { submitSafeguardingReport } from '../../lib/storage';
import { SafeguardingReport } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { AnimatedModalShell, EDITORIAL_EASE } from './MotionPrimitives';

interface SafeguardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SafeguardingModal: React.FC<SafeguardingModalProps> = ({ isOpen, onClose }) => {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [reporterType, setReporterType] = useState<'confidential' | 'named'>('confidential');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [incidentLocation, setIncidentLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [incidentDetails, setIncidentDetails] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<'medium' | 'high' | 'critical'>('high');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<SafeguardingReport | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentLocation.trim() || !incidentDetails.trim()) {
      setFormError(t.modals.safeguarding.errDetailsRequired);
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      const rep = submitSafeguardingReport({
        reporterType,
        reporterName: reporterType === 'named' ? reporterName : undefined,
        reporterEmail: reporterType === 'named' ? reporterEmail : undefined,
        reporterPhone: reporterType === 'named' ? reporterPhone : undefined,
        incidentLocation,
        incidentDate: incidentDate || undefined,
        incidentDetails,
        urgencyLevel,
      });
      setIsSubmitting(false);
      setSubmittedReport(rep);
    }, 800);
  };

  const handleResetAndClose = () => {
    setSubmittedReport(null);
    setFormError(null);
    setReporterType('confidential');
    setReporterName('');
    setReporterEmail('');
    setReporterPhone('');
    setIncidentLocation('');
    setIncidentDate('');
    setIncidentDetails('');
    onClose();
  };

  return (
    <AnimatedModalShell
      isOpen={isOpen}
      onClose={handleResetAndClose}
      ariaLabel={t.modals.safeguarding.title}
      maxWidthClass="max-w-xl"
      overlayClassName="!bg-[#1A3020]/75 backdrop-blur-xs p-4 sm:p-6"
    >
      <div className="bg-[#FDFCF8] w-full rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative">

        {/* Header */}
        <div className="bg-[#1A3020] text-[#FDFCF8] p-5 sm:p-6 relative border-b-4 border-[#F27D26] bg-islamic-pattern">
          <button
            onClick={handleResetAndClose}
            aria-label={t.common.close}
            className="absolute top-4 end-4 text-[#E6E2D3] hover:text-[#FDFCF8] p-1 rounded-lg hover:bg-[#24422c] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1 pe-8">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F27D26] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" /> {t.modals.safeguarding.badge}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FDFCF8] flex items-center gap-2">
            {t.modals.safeguarding.title}
          </h2>
          <p className="text-xs text-[#E6E2D3] mt-1 font-light">
            {t.modals.safeguarding.subtitle}
          </p>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
          {!submittedReport ? (
            <motion.form
              key="safeguarding-form"
              onSubmit={handleSubmit}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
              className="space-y-4"
            >

              <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1A3020]">{t.modals.safeguarding.privacyTitle}</p>
                  <p className="text-[11px] text-[#5A5A40] leading-relaxed">
                    {t.modals.safeguarding.privacyDesc}
                  </p>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1.5">
                  {t.modals.safeguarding.modeLabel}
                </label>
                <div className="grid grid-cols-2 gap-2 bg-[#F5F2EA] p-1 rounded-xl border border-[#E6E2D3]">
                  <button
                    type="button"
                    onClick={() => setReporterType('confidential')}
                    className={`py-2 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      reporterType === 'confidential'
                        ? 'bg-[#1A3020] text-[#FDFCF8] shadow-xs'
                        : 'text-[#5A5A40] hover:text-[#1A3020]'
                    }`}
                  >
                    {t.modals.safeguarding.anonymousBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReporterType('named')}
                    className={`py-2 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      reporterType === 'named'
                        ? 'bg-[#F27D26] text-white shadow-xs'
                        : 'text-[#5A5A40] hover:text-[#1A3020]'
                    }`}
                  >
                    {t.modals.safeguarding.namedBtn}
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {reporterType === 'named' && (
                  <motion.div
                    key="named-reporter-fields"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#1A3020] mb-1">{t.modals.safeguarding.yourName}</label>
                        <input
                          type="text"
                          value={reporterName}
                          onChange={(e) => setReporterName(e.target.value)}
                          placeholder={t.modals.safeguarding.yourName}
                          className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-lg focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-[#1A3020] mb-1">{t.modals.safeguarding.email}</label>
                          <input
                            type="email"
                            value={reporterEmail}
                            onChange={(e) => setReporterEmail(e.target.value)}
                            placeholder={t.modals.donation.emailPlaceholder}
                            className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-lg focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#1A3020] mb-1">{t.modals.safeguarding.phone}</label>
                          <input
                            type="tel"
                            value={reporterPhone}
                            onChange={(e) => setReporterPhone(e.target.value)}
                            placeholder="+256 700 000 000"
                            className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-lg focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.safeguarding.locationLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={incidentLocation}
                    onChange={(e) => {
                      setIncidentLocation(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder={t.modals.safeguarding.locationPlaceholder}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.safeguarding.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.safeguarding.urgencyLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUrgencyLevel('medium')}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                      urgencyLevel === 'medium'
                        ? 'bg-[#F5F2EA] text-[#1A3020] border-[#F27D26] font-bold ring-1 ring-[#F27D26]'
                        : 'bg-[#F5F2EA] text-[#5A5A40] border-[#E6E2D3]'
                    }`}
                  >
                    {t.modals.safeguarding.urgencyMedium}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgencyLevel('high')}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                      urgencyLevel === 'high'
                        ? 'bg-[#F27D26]/10 text-[#F27D26] border-[#F27D26] font-bold ring-1 ring-[#F27D26]'
                        : 'bg-[#F5F2EA] text-[#5A5A40] border-[#E6E2D3]'
                    }`}
                  >
                    {t.modals.safeguarding.urgencyHigh}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgencyLevel('critical')}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer ${
                      urgencyLevel === 'critical'
                        ? 'bg-rose-100 text-rose-950 border-rose-600 font-bold ring-1 ring-rose-600'
                        : 'bg-[#F5F2EA] text-[#5A5A40] border-[#E6E2D3]'
                    }`}
                  >
                    {t.modals.safeguarding.urgencyCritical}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.safeguarding.detailsLabel}
                </label>
                <textarea
                  rows={4}
                  required
                  value={incidentDetails}
                  onChange={(e) => {
                    setIncidentDetails(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={t.modals.safeguarding.detailsPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>

              <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-[11px] text-[#5A5A40]">
                <span className="font-semibold text-[#1A3020]">{t.modals.safeguarding.hotlinePrefix} </span>
                <a href="tel:+256771034023" className="text-[#F27D26] font-bold hover:underline" dir="ltr">
                  +256771034023
                </a> {t.modals.safeguarding.hotlineSuffix}
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={prefersReducedMotion || isSubmitting ? undefined : { scale: 1.01 }}
                whileTap={prefersReducedMotion || isSubmitting ? undefined : { scale: 0.99 }}
                className="w-full py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>{t.modals.safeguarding.submitting}</span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    {t.modals.safeguarding.submitBtn}
                  </span>
                )}
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              key="safeguarding-success"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.26, ease: EDITORIAL_EASE }}
              className="text-center py-6 space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-[#F5F2EA] text-[#F27D26] border border-[#E6E2D3] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-[#F27D26]" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#1A3020]">
                  {t.modals.safeguarding.receivedTitle}
                </h3>
                <p className="text-xs text-[#5A5A40] max-w-md mx-auto mt-1 leading-relaxed">
                  {t.modals.safeguarding.receivedDesc}
                </p>
              </div>

              <div className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] max-w-sm mx-auto font-mono text-xs">
                <p className="text-[#5A5A40]">{t.modals.safeguarding.trackingRef}</p>
                <p className="text-base font-bold text-[#1A3020] mt-1">{submittedReport.referenceNumber}</p>
                <p className="text-[10px] text-[#5A5A40]/80 mt-1">{t.modals.safeguarding.keepRef}</p>
              </div>

              <motion.button
                onClick={handleResetAndClose}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                className="px-6 py-2.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {t.modals.safeguarding.closeWindow}
              </motion.button>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </AnimatedModalShell>
  );
};

