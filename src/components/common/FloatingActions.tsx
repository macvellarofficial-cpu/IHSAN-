import React from 'react';
import { Heart, MessageCircle, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';
import { SiteSettings } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface FloatingActionsProps {
  onOpenDonate: () => void;
  onOpenVolunteer: () => void;
  onOpenSafeguarding: () => void;
  siteSettings: SiteSettings;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  onOpenDonate,
  onOpenVolunteer,
  siteSettings
}) => {
  const { t } = useI18n();
  const rawNum = (siteSettings.whatsappNumber || '+256771034023').replace(/[^0-9]/g, '');
  const defaultMsg = encodeURIComponent(
    "Hello Albernath Children's Foundation. I would like to inquire about your humanitarian programs and support options."
  );
  const whatsappHref = `https://wa.me/${rawNum}?text=${defaultMsg}`;

  return (
    <motion.aside
      aria-label={t.floating.quickActionsAria}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.35, ease: EDITORIAL_EASE }}
      className="fixed bottom-6 end-6 z-40 flex flex-col items-end gap-3 print:hidden"
    >
      {/* Volunteer Quick Trigger */}
      <motion.button
        id="floating-volunteer-btn"
        type="button"
        onClick={onOpenVolunteer}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.14 }}
        className="group flex items-center gap-2 bg-[#1A3020] hover:bg-[#2C4D35] text-[#E6E2D3] hover:text-white px-3.5 py-2 rounded-full shadow-lg border border-[#E6E2D3]/40 transition-colors cursor-pointer"
        title={t.floating.volunteerTitle}
      >
        <HeartHandshake className="w-4 h-4 text-[#F27D26]" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 text-xs font-semibold text-white">
          {t.floating.volunteerLabel}
        </span>
      </motion.button>

      {/* WhatsApp Direct Chat */}
      <motion.a
        id="floating-whatsapp-btn"
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.14 }}
        className="group flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white px-3.5 py-2.5 rounded-full shadow-xl transition-colors"
        title={t.floating.whatsappTitle}
      >
        <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 text-xs font-bold">
          {t.floating.whatsappLabel}
        </span>
      </motion.a>

      {/* Primary Floating Donate CTA */}
      <motion.button
        id="floating-donate-btn"
        type="button"
        onClick={onOpenDonate}
        whileHover={{ scale: 1.04, y: -1 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.14 }}
        className="flex items-center gap-2 bg-[#F27D26] hover:bg-[#d86c1e] text-white px-5 py-3 rounded-full shadow-2xl transition-colors ring-4 ring-[#F27D26]/30 cursor-pointer"
        title={t.floating.donateTitle}
      >
        <Heart className="w-5 h-5 fill-white" />
        <span className="text-xs font-extrabold tracking-wider uppercase">
          {t.common.donate}
        </span>
      </motion.button>
    </motion.aside>
  );
};
