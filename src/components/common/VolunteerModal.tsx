import React, { useState } from 'react';
import { X, HeartHandshake, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { submitVolunteerApplication } from '../../lib/storage';
import { VolunteerApplication } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { AnimatedModalShell, EDITORIAL_EASE } from './MotionPrimitives';

interface VolunteerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VolunteerModal: React.FC<VolunteerModalProps> = ({ isOpen, onClose }) => {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Uganda');
  const [locationCity, setLocationCity] = useState('');
  const [profession, setProfession] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [areaOfInterest, setAreaOfInterest] = useState('Education & Tutoring');
  const [availability, setAvailability] = useState<'weekdays' | 'weekends' | 'flexible' | 'full_time' | 'remote'>('flexible');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [motivation, setMotivation] = useState('');
  const [hasChildProtectionConsent, setHasChildProtectionConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<VolunteerApplication | null>(null);

  const skillOptions = [
    'Teaching & Literacy',
    'Community Health & Nursing',
    'Logistics & Distribution',
    'Psychosocial & Counseling',
    'Photography & Media',
    'Fundraising & Grant Writing',
    'Water & Sanitation Engineering',
    'Administrative Support',
    'Youth Sports & Mentorship'
  ];

  const handleSkillToggle = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChildProtectionConsent) {
      setFormError(t.modals.volunteer.errConsentRequired);
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      const app = submitVolunteerApplication({
        fullName,
        email,
        phone,
        country,
        locationCity,
        profession,
        skills: selectedSkills,
        areaOfInterest,
        availability,
        experienceSummary,
        motivation,
        hasChildProtectionConsent,
      });
      setIsSubmitting(false);
      setSubmittedApp(app);
    }, 800);
  };

  const handleResetAndClose = () => {
    setSubmittedApp(null);
    setFormError(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setLocationCity('');
    setProfession('');
    setSelectedSkills([]);
    setExperienceSummary('');
    setMotivation('');
    setHasChildProtectionConsent(false);
    onClose();
  };

  return (
    <AnimatedModalShell
      isOpen={isOpen}
      onClose={handleResetAndClose}
      ariaLabel={t.modals.volunteer.title}
      maxWidthClass="max-w-2xl"
      overlayClassName="!bg-[#1A3020]/70 backdrop-blur-xs p-4 sm:p-6"
    >
      <div className="bg-[#FDFCF8] w-full rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative">

        {/* Header */}
        <div className="bg-[#1A3020] text-[#FDFCF8] p-5 sm:p-6 relative bg-islamic-pattern border-b-2 border-[#F27D26]">
          <button
            onClick={handleResetAndClose}
            aria-label={t.common.close}
            className="absolute top-4 end-4 text-[#E6E2D3] hover:text-[#FDFCF8] p-1 rounded-lg hover:bg-[#24422c] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-1 pe-8">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F27D26] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5" /> {t.modals.volunteer.badge}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FDFCF8] flex items-center gap-2">
            {t.modals.volunteer.title}
          </h2>
          <p className="text-xs text-[#E6E2D3] mt-1 font-light">
            {t.modals.volunteer.subtitle}
          </p>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
          {!submittedApp ? (
            <motion.form
              key="volunteer-form"
              onSubmit={handleSubmit}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: EDITORIAL_EASE }}
              className="space-y-4"
            >

              <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020]">
                <p className="font-semibold text-[#1A3020]">{t.modals.volunteer.serveTitle}</p>
                <p className="text-[11px] text-[#5A5A40]">
                  {t.modals.volunteer.serveDesc}
                </p>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Samuel Mukasa"
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.modals.donation.emailPlaceholder}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.phone}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+256 700 000 000"
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.country}
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder={t.common.uganda}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.city}
                  </label>
                  <input
                    type="text"
                    required
                    value={locationCity}
                    onChange={(e) => setLocationCity(e.target.value)}
                    placeholder="Kampala, Wakiso, Gulu"
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.profession}
                  </label>
                  <input
                    type="text"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    placeholder={t.modals.volunteer.profession}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.volunteer.availability}
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as 'weekdays' | 'weekends' | 'flexible' | 'full_time' | 'remote')}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden font-medium"
                  >
                    <option value="flexible">{t.modals.volunteer.availabilityOptions.flexible}</option>
                    <option value="weekends">{t.modals.volunteer.availabilityOptions.weekends}</option>
                    <option value="weekdays">{t.modals.volunteer.availabilityOptions.weekdays}</option>
                    <option value="full_time">{t.modals.volunteer.availabilityOptions.full_time}</option>
                    <option value="remote">{t.modals.volunteer.availabilityOptions.remote}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.volunteer.interestLabel}
                </label>
                <select
                  value={areaOfInterest}
                  onChange={(e) => setAreaOfInterest(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden font-medium"
                >
                  <option value="Education & Tutoring">{t.footer.programLinks.education}</option>
                  <option value="Child Protection">{t.footer.programLinks.childProtection}</option>
                  <option value="Food Distribution">{t.footer.programLinks.foodSecurity}</option>
                  <option value="Clean Water Projects">{t.footer.programLinks.cleanWater}</option>
                  <option value="Community Health">{t.footer.programLinks.communityHealth}</option>
                  <option value="Refugee Outreach">{t.footer.programLinks.refugees}</option>
                  <option value="Communications & Logistics">{t.header.nav.newsStories}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1.5">
                  {t.modals.volunteer.skillsLabel}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {skillOptions.map((skill) => {
                    const isSelected = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => handleSkillToggle(skill)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1A3020] text-[#FDFCF8] border-[#1A3020] font-semibold'
                            : 'bg-[#F5F2EA] text-[#5A5A40] border-[#E6E2D3] hover:border-[#1A3020]'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.volunteer.motivationLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder={t.modals.volunteer.motivationPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden resize-none"
                />
              </div>

              <div className="p-3 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] flex items-start gap-2.5">
                <input
                  type="checkbox"
                  required
                  id="child-protection-consent-check"
                  checked={hasChildProtectionConsent}
                  onChange={(e) => {
                    setHasChildProtectionConsent(e.target.checked);
                    if (formError) setFormError(null);
                  }}
                  className="mt-0.5 w-4 h-4 text-[#F27D26] rounded-sm focus:ring-[#F27D26]"
                />
                <label htmlFor="child-protection-consent-check" className="text-xs text-[#1A3020]">
                  <strong>{t.modals.volunteer.pledgeStrong}</strong> {t.modals.volunteer.pledgeBody}
                </label>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={prefersReducedMotion || isSubmitting ? undefined : { scale: 1.01 }}
                whileTap={prefersReducedMotion || isSubmitting ? undefined : { scale: 0.99 }}
                className="w-full py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>{t.modals.volunteer.submitting}</span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Send className="w-4 h-4" />
                    {t.modals.volunteer.submitBtn}
                  </span>
                )}
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              key="volunteer-success"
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
                  {t.modals.volunteer.successTitle}
                </h3>
                <p className="text-xs text-[#5A5A40] max-w-md mx-auto mt-1 leading-relaxed">
                  {t.modals.volunteer.successNote} (<strong>{submittedApp.fullName}</strong> · {submittedApp.email})
                </p>
              </div>

              <div className="bg-[#F5F2EA] p-3 rounded-xl border border-[#E6E2D3] max-w-xs mx-auto text-xs text-[#5A5A40]">
                <p>{t.modals.volunteer.applicationId} <span className="font-mono font-bold text-[#1A3020]">{submittedApp.id}</span></p>
                <p className="text-[11px] text-[#1A3020] font-semibold mt-0.5">{t.modals.volunteer.statusPending}</p>
              </div>

              <motion.button
                onClick={handleResetAndClose}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                className="px-6 py-2.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {t.modals.volunteer.done}
              </motion.button>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </AnimatedModalShell>
  );
};

