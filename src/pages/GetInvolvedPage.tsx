import React, { useState } from 'react';
import {
  Heart,
  HeartHandshake,
  Building2,
  Send,
  CheckCircle2
} from 'lucide-react';
import { submitPartnershipInquiry } from '../lib/storage';
import { useI18n } from '../i18n/I18nContext';
import { AnimatePresence, motion } from 'motion/react';
import {
  EDITORIAL_EASE,
  RevealSection,
  StaggerGrid,
  StaggerItem
} from '../components/common/MotionPrimitives';

interface GetInvolvedPageProps {
  onNavigate: (tab: string, meta?: any) => void;
  onOpenDonate: (fundCategory?: string) => void;
  onOpenVolunteer: () => void;
}

export const GetInvolvedPage: React.FC<GetInvolvedPageProps> = ({
  onOpenDonate,
  onOpenVolunteer
}) => {
  const { t } = useI18n();
  const [partnerType, setPartnerType] = useState<'mosque' | 'ngo' | 'corporate' | 'school' | 'individual'>('mosque');
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [proposalDetails, setProposalDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      submitPartnershipInquiry({
        organizationName: orgName,
        organizationType: partnerType,
        contactPerson: contactName,
        email,
        phone,
        country: 'Uganda',
        partnershipScope: partnerType,
        partnershipType: partnerType,
        proposalDetails,
        message: proposalDetails
      });
      setIsSubmitting(false);
      setSubmitted(true);
    }, 700);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-semibold uppercase tracking-wider border border-[#F27D26]/30">
            <HeartHandshake className="w-3.5 h-3.5 text-[#F27D26]" />
            {t.getInvolvedPage.heroBadge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.getInvolvedPage.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            {t.getInvolvedPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* Pathways Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem hoverLift className="bg-[#FDFCF8] p-6 sm:p-8 rounded-3xl border border-[#E6E2D3] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#F27D26] flex items-center justify-center font-bold">
                <Heart className="w-6 h-6 fill-[#F27D26] text-[#F27D26]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A3020]">{t.getInvolvedPage.pathway1Title}</h3>
              <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                {t.getInvolvedPage.pathway1Desc}
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenDonate()}
              className="w-full py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {t.getInvolvedPage.pathway1Cta}
            </motion.button>
          </StaggerItem>

          <StaggerItem hoverLift className="bg-[#FDFCF8] p-6 sm:p-8 rounded-3xl border border-[#E6E2D3] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] flex items-center justify-center font-bold">
                <HeartHandshake className="w-6 h-6 text-[#1A3020]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A3020]">{t.getInvolvedPage.pathway2Title}</h3>
              <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                {t.getInvolvedPage.pathway2Desc}
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={onOpenVolunteer}
              className="w-full py-3 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {t.getInvolvedPage.pathway2Cta}
            </motion.button>
          </StaggerItem>

          <StaggerItem hoverLift className="bg-[#FDFCF8] p-6 sm:p-8 rounded-3xl border border-[#E6E2D3] shadow-sm hover:shadow-md transition-shadow space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#5A5A40] flex items-center justify-center font-bold">
                <Building2 className="w-6 h-6 text-[#5A5A40]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A3020]">{t.getInvolvedPage.pathway3Title}</h3>
              <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                {t.getInvolvedPage.pathway3Desc}
              </p>
            </div>
            <a
              href="#partnership-form"
              className="w-full py-3 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] border border-[#E6E2D3] text-center font-bold text-xs rounded-xl transition-colors block cursor-pointer"
            >
              {t.getInvolvedPage.pathway3Cta}
            </a>
          </StaggerItem>
        </StaggerGrid>
      </section>

      {/* Faith & Community Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <RevealSection className="bg-[#1A3020] rounded-3xl p-8 sm:p-12 border border-[#E6E2D3] text-[#FDFCF8] space-y-4 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-bold uppercase tracking-wider border border-[#F27D26]/30">
            {t.getInvolvedPage.faithBadge}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FDFCF8]">
            {t.getInvolvedPage.faithTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#E6E2D3] leading-relaxed max-w-3xl font-light">
            {t.getInvolvedPage.faithDesc}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenDonate('Zakat & Sadaqah Jariyah')}
              className="px-6 py-2.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              {t.getInvolvedPage.faithDonateCta}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setPartnerType('mosque');
                document.getElementById('partnership-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-5 py-2.5 bg-[#24422c] hover:bg-[#1A3020] text-[#FDFCF8] font-bold text-xs rounded-xl border border-[#F27D26]/40 transition-colors cursor-pointer"
            >
              {t.getInvolvedPage.faithRegisterCta}
            </motion.button>
          </div>
        </RevealSection>
      </section>

      {/* Partnership Proposal Submission Form */}
      <section id="partnership-form" className="max-w-4xl mx-auto px-4 sm:px-6">
        <RevealSection className="bg-[#FDFCF8] p-6 sm:p-10 rounded-3xl border border-[#E6E2D3] shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#F27D26] text-xs font-bold uppercase tracking-wider border border-[#E6E2D3]">
              {t.getInvolvedPage.formBadge}
            </div>
            <h2 className="text-2xl font-extrabold text-[#1A3020]">
              {t.getInvolvedPage.formTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A40]">{t.getInvolvedPage.formSubtitle}</p>
          </div>

          <AnimatePresence mode="wait">
            {!submitted ? (
              <motion.form
                key="partner-form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                onSubmit={handlePartnerSubmit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.getInvolvedPage.entityTypeLabel}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { id: 'mosque', label: t.getInvolvedPage.entityTypes.mosque },
                      { id: 'ngo', label: t.getInvolvedPage.entityTypes.ngo },
                      { id: 'corporate', label: t.getInvolvedPage.entityTypes.corporate },
                      { id: 'school', label: t.getInvolvedPage.entityTypes.school },
                      { id: 'individual', label: t.getInvolvedPage.entityTypes.individual }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPartnerType(item.id as any)}
                        className={`p-2 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                          partnerType === item.id
                            ? 'bg-[#1A3020] text-[#FDFCF8] border-[#1A3020]'
                            : 'bg-[#F5F2EA] text-[#5A5A40] border-[#E6E2D3] hover:bg-[#E6E2D3]/60'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.getInvolvedPage.orgNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder={t.getInvolvedPage.orgNamePlaceholder}
                      className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.getInvolvedPage.contactPersonLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={t.getInvolvedPage.contactPersonPlaceholder}
                      className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.getInvolvedPage.emailLabel}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.getInvolvedPage.emailPlaceholder}
                      className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.getInvolvedPage.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.getInvolvedPage.phonePlaceholder}
                      className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.getInvolvedPage.proposalLabel}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={proposalDetails}
                    onChange={(e) => setProposalDetails(e.target.value)}
                    placeholder={t.getInvolvedPage.proposalPlaceholder}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>{t.getInvolvedPage.submittingBtn}</span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Send className="w-4 h-4" />
                      {t.getInvolvedPage.submitBtn}
                    </span>
                  )}
                </motion.button>
              </motion.form>
            ) : (
              <motion.div
                key="partner-success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="text-center py-8 space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-[#F5F2EA] text-[#F27D26] flex items-center justify-center mx-auto border border-[#E6E2D3]">
                  <CheckCircle2 className="w-10 h-10 text-[#F27D26]" />
                </div>
                <h3 className="text-xl font-bold text-[#1A3020]">
                  {t.getInvolvedPage.successTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#5A5A40] max-w-md mx-auto leading-relaxed">
                  {t.getInvolvedPage.successBodyPrefix} <strong>{contactName}</strong> ({orgName}).{' '}
                  {t.getInvolvedPage.successBodyMiddle} <strong>{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setOrgName('');
                    setContactName('');
                    setEmail('');
                    setPhone('');
                    setProposalDetails('');
                  }}
                  className="px-6 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {t.getInvolvedPage.submitAnother}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </RevealSection>
      </section>
    </div>
  );
};
