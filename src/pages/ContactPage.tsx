import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { submitContactMessage } from '../lib/storage';
import { SiteSettings } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { EDITORIAL_EASE, RevealSection } from '../components/common/MotionPrimitives';

interface ContactPageProps {
  siteSettings: SiteSettings;
  initialSubject?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  siteSettings,
  initialSubject
}) => {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(initialSubject || t.contactPage.subjects[0] || 'General Inquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (!initialSubject) {
      setSubject(t.contactPage.subjects[0] || 'General Inquiry');
    }
  }, [t, initialSubject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      submitContactMessage({
        name: fullName,
        fullName,
        email,
        phone,
        subject,
        message
      });
      setIsSubmitting(false);
      setIsSent(true);
    }, 700);
  };

  const resolvedAddress =
    siteSettings.headOfficeAddress || siteSettings.headOffice || 'Lubowa, Kampala, Uganda';
  const resolvedPrimaryPhone =
    siteSettings.phonePrimary || siteSettings.contactPhone || '+256771034023';
  const resolvedWhatsapp = siteSettings.whatsappNumber || '+256771034023';
  const resolvedEmail =
    siteSettings.emailGeneral || siteSettings.contactEmail || 'info@albernathchildrensfoundation.org';

  const whatsappHref = `https://wa.me/${resolvedWhatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    "Hello Albernath Children's Foundation. I would like to get in touch regarding your work in Uganda."
  )}`;

  const subjectOptions = initialSubject && !t.contactPage.subjects.includes(initialSubject)
    ? [initialSubject, ...t.contactPage.subjects]
    : t.contactPage.subjects;

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection yOffset={12} className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-semibold uppercase tracking-wider border border-[#F27D26]/30">
            <MapPin className="w-3.5 h-3.5 text-[#F27D26]" />
            {t.contactPage.heroBadge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.contactPage.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            {t.contactPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* Main Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Office Details */}
          <RevealSection yOffset={14} className="lg:col-span-5 space-y-6">
            <div className="bg-[#FDFCF8] p-6 sm:p-8 rounded-3xl border border-[#E6E2D3] shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-[#1A3020] pb-4 border-b border-[#E6E2D3]">
                {t.contactPage.hqInfoTitle}
              </h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#F27D26] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A3020] uppercase">
                      {t.contactPage.addressLabel}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5A5A40] mt-0.5 font-medium">
                      {resolvedAddress}
                    </p>
                    <p className="text-[11px] text-[#5A5A40]/70">{t.contactPage.addressSub}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A3020] uppercase">
                      {t.contactPage.phoneLabel}
                    </h3>
                    <a
                      href={`tel:${resolvedPrimaryPhone.replace(/\s+/g, '')}`}
                      dir="ltr"
                      className="text-xs sm:text-sm text-[#1A3020] hover:text-[#F27D26] font-bold mt-0.5 block"
                    >
                      {resolvedPrimaryPhone}
                    </a>
                    <p className="text-[11px] text-[#5A5A40]/70">{t.contactPage.phoneHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5 fill-[#25D366] text-white" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A3020] uppercase">
                      {t.contactPage.whatsappLabel}
                    </h3>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm text-[#1EBE5D] hover:underline font-bold mt-0.5 block"
                    >
                      <span dir="ltr">{resolvedWhatsapp}</span> ({t.contactPage.whatsappClickCta})
                    </a>
                    <p className="text-[11px] text-[#5A5A40]/70">{t.contactPage.whatsappSub}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#5A5A40] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A3020] uppercase">
                      {t.contactPage.emailLabel}
                    </h3>
                    <a
                      href={`mailto:${resolvedEmail}`}
                      dir="ltr"
                      className="text-xs sm:text-sm text-[#1A3020] hover:text-[#F27D26] font-bold mt-0.5 block"
                    >
                      {resolvedEmail}
                    </a>
                    <p className="text-[11px] text-[#5A5A40]/70">
                      {t.contactPage.mediaPrefix} media@albernathchildrensfoundation.org
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] border border-[#E6E2D3] text-[#5A5A40] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A3020] uppercase">
                      {t.contactPage.hoursLabel}
                    </h3>
                    <p className="text-xs text-[#5A5A40] mt-0.5">
                      {t.contactPage.hoursBodyLine1}
                      <br />
                      {t.contactPage.hoursBodyLine2}
                      <br />
                      {t.contactPage.hoursBodyLine3}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#F5F2EA] p-6 rounded-3xl border border-[#E6E2D3] space-y-2">
              <h3 className="text-xs font-bold text-[#1A3020] uppercase">
                {t.contactPage.directionsTitle}
              </h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">
                {t.contactPage.directionsBody}
              </p>
            </div>
            </RevealSection>

          {/* Right Column: Contact Message Form */}
          <RevealSection yOffset={14} delay={0.06} className="lg:col-span-7 bg-[#FDFCF8] p-6 sm:p-10 rounded-3xl border border-[#E6E2D3] shadow-sm space-y-6">
            <div className="space-y-1 pb-4 border-b border-[#E6E2D3]">
              <h2 className="text-2xl font-extrabold text-[#1A3020]">
                {t.contactPage.formTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5A40]">{t.contactPage.formSubtitle}</p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
            {!isSent ? (
              <motion.form
                key="contact-form"
                onSubmit={handleSubmit}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: EDITORIAL_EASE }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.contactPage.fullNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.contactPage.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl text-xs focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.contactPage.emailInputLabel}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.contactPage.emailInputPlaceholder}
                      className="w-full px-3.5 py-2.5 bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl text-xs focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.contactPage.phoneInputLabel}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.contactPage.phoneInputPlaceholder}
                      className="w-full px-3.5 py-2.5 bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl text-xs focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                      {t.contactPage.subjectLabel}
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl text-xs focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden font-medium"
                    >
                      {subjectOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.contactPage.messageLabel}
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contactPage.messagePlaceholder}
                    className="w-full px-3.5 py-2.5 bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl text-xs focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={prefersReducedMotion || isSubmitting ? undefined : { scale: 1.01 }}
                  whileTap={prefersReducedMotion || isSubmitting ? undefined : { scale: 0.99 }}
                  className="w-full py-3.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>{t.contactPage.sendingBtn}</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-white" />
                      <span>{t.contactPage.sendBtn}</span>
                    </span>
                  )}
                </motion.button>
              </motion.form>
            ) : (
              <motion.div
                key="contact-success"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: EDITORIAL_EASE }}
                className="text-center py-10 space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-[#F5F2EA] text-[#F27D26] flex items-center justify-center mx-auto border border-[#E6E2D3]">
                  <CheckCircle2 className="w-10 h-10 text-[#F27D26]" />
                </div>
                <h3 className="text-xl font-bold text-[#1A3020]">{t.contactPage.successTitle}</h3>
                <p className="text-xs sm:text-sm text-[#5A5A40] max-w-md mx-auto leading-relaxed">
                  {t.contactPage.successBodyPrefix} <strong>{fullName}</strong>.{' '}
                  {t.contactPage.successBodyMiddle} <strong>{email}</strong>.
                </p>
                <motion.button
                  type="button"
                  onClick={() => {
                    setIsSent(false);
                    setMessage('');
                  }}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  className="px-6 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {t.contactPage.sendAnother}
                </motion.button>
              </motion.div>
            )}
            </AnimatePresence>
          </RevealSection>
        </div>
      </section>
    </div>
  );
};
