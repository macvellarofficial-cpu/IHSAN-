import React, { useEffect, useState } from 'react';
import {
  X,
  Heart,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  Globe2,
  CheckCircle2,
  ArrowRight,
  Receipt,
  Lock,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import confetti from 'canvas-confetti';
import { CurrencyCode, DonationRecord } from '../../types';
import { CURRENCIES } from '../../data/initialData';
import { recordDonation, convertFromCurrency } from '../../lib/storage';
import { useI18n } from '../../i18n/I18nContext';
import { AnimatedModalShell, EDITORIAL_EASE } from './MotionPrimitives';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFundCategory?: string;
  initialAmountUSD?: number;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onShowReceipt: (receipt: DonationRecord) => void;
}

export const DonationModal: React.FC<DonationModalProps> = ({
  isOpen,
  onClose,
  initialFundCategory = 'General Fund',
  initialAmountUSD = 50,
  currency,
  onCurrencyChange,
  onShowReceipt,
}) => {
  const { t, locale } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [frequency, setFrequency] = useState<'one_time' | 'monthly'>('one_time');
  const [fundCategory, setFundCategory] = useState(initialFundCategory);

  const currConfig = CURRENCIES[currency] || CURRENCIES.USD;
  const [selectedPresetUSD, setSelectedPresetUSD] = useState<number>(initialAmountUSD);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [useCustom, setUseCustom] = useState(false);

  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorNotes, setDonorNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'mtn_momo' | 'airtel_money' | 'card' | 'bank_transfer' | 'paypal' | 'flutterwave' | 'pesapal'>('mtn_momo');
  const [momoNumber, setMomoNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedDonation, setCompletedDonation] = useState<DonationRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFundCategory(initialFundCategory);
      setSelectedPresetUSD(initialAmountUSD);
      setFormError(null);
      setStep(1);
      setCompletedDonation(null);
    }
  }, [isOpen, initialFundCategory, initialAmountUSD]);

  const presetAmountsUSD = [25, 50, 100, 250, 500];

  const calculateTotalUSD = (): number => {
    if (useCustom && customAmount) {
      const parsed = parseFloat(customAmount);
      return isNaN(parsed) ? 25 : convertFromCurrency(parsed, currency);
    }
    return selectedPresetUSD;
  };

  const currentTotalUSD = calculateTotalUSD();
  const currentTotalInSelectedCurrency = currentTotalUSD * currConfig.rateFromUSD;

  const handleNextToDonorInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setStep(2);
  };

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAnonymous && !donorName.trim()) {
      setFormError(t.modals.donation.errNameRequired);
      return;
    }
    if (!donorEmail || !donorEmail.includes('@')) {
      setFormError(t.modals.donation.errEmailRequired);
      return;
    }
    setFormError(null);
    setStep(3);
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const newRec = recordDonation({
        donorName: isAnonymous ? 'Anonymous Supporter' : (donorName || 'Generous Donor'),
        donorEmail: donorEmail || 'supporter@albernathchildrensfoundation.org',
        donorPhone: donorPhone || undefined,
        amountUSD: Math.round(currentTotalUSD * 100) / 100,
        currency: currency,
        originalAmount: Math.round(currentTotalInSelectedCurrency * 100) / 100,
        frequency: frequency,
        fundCategory: fundCategory,
        paymentMethod: paymentMethod,
        status: 'completed',
        isAnonymous: isAnonymous,
        notes: donorNotes || undefined,
      });

      setIsProcessing(false);
      setCompletedDonation(newRec);

      if (!prefersReducedMotion) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch {
          // Confetti fallback
        }
      }
    }, 1200);
  };

  const viewKey = completedDonation ? 'success' : `step-${step}`;

  return (
    <AnimatedModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={t.modals.donation.title}
      maxWidthClass="max-w-xl"
      overlayClassName="!bg-[#1A3020]/70 backdrop-blur-xs p-4 sm:p-6"
    >
      <div className="bg-[#FDFCF8] w-full rounded-3xl shadow-2xl border border-[#E6E2D3] overflow-hidden relative">

        {/* Header */}
        <div className="bg-[#1A3020] text-[#FDFCF8] p-5 sm:p-6 relative bg-islamic-pattern border-b-2 border-[#F27D26]">
          <button
            id="donation-modal-close-btn"
            onClick={onClose}
            className="absolute top-4 end-4 text-[#E6E2D3] hover:text-[#FDFCF8] p-1 rounded-lg hover:bg-[#24422c] transition-colors cursor-pointer"
            aria-label={t.modals.donation.closeAria}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2 pe-8">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F27D26] text-white text-[11px] font-bold uppercase tracking-wider">
              {frequency === 'monthly' ? t.modals.donation.monthlyBadge : t.modals.donation.oneTimeBadge}
            </span>
            <span className="text-xs text-[#E6E2D3] flex items-center gap-1 font-light">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F27D26]" />
              {t.modals.donation.secureTag}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FDFCF8] flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#F27D26] fill-[#F27D26] shrink-0" />
            <span>{t.modals.donation.title}</span>
          </h2>
          <p className="text-xs text-[#E6E2D3] mt-1 font-light">
            {t.modals.donation.subtitle}
          </p>

          {/* Progress Steps */}
          {!completedDonation && (
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#E6E2D3]/20 text-xs">
              <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-[#F27D26] font-bold' : 'text-[#E6E2D3]/60'}`}>
                <span className="w-5 h-5 rounded-full bg-[#24422c] border border-[#F27D26]/40 flex items-center justify-center text-[11px]">1</span>
                <span>{t.modals.donation.step1}</span>
              </div>
              <div className="w-8 h-px bg-[#E6E2D3]/30"></div>
              <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-[#F27D26] font-bold' : 'text-[#E6E2D3]/60'}`}>
                <span className="w-5 h-5 rounded-full bg-[#24422c] border border-[#F27D26]/40 flex items-center justify-center text-[11px]">2</span>
                <span>{t.modals.donation.step2}</span>
              </div>
              <div className="w-8 h-px bg-[#E6E2D3]/30"></div>
              <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-[#F27D26] font-bold' : 'text-[#E6E2D3]/60'}`}>
                <span className="w-5 h-5 rounded-full bg-[#24422c] border border-[#F27D26]/40 flex items-center justify-center text-[11px]">3</span>
                <span>{t.modals.donation.step3}</span>
              </div>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
          {/* STEP 1 */}
          {step === 1 && !completedDonation && (
            <motion.form
              key={viewKey}
              onSubmit={handleNextToDonorInfo}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
              className="space-y-5"
            >

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1.5">
                  {t.modals.donation.frequencyLabel}
                </label>
                <div className="grid grid-cols-2 gap-2 bg-[#F5F2EA] p-1 rounded-xl border border-[#E6E2D3]">
                  <button
                    type="button"
                    onClick={() => setFrequency('one_time')}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      frequency === 'one_time'
                        ? 'bg-[#1A3020] text-[#FDFCF8] shadow-xs'
                        : 'text-[#5A5A40] hover:text-[#1A3020]'
                    }`}
                  >
                    {t.modals.donation.oneTimeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrequency('monthly')}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      frequency === 'monthly'
                        ? 'bg-[#F27D26] text-white shadow-xs'
                        : 'text-[#5A5A40] hover:text-[#1A3020]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.modals.donation.monthlyBtn}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1.5">
                  {t.modals.donation.designateLabel}
                </label>
                <select
                  value={fundCategory}
                  onChange={(e) => setFundCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden font-medium text-[#1A3020]"
                >
                  <option value="General Fund">{t.programsPage.categories.all === 'All' ? 'General Fund' : t.footer.donateCta}</option>
                  <option value="Karamoja Emergency Drought Food Relief">{t.footer.programLinks.emergencyRelief}</option>
                  <option value="Food Security">{t.footer.programLinks.foodSecurity}</option>
                  <option value="Education">{t.footer.programLinks.education}</option>
                  <option value="Clean Water">{t.footer.programLinks.cleanWater}</option>
                  <option value="Child Protection">{t.footer.programLinks.childProtection}</option>
                  <option value="Refugee & Displaced Children">{t.footer.programLinks.refugees}</option>
                  <option value="Community Health">{t.footer.programLinks.communityHealth}</option>
                  <option value="Orphan Support">{t.programsPage.categories.orphan}</option>
                  <option value="Winter & Emergency Essentials">{t.footer.programLinks.winterEssentials}</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#1A3020]">
                    {t.modals.donation.selectAmountLabel} ({currency})
                  </label>
                  <div className="flex items-center gap-1 text-[11px] text-[#5A5A40]">
                    <span>{t.modals.donation.currencyLabel}</span>
                    <select
                      value={currency}
                      onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                      className="text-xs font-bold text-[#1A3020] bg-[#F5F2EA] px-1.5 py-0.5 rounded-sm border border-[#E6E2D3]"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="UGX">UGX (USh)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
                  {presetAmountsUSD.map((presetUSD) => {
                    const presetInCurr = presetUSD * currConfig.rateFromUSD;
                    const isSelected = !useCustom && selectedPresetUSD === presetUSD;
                    return (
                      <button
                        key={presetUSD}
                        type="button"
                        onClick={() => {
                          setSelectedPresetUSD(presetUSD);
                          setUseCustom(false);
                        }}
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all border text-center cursor-pointer ${
                          isSelected
                            ? 'bg-[#1A3020] text-[#FDFCF8] border-[#1A3020] shadow-xs'
                            : 'bg-[#F5F2EA] text-[#5A5A40] border-[#E6E2D3] hover:border-[#1A3020] hover:text-[#1A3020]'
                        }`}
                      >
                        {currency === 'UGX'
                          ? `${Math.round(presetInCurr / 1000)}k`
                          : `${currConfig.symbol}${Math.round(presetInCurr)}`}
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none text-[#5A5A40] text-xs font-bold">
                    {currConfig.symbol}
                  </div>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder={t.modals.donation.customAmountPlaceholder}
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setUseCustom(true);
                    }}
                    onFocus={() => setUseCustom(true)}
                    className={`w-full ps-8 pe-12 py-2.5 text-xs bg-[#F5F2EA] border rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden font-semibold text-[#1A3020] ${
                      useCustom ? 'border-[#F27D26] bg-[#FDFCF8]' : 'border-[#E6E2D3]'
                    }`}
                  />
                  <div className="absolute inset-y-0 end-0 pe-3 flex items-center pointer-events-none text-[11px] text-[#5A5A40] font-bold">
                    {currency}
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1A3020] text-[#FDFCF8] flex items-center justify-center shrink-0 font-bold">
                  UG
                </div>
                <div>
                  <p className="font-semibold text-[#1A3020]">
                    {t.modals.donation.yourGiftOf} {currConfig.symbol}{Math.round(currentTotalInSelectedCurrency).toLocaleString(locale)} {currency}
                  </p>
                  <p className="text-[11px] text-[#5A5A40]">
                    {t.modals.donation.impactNote}
                  </p>
                </div>
              </div>

              <motion.button
                type="submit"
                id="donation-step1-continue-btn"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                className="w-full py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.modals.donation.continueDetails}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </motion.button>
            </motion.form>
          )}

          {/* STEP 2 */}
          {step === 2 && !completedDonation && (
            <motion.form
              key={viewKey}
              onSubmit={handleNextToPayment}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#E6E2D3]">
                <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                  {t.modals.donation.donorContactTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep(1);
                  }}
                  className="text-xs text-[#F27D26] hover:underline font-semibold cursor-pointer"
                >
                  {t.modals.donation.editAmount} ({currConfig.symbol}{Math.round(currentTotalInSelectedCurrency).toLocaleString(locale)})
                </button>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="p-3 bg-[#F5F2EA] rounded-xl border border-[#E6E2D3] flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#1A3020]">{t.modals.donation.anonymousTitle}</p>
                  <p className="text-[11px] text-[#5A5A40]">{t.modals.donation.anonymousSub}</p>
                </div>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => {
                    setIsAnonymous(e.target.checked);
                    setFormError(null);
                  }}
                  className="w-4 h-4 text-[#F27D26] rounded-sm focus:ring-[#F27D26]"
                />
              </div>

              {!isAnonymous && (
                <div>
                  <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                    {t.modals.donation.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => {
                      setDonorName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder={t.modals.donation.fullNamePlaceholder}
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.donation.emailReceiptLabel}
                </label>
                <input
                  type="email"
                  required
                  value={donorEmail}
                  onChange={(e) => {
                    setDonorEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={t.modals.donation.emailPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.donation.phoneOptionalLabel}
                </label>
                <input
                  type="tel"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="+256 700 000 000"
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A3020] mb-1">
                  {t.modals.donation.notesLabel}
                </label>
                <textarea
                  rows={2}
                  value={donorNotes}
                  onChange={(e) => setDonorNotes(e.target.value)}
                  placeholder={t.modals.donation.notesPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep(1);
                  }}
                  className="w-1/3 py-2.5 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] border border-[#E6E2D3] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {t.common.back}
                </button>
                <motion.button
                  type="submit"
                  id="donation-step2-continue-btn"
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.01 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  className="w-2/3 py-2.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{t.modals.donation.selectPaymentChannel}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </motion.button>
              </div>
            </motion.form>
          )}

          {/* STEP 3 */}
          {step === 3 && !completedDonation && (
            <motion.form
              key={viewKey}
              onSubmit={handleExecutePayment}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2, ease: EDITORIAL_EASE }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#E6E2D3]">
                <div>
                  <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                    {t.modals.donation.selectPaymentMethodTitle}
                  </h3>
                  <p className="text-[11px] text-[#5A5A40]">
                    {t.modals.donation.totalPrefix} <strong className="text-[#1A3020]">{currConfig.symbol}{Math.round(currentTotalInSelectedCurrency).toLocaleString(locale)} {currency}</strong> ({fundCategory})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-[#F27D26] hover:underline font-semibold cursor-pointer"
                >
                  {t.modals.donation.changeDetails}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mtn_momo')}
                  className={`p-3 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'mtn_momo'
                      ? 'border-[#F27D26] bg-[#F5F2EA] ring-2 ring-[#F27D26]'
                      : 'border-[#E6E2D3] bg-[#FDFCF8] hover:border-[#1A3020]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Smartphone className="w-4 h-4 text-[#F27D26]" />
                    <span className="text-[10px] font-bold bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] px-1.5 py-0.5 rounded-sm">{t.common.uganda}</span>
                  </div>
                  <span className="text-xs font-bold text-[#1A3020]">MTN MoMo</span>
                  <span className="text-[10px] text-[#5A5A40]">Mobile Money</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('airtel_money')}
                  className={`p-3 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'airtel_money'
                      ? 'border-red-500 bg-red-50/50 ring-2 ring-red-400'
                      : 'border-[#E6E2D3] bg-[#FDFCF8] hover:border-[#1A3020]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Smartphone className="w-4 h-4 text-red-600" />
                    <span className="text-[10px] font-bold bg-red-100 text-red-800 px-1.5 py-0.5 rounded-sm">{t.common.uganda}</span>
                  </div>
                  <span className="text-xs font-bold text-[#1A3020]">Airtel Money</span>
                  <span className="text-[10px] text-[#5A5A40]">Mobile Money</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-400'
                      : 'border-[#E6E2D3] bg-[#FDFCF8] hover:border-[#1A3020]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <CreditCard className="w-4 h-4 text-blue-600" />
                    <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-sm">Global</span>
                  </div>
                  <span className="text-xs font-bold text-[#1A3020]">Visa / Mastercard</span>
                  <span className="text-[10px] text-[#5A5A40]">Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-3 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'paypal'
                      ? 'border-sky-500 bg-sky-50/50 ring-2 ring-sky-400'
                      : 'border-[#E6E2D3] bg-[#FDFCF8] hover:border-[#1A3020]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Globe2 className="w-4 h-4 text-sky-600" />
                    <span className="text-[10px] font-bold bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded-sm">Global</span>
                  </div>
                  <span className="text-xs font-bold text-[#1A3020]">PayPal</span>
                  <span className="text-[10px] text-[#5A5A40]">PayPal</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('pesapal')}
                  className={`p-3 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'pesapal'
                      ? 'border-[#1A3020] bg-[#F5F2EA] ring-2 ring-[#1A3020]'
                      : 'border-[#E6E2D3] bg-[#FDFCF8] hover:border-[#1A3020]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Building2 className="w-4 h-4 text-[#1A3020]" />
                    <span className="text-[10px] font-bold bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] px-1.5 py-0.5 rounded-sm">East Africa</span>
                  </div>
                  <span className="text-xs font-bold text-[#1A3020]">Pesapal</span>
                  <span className="text-[10px] text-[#5A5A40]">Cards & Wallets</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-3 rounded-xl border text-start flex flex-col justify-between transition-all cursor-pointer ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#1A3020] bg-[#F5F2EA] ring-2 ring-[#1A3020]'
                      : 'border-[#E6E2D3] bg-[#FDFCF8] hover:border-[#1A3020]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Building2 className="w-4 h-4 text-[#5A5A40]" />
                    <span className="text-[10px] font-bold bg-[#F5F2EA] border border-[#E6E2D3] text-[#5A5A40] px-1.5 py-0.5 rounded-sm">EFT/Wire</span>
                  </div>
                  <span className="text-xs font-bold text-[#1A3020]">Bank Transfer</span>
                  <span className="text-[10px] text-[#5A5A40]">SWIFT / IBAN</span>
                </button>
              </div>

              {(paymentMethod === 'mtn_momo' || paymentMethod === 'airtel_money') && (
                <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
                  <p className="text-xs font-semibold text-[#1A3020]">
                    {t.modals.donation.momoInstructionsTitle}
                  </p>
                  <p className="text-[11px] text-[#5A5A40]">
                    {t.modals.donation.momoInstructionsDesc}
                  </p>
                  <input
                    type="tel"
                    placeholder={t.modals.donation.momoPlaceholder}
                    value={momoNumber}
                    onChange={(e) => setMomoNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] rounded-xl text-[#1A3020] focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                  />
                  <p className="text-[10px] text-[#5A5A40] italic">
                    {t.modals.donation.merchantNamePrefix} <span className="font-semibold text-[#1A3020]">{t.common.brandFull}</span>
                  </p>
                </div>
              )}

              {paymentMethod === 'bank_transfer' && (
                <div className="p-3.5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-1.5 text-xs text-[#5A5A40]">
                  <p className="font-semibold text-[#1A3020]">{t.modals.donation.bankDetailsTitle}</p>
                  <p className="text-[11px]"><strong className="text-[#1A3020]">{t.modals.donation.bankAccountName}</strong> {t.common.brandFull}</p>
                  <p className="text-[11px]"><strong className="text-[#1A3020]">{t.modals.donation.bankName}</strong> Standard Chartered Bank / Stanbic Uganda (Kampala)</p>
                  <p className="text-[11px]"><strong className="text-[#1A3020]">{t.modals.donation.bankAccountNo}</strong> info@albernathchildrensfoundation.org</p>
                  <p className="text-[10px] text-[#F27D26] font-medium">{t.modals.donation.bankNote}</p>
                </div>
              )}

              <div className="p-3 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#F27D26] shrink-0" />
                <span className="text-[#5A5A40]">
                  {t.modals.donation.ledgerNotice}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-1/3 py-2.5 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] border border-[#E6E2D3] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {t.common.back}
                </button>
                <motion.button
                  type="submit"
                  disabled={isProcessing}
                  id="donation-complete-btn"
                  whileHover={prefersReducedMotion || isProcessing ? undefined : { scale: 1.01 }}
                  whileTap={prefersReducedMotion || isProcessing ? undefined : { scale: 0.99 }}
                  className="w-2/3 py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      {t.modals.donation.processing}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Heart className="w-4 h-4 fill-white" />
                      {t.modals.donation.confirmCompletePrefix} {currConfig.symbol}{Math.round(currentTotalInSelectedCurrency).toLocaleString(locale)} {currency}
                    </span>
                  )}
                </motion.button>
              </div>
            </motion.form>
          )}

          {/* SUCCESS SCREEN */}
          {completedDonation && (
            <motion.div
              key={viewKey}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.26, ease: EDITORIAL_EASE }}
              className="text-center py-4 space-y-4"
            >
              <div className="w-16 h-16 rounded-full bg-[#F5F2EA] text-[#F27D26] border border-[#E6E2D3] flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10 text-[#F27D26]" />
              </div>

              <div>
                <span className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider bg-[#F5F2EA] border border-[#E6E2D3] px-3 py-0.5 rounded-full">
                  {t.modals.donation.blessingBadge}
                </span>
                <h3 className="text-xl font-bold text-[#1A3020] mt-2">
                  {t.modals.donation.thankYouTitle}
                </h3>
                <p className="text-xs text-[#5A5A40] max-w-md mx-auto mt-1">
                  {t.modals.donation.yourGiftOf} <strong>{currConfig.symbol}{Math.round(completedDonation.originalAmount).toLocaleString(locale)} {completedDonation.currency}</strong> ({completedDonation.fundCategory})
                </p>
              </div>

              <div className="bg-[#F5F2EA] p-4 rounded-2xl border border-[#E6E2D3] text-start text-xs space-y-1.5 max-w-md mx-auto font-mono">
                <div className="flex justify-between">
                  <span className="text-[#5A5A40]">{t.modals.donation.receiptNo}</span>
                  <span className="font-bold text-[#1A3020]">{completedDonation.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5A40]">{t.modals.donation.refLabel}</span>
                  <span className="text-[#1A3020]">{completedDonation.transactionReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5A40]">{t.modals.donation.donorLabel}</span>
                  <span className="font-semibold text-[#1A3020]">{completedDonation.donorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5A40]">{t.modals.donation.statusLabel}</span>
                  <span className="text-[#1A3020] font-bold">{t.modals.donation.statusVerified}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                <button
                  id="donation-view-receipt-btn"
                  onClick={() => {
                    onClose();
                    onShowReceipt(completedDonation);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Receipt className="w-4 h-4 text-[#F27D26]" />
                  <span>{t.modals.donation.downloadReceiptBtn}</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-4 py-2.5 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] border border-[#E6E2D3] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </AnimatedModalShell>
  );
};

