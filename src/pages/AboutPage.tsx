import React from 'react';
import {
  Heart,
  Sparkles,
  Target,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { TeamMember, SiteSettings } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { motion } from 'motion/react';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem
} from '../components/common/MotionPrimitives';

interface AboutPageProps {
  onNavigate: (tab: string, meta?: any) => void;
  onOpenDonate: () => void;
  onOpenVolunteer: () => void;
  teamMembers: TeamMember[];
  siteSettings: SiteSettings;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onNavigate,
  onOpenDonate,
  onOpenVolunteer,
  teamMembers
}) => {
  const { t } = useI18n();
  const founders = teamMembers.filter((m) => m.category === 'founders');

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-semibold uppercase tracking-wider border border-[#F27D26]/30">
            <Heart className="w-3.5 h-3.5 fill-[#F27D26]" />
            {t.about.heroBadge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.about.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            {t.about.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* 1. Our Story & Core Principle */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <RevealSection className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#F27D26] text-xs font-bold uppercase tracking-wider border border-[#E6E2D3]">
              {t.about.genesisBadge}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A3020] tracking-tight">
              {t.about.genesisHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5A40] leading-relaxed">
              {t.about.genesisBody}
            </p>

            {/* Core Ethos Callout */}
            <div className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
              <h3 className="text-sm font-bold text-[#1A3020] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F27D26]" />
                {t.about.ethosTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[#1A3020] leading-relaxed font-semibold">
                {t.about.ethosQuote}
              </p>
              <p className="text-xs text-[#5A5A40] leading-relaxed">
                {t.about.ethosSub}
              </p>
            </div>
          </RevealSection>

          <RevealSection delay={0.1} className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#E6E2D3]">
              <img
                src="/assets/aistudio/header_1_03cb16b9.png"
                alt={t.home.whoWeAre.foundersImageAlt}
                className="w-full h-96 object-cover object-center"
              />
              <div className="absolute bottom-4 start-4 end-4 bg-[#FDFCF8]/95 backdrop-blur-md p-4 rounded-2xl border border-[#E6E2D3] text-xs">
                <p className="font-bold text-[#1A3020]">{t.about.imageCaptionTitle}</p>
                <p className="text-[#5A5A40]">{t.about.imageCaptionSub}</p>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 2. Mission & Vision */}
      <section className="bg-[#F5F2EA] py-16 border-y border-[#E6E2D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <StaggerItem hoverLift className="bg-[#FDFCF8] p-8 rounded-3xl border border-[#E6E2D3] shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F27D26]/15 text-[#F27D26] flex items-center justify-center font-bold">
                <Target className="w-6 h-6 text-[#F27D26]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A3020]">{t.about.missionTitle}</h3>
              <p className="text-sm text-[#5A5A40] leading-relaxed">{t.about.missionBody}</p>
            </StaggerItem>

            <StaggerItem hoverLift className="bg-[#FDFCF8] p-8 rounded-3xl border border-[#E6E2D3] shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#1A3020]/10 text-[#1A3020] flex items-center justify-center font-bold">
                <Eye className="w-6 h-6 text-[#1A3020]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A3020]">{t.about.visionTitle}</h3>
              <p className="text-sm text-[#5A5A40] leading-relaxed">{t.about.visionBody}</p>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 3. Our 9 Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#1A3020] text-xs font-bold uppercase tracking-wider border border-[#E6E2D3]">
            {t.about.valuesBadge}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A3020] tracking-tight">
            {t.about.valuesHeading}
          </h2>
          <p className="text-sm text-[#5A5A40]">{t.about.valuesSubtitle}</p>
        </RevealSection>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.about.coreValues.map((val, idx) => (
            <StaggerItem
              key={idx}
              hoverLift
              className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] shadow-2xs hover:border-[#F27D26] hover:shadow-md transition-all space-y-2"
            >
              <div className="flex items-center gap-2 text-[#1A3020]">
                <CheckCircle2 className="w-4 h-4 text-[#F27D26] shrink-0" />
                <h3 className="text-sm font-bold">{val.name}</h3>
              </div>
              <p className="text-xs text-[#5A5A40] leading-relaxed">{val.desc}</p>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* 4. Founders Section */}
      <section className="bg-[#F5F2EA] py-16 border-y border-[#E6E2D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDFCF8] text-[#F27D26] text-xs font-bold uppercase tracking-wider border border-[#E6E2D3]">
              {t.about.foundersBadge}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A3020] tracking-tight">
              {t.about.foundersHeading}
            </h2>
            <p className="text-sm text-[#5A5A40]">{t.about.foundersSubtitle}</p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {founders.map((f) => (
              <StaggerItem
                key={f.id}
                hoverLift
                className="bg-[#FDFCF8] rounded-3xl overflow-hidden border border-[#E6E2D3] shadow-sm hover:shadow-md transition-shadow p-6 sm:p-8 space-y-4 text-center sm:text-start flex flex-col sm:flex-row gap-6 items-center"
              >
                <img
                  src={f.photo}
                  alt={f.name}
                  className="w-24 h-24 rounded-2xl object-cover border-2 border-[#F27D26] shrink-0"
                />
                <div className="space-y-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#1A3020]">{f.name}</h3>
                    <span className="text-xs font-bold text-[#F27D26] uppercase tracking-wider bg-[#F5F2EA] border border-[#E6E2D3] px-2 py-0.5 rounded-md">
                      {f.role}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A5A40] leading-relaxed">{f.bio}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <RevealSection className="mt-12 max-w-2xl mx-auto bg-[#FDFCF8] p-6 rounded-2xl border border-[#E6E2D3] text-center space-y-2">
            <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
              {t.about.boardTitle}
            </h3>
            <p className="text-xs text-[#5A5A40] leading-relaxed">{t.about.boardBody}</p>
          </RevealSection>
        </div>
      </section>

      {/* 5. Call to Action */}
      <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A3020]">
          {t.about.ctaHeading}
        </h2>
        <p className="text-sm text-[#5A5A40] max-w-xl mx-auto">{t.about.ctaSubtitle}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <motion.button
            type="button"
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenDonate}
            className="px-6 py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
          >
            {t.about.ctaDonate}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onOpenVolunteer}
            className="px-6 py-3 bg-[#1A3020] hover:bg-[#24422c] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            {t.about.ctaVolunteer}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('transparency')}
            className="px-5 py-3 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] font-semibold text-xs rounded-xl border border-[#E6E2D3] transition-colors cursor-pointer"
          >
            {t.about.ctaTransparency}
          </motion.button>
        </div>
      </RevealSection>
    </div>
  );
};
