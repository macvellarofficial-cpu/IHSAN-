import React from 'react';
import { motion } from 'motion/react';
import {
  Heart,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Users,
  HeartHandshake,
  Sparkles,
  FileText,
  AlertTriangle,
  ChevronRight,
  Smile,
  Globe2
} from 'lucide-react';
import { Project, Program, Story, BlogPost, ImpactMetric, SiteSettings, CurrencyCode } from '../types';
import { formatCurrency } from '../lib/storage';
import { AnimatedProgressBar } from '../components/common/AnimatedProgressBar';
import {
  AnimatedCounter,
  EDITORIAL_EASE,
  RevealSection,
  StaggerGrid,
  StaggerItem
} from '../components/common/MotionPrimitives';
import { useI18n } from '../i18n/I18nContext';

interface HomePageProps {
  onNavigate: (tab: string, meta?: any) => void;
  onOpenDonate: (fundCategory?: string) => void;
  onOpenVolunteer: () => void;
  onOpenProjectDetail: (project: Project) => void;
  onOpenStoryDetail: (story: Story) => void;
  onOpenPostDetail: (post: BlogPost) => void;
  projects: Project[];
  programs: Program[];
  stories: Story[];
  posts: BlogPost[];
  impactMetrics: ImpactMetric[];
  siteSettings: SiteSettings;
  currency: CurrencyCode;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenDonate,
  onOpenVolunteer,
  onOpenProjectDetail,
  onOpenStoryDetail,
  onOpenPostDetail,
  projects,
  programs,
  stories,
  posts,
  impactMetrics,
  siteSettings,
  currency
}) => {
  const { t } = useI18n();
  const featuredAppeal = projects.find((p) => p.urgentAppeal) || projects[0];
  const activeProjectsList = projects.slice(0, 3);
  const featuredStories = stories.filter((s) => s.isPublished !== false).slice(0, 2);
  const recentPosts = posts.filter((p) => p.isPublished !== false).slice(0, 3);

  return (
    <div className="space-y-0">
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#1A3020] text-white overflow-hidden bg-islamic-pattern pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-32">
        <div className="absolute top-0 end-1/4 w-96 h-96 bg-[#F27D26]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 start-10 w-80 h-80 bg-[#2C4D35]/30 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              className="lg:col-span-7 space-y-6 text-center lg:text-start"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.08
                  }
                }
              }}
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EDITORIAL_EASE } }
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2C4D35] border border-[#E6E2D3]/20 text-[#F27D26] text-xs font-bold uppercase tracking-wider shadow-xs"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t.home.hero.locationBadge}</span>
              </motion.div>

              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EDITORIAL_EASE } }
                }}
                className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight"
              >
                {t.home.hero.headlineLine1} <br className="hidden sm:inline" />
                <span className="text-[#F27D26] underline decoration-[#F27D26]/40 decoration-4">
                  {t.home.hero.headlineHighlight}
                </span>
              </motion.h1>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EDITORIAL_EASE } }
                }}
                className="text-base sm:text-lg text-[#E6E2D3]/90 max-w-2xl leading-relaxed mx-auto lg:mx-0"
              >
                {t.home.hero.subtitle}
              </motion.p>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EDITORIAL_EASE } }
                }}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2"
              >
                <motion.button
                  id="hero-donate-now-btn"
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => onOpenDonate()}
                  className="w-full sm:w-auto px-8 py-4 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-extrabold text-sm uppercase tracking-wider rounded-full shadow-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Heart className="w-5 h-5 fill-white" />
                  <span>{t.common.donateNow}</span>
                </motion.button>

                <motion.button
                  id="hero-our-work-btn"
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => onNavigate('programs')}
                  className="w-full sm:w-auto px-7 py-4 bg-[#2C4D35] hover:bg-[#386043] text-white font-bold text-sm uppercase tracking-wider rounded-full border border-[#E6E2D3]/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t.home.hero.ctaOurWork}</span>
                  <ArrowRight className="w-4 h-4 text-[#F27D26] rtl:rotate-180" />
                </motion.button>

                <motion.button
                  id="hero-volunteer-btn"
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={onOpenVolunteer}
                  className="w-full sm:w-auto px-6 py-4 bg-transparent hover:bg-white/10 text-[#E6E2D3] font-semibold text-xs uppercase tracking-wider rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4 text-[#F27D26]" />
                  <span>{t.home.hero.ctaVolunteer}</span>
                </motion.button>
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { duration: 0.5, ease: EDITORIAL_EASE } }
                }}
                className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-[#E6E2D3]/80"
              >
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#F27D26]" />
                  <span>{t.home.hero.proofFounded}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#F27D26]" />
                  <span>{t.home.hero.proofCharter}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#F27D26]" />
                  <span>{t.home.hero.proofDirect}</span>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              className="lg:col-span-5 relative"
              initial={{ opacity: 0, scale: 0.98, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.14, ease: EDITORIAL_EASE }}
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#2C4D35] bg-[#142619]">
                <img
                  src="/assets/aistudio/header_1_03cb16b9.png"
                  alt={t.home.hero.heroImageAlt}
                  className="w-full h-80 sm:h-96 object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#142619] via-transparent to-transparent"></div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.3, ease: EDITORIAL_EASE }}
                  className="absolute bottom-4 start-4 end-4 bg-[#FDFCF8]/95 backdrop-blur-md p-4 rounded-2xl text-[#1A3020] border border-[#E6E2D3] shadow-lg"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider bg-[#F27D26]/10 px-2 py-0.5 rounded-md">
                      {t.home.hero.featuredBadge}
                    </span>
                    <span className="text-[11px] text-[#5A5A40] font-medium">
                      {t.home.hero.featuredLocation}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#1A3020] leading-tight">
                    {t.home.hero.featuredTitle}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] pt-2 border-t border-[#E6E2D3]">
                    <span className="text-[#1A3020] font-bold">{t.home.hero.volunteerDriven}</span>
                    <button
                      type="button"
                      onClick={() => onOpenDonate('Food Security')}
                      className="text-[#F27D26] font-bold hover:underline cursor-pointer"
                    >
                      {t.home.hero.supportRelief}
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. TRUST / CREDIBILITY BAR */}
      <section className="bg-[#F5F2EA] border-y border-[#E6E2D3] py-6 sm:py-8 shadow-xs">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6">
          <StaggerGrid className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
            <StaggerItem className="text-center p-2">
              <span className="text-xs uppercase font-bold text-[#5A5A40] tracking-wider">
                {t.home.trustBar.establishedLabel}
              </span>
              <p className="text-base sm:text-lg font-bold text-[#1A3020]">
                {t.home.trustBar.establishedValue}
              </p>
              <p className="text-[11px] text-[#5A5A40]">{t.home.trustBar.establishedSub}</p>
            </StaggerItem>

            <StaggerItem className="text-center p-2 border-s border-[#E6E2D3]">
              <span className="text-xs uppercase font-bold text-[#5A5A40] tracking-wider">
                {t.home.trustBar.entityLabel}
              </span>
              <p className="text-base sm:text-lg font-bold text-[#1A3020]">
                {t.home.trustBar.entityValue}
              </p>
              <p className="text-[11px] text-[#5A5A40]">{t.home.trustBar.entitySub}</p>
            </StaggerItem>

            <StaggerItem className="text-center p-2 border-s border-[#E6E2D3]">
              <span className="text-xs uppercase font-bold text-[#5A5A40] tracking-wider">
                {t.home.trustBar.mandateLabel}
              </span>
              <p className="text-base sm:text-lg font-bold text-[#1A3020]">
                {t.home.trustBar.mandateValue}
              </p>
              <p className="text-[11px] text-[#5A5A40]">{t.home.trustBar.mandateSub}</p>
            </StaggerItem>

            <StaggerItem className="text-center p-2 border-s border-[#E6E2D3]">
              <span className="text-xs uppercase font-bold text-[#5A5A40] tracking-wider">
                {t.home.trustBar.modelLabel}
              </span>
              <p className="text-base sm:text-lg font-bold text-[#1A3020]">
                {t.home.trustBar.modelValue}
              </p>
              <p className="text-[11px] text-[#5A5A40]">{t.home.trustBar.modelSub}</p>
            </StaggerItem>
          </StaggerGrid>

          <div className="mt-4 pt-4 border-t border-[#E6E2D3] text-center">
            <span className="inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1 bg-[#FDFCF8] rounded-full border border-[#E6E2D3] text-[11px] text-[#1A3020]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F27D26]" />
              <span>
                {t.common.ngoRegNumberLabel}{' '}
                <strong className="font-mono text-[#1A3020]">{siteSettings.ngoRegistrationNumber}</strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('transparency')}
                className="text-[#F27D26] underline font-bold hover:text-[#d86c1e] ms-1 cursor-pointer"
              >
                {t.home.trustBar.viewDossier}
              </button>
            </span>
          </div>
        </RevealSection>
      </section>

      {/* 3. WHO WE ARE */}
      <section className="py-16 sm:py-24 bg-[#FDFCF8] bg-pattern-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <RevealSection className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#E6E2D3]">
                <img
                  src="/assets/aistudio/who_we_are_84661448.png"
                  alt={t.home.whoWeAre.foundersImageAlt}
                  className="w-full h-96 object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-6 -end-6 hidden sm:block bg-[#1A3020] text-white p-5 rounded-2xl shadow-xl max-w-xs border border-[#2C4D35]">
                <p className="text-xs font-bold text-[#F27D26] uppercase tracking-wider mb-1">
                  {t.home.whoWeAre.coFoundersBadge}
                </p>
                <p className="text-sm font-semibold leading-tight text-[#E6E2D3]">
                  {t.home.whoWeAre.coFoundersText}
                </p>
              </div>
            </RevealSection>

            <RevealSection delay={0.1} className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#1A3020] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#F27D26]" />
                {t.home.whoWeAre.sectionBadge}
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
                {t.home.whoWeAre.heading}
              </h2>

              <p className="text-base text-[#5A5A40] leading-relaxed">
                {t.home.whoWeAre.introBeforeStrong}{' '}
                <strong className="text-[#1A3020]">{t.home.whoWeAre.introFounders}</strong>{' '}
                {t.home.whoWeAre.introAfterStrong}
              </p>

              <div className="p-5 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] space-y-2">
                <h4 className="text-sm font-bold text-[#1A3020] flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#F27D26] fill-[#F27D26]" />
                  {t.home.whoWeAre.spiritTitle}
                </h4>
                <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                  {t.home.whoWeAre.spiritDesc}
                </p>
              </div>

              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <StaggerItem hoverLift className="p-4 bg-white rounded-2xl border border-[#E6E2D3] shadow-xs">
                  <h4 className="text-xs font-bold text-[#F27D26] uppercase tracking-wider mb-1">
                    {t.home.whoWeAre.missionTitle}
                  </h4>
                  <p className="text-xs text-[#5A5A40] leading-normal">
                    {t.home.whoWeAre.missionDesc}
                  </p>
                </StaggerItem>
                <StaggerItem hoverLift className="p-4 bg-white rounded-2xl border border-[#E6E2D3] shadow-xs">
                  <h4 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider mb-1">
                    {t.home.whoWeAre.visionTitle}
                  </h4>
                  <p className="text-xs text-[#5A5A40] leading-normal">
                    {t.home.whoWeAre.visionDesc}
                  </p>
                </StaggerItem>
                <StaggerItem hoverLift className="p-4 bg-white rounded-2xl border border-[#E6E2D3] shadow-xs">
                  <h4 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider mb-1">
                    {t.home.whoWeAre.valuesTitle}
                  </h4>
                  <p className="text-xs text-[#5A5A40] leading-normal">
                    {t.home.whoWeAre.valuesDesc}
                  </p>
                </StaggerItem>
              </StaggerGrid>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors cursor-pointer"
                >
                  <span>{t.home.whoWeAre.learnMoreFounders}</span>
                  <ChevronRight className="w-4 h-4 text-[#F27D26] rtl:rotate-180" />
                </button>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* 4. OUR PROGRAMS */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#E6E2D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#F27D26] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
              {t.home.programs.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
              {t.home.programs.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5A40] leading-relaxed">
              {t.home.programs.subtitle}
            </p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {programs.map((prog) => (
              <StaggerItem
                key={prog.id}
                hoverLift
                className="group bg-[#FDFCF8] hover:bg-white rounded-2xl overflow-hidden border border-[#E6E2D3] hover:border-[#F27D26] hover:shadow-xl transition-shadow transition-colors duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={prog.image}
                      alt={prog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A3020]/80 via-transparent to-transparent"></div>
                    <span className="absolute bottom-2.5 start-3 text-[11px] font-bold text-[#F27D26] uppercase tracking-wider">
                      {t.programsPage.categories[prog.category] || prog.category.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <h3 className="text-base font-bold text-[#1A3020] group-hover:text-[#F27D26] transition-colors leading-snug">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-[#5A5A40] line-clamp-3 leading-relaxed">
                      {prog.description}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center justify-between border-t border-[#E6E2D3] mt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('programs', { category: prog.category })}
                    className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>{t.common.learnMore}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#F27D26] rtl:rotate-180" />
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onOpenDonate(prog.title)}
                    className="px-3.5 py-1.5 bg-[#F27D26] hover:bg-[#d86c1e] text-white text-xs font-bold rounded-full transition-colors cursor-pointer"
                  >
                    {t.common.donate}
                  </motion.button>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <RevealSection className="mt-12 text-center">
            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('programs')}
              className="px-6 py-3 bg-[#1A3020] hover:bg-[#2C4D35] text-white text-xs sm:text-sm font-bold uppercase tracking-wider rounded-full shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{t.home.programs.exploreAll}</span>
              <ArrowRight className="w-4 h-4 text-[#F27D26] rtl:rotate-180" />
            </motion.button>
          </RevealSection>
        </div>
      </section>

      {/* 5. FEATURED EMERGENCY APPEAL */}
      {featuredAppeal && (
        <section className="py-16 bg-[#1A3020] text-white bg-islamic-pattern border-y border-[#2C4D35] relative overflow-hidden">
          <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="bg-[#2C4D35] rounded-3xl p-6 sm:p-10 border border-[#E6E2D3]/20 shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F27D26] text-white text-xs font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {t.home.featuredAppeal.urgentBadge}
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                    {featuredAppeal.title}
                  </h2>

                  <div className="flex items-center gap-2 text-xs text-[#F27D26] font-semibold">
                    <MapPin className="w-4 h-4" />
                    <span>{featuredAppeal.location}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#E6E2D3]/90 leading-relaxed">
                    {featuredAppeal.situation}
                  </p>

                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#E6E2D3]">
                        {t.home.featuredAppeal.raisedLabel}{' '}
                        <strong className="text-white text-sm tabular-nums">
                          {formatCurrency(featuredAppeal.amountRaised, currency)}
                        </strong>
                      </span>
                      <span className="text-[#E6E2D3]">
                        {t.home.featuredAppeal.goalLabel}{' '}
                        <strong className="text-white text-sm tabular-nums">
                          {formatCurrency(featuredAppeal.amountRequired, currency)}
                        </strong>
                      </span>
                    </div>

                    <AnimatedProgressBar
                      percentage={(featuredAppeal.amountRaised / (featuredAppeal.amountRequired || 1)) * 100}
                      heightClass="h-3.5"
                      trackBgClass="bg-[#142619] border border-[#E6E2D3]/20"
                      barColorClass="bg-[#F27D26]"
                      duration={1.4}
                      delay={0.2}
                    />
                    <div className="flex items-center justify-between text-[11px] text-[#E6E2D3]/80 pt-0.5">
                      <span>
                        <AnimatedCounter
                          value={`${Math.min(
                            100,
                            Math.round((featuredAppeal.amountRaised / (featuredAppeal.amountRequired || 1)) * 100)
                          )}%`}
                        />{' '}
                        {t.home.featuredAppeal.fundedSuffix}
                      </span>
                      <span className="text-[#F27D26] font-semibold">
                        {t.home.featuredAppeal.directAllocation}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1.5 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onOpenDonate(featuredAppeal.title)}
                      className="px-6 py-3 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-white" />
                      <span>{t.home.featuredAppeal.donateAppealBtn}</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onOpenProjectDetail(featuredAppeal)}
                      className="px-5 py-3 bg-[#1A3020] hover:bg-[#25422e] text-[#E6E2D3] text-xs font-semibold uppercase tracking-wider rounded-full border border-[#E6E2D3]/30 transition-colors cursor-pointer"
                    >
                      {t.home.featuredAppeal.viewDetailsBtn}
                    </motion.button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden shadow-xl border-2 border-[#E6E2D3]/30">
                    <img
                      src={featuredAppeal.heroImage}
                      alt={featuredAppeal.title}
                      className="w-full h-64 sm:h-80 object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </section>
      )}

      {/* 6. WHERE WE WORK */}
      <section className="py-16 sm:py-24 bg-[#FDFCF8] bg-pattern-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#1A3020] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
              <Globe2 className="w-3.5 h-3.5 text-[#F27D26]" />
              {t.home.whereWeWork.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
              {t.home.whereWeWork.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5A40] leading-relaxed">
              {t.home.whereWeWork.subtitle}
            </p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem hoverLift className="bg-white p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] text-[#F27D26] flex items-center justify-center font-bold">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider bg-[#F27D26]/10 px-2 py-0.5 rounded-md inline-block">
                {t.home.whereWeWork.hub1Badge}
              </span>
              <h3 className="text-lg font-bold text-[#1A3020]">{t.home.whereWeWork.hub1Title}</h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">{t.home.whereWeWork.hub1Desc}</p>
              <div className="text-xs text-[#1A3020] font-bold pt-2 border-t border-[#E6E2D3]">
                {t.home.whereWeWork.hub1Projects}
              </div>
            </StaggerItem>

            <StaggerItem hoverLift className="bg-white p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] text-[#F27D26] flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#F27D26] uppercase tracking-wider bg-[#F27D26]/10 px-2 py-0.5 rounded-md inline-block">
                {t.home.whereWeWork.hub2Badge}
              </span>
              <h3 className="text-lg font-bold text-[#1A3020]">{t.home.whereWeWork.hub2Title}</h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">{t.home.whereWeWork.hub2Desc}</p>
              <div className="text-xs text-[#1A3020] font-bold pt-2 border-t border-[#E6E2D3]">
                {t.home.whereWeWork.hub2Projects}
              </div>
            </StaggerItem>

            <StaggerItem hoverLift className="bg-white p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] text-[#1A3020] flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#1A3020] uppercase tracking-wider bg-[#F5F2EA] px-2 py-0.5 rounded-md border border-[#E6E2D3] inline-block">
                {t.home.whereWeWork.hub3Badge}
              </span>
              <h3 className="text-lg font-bold text-[#1A3020]">{t.home.whereWeWork.hub3Title}</h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">{t.home.whereWeWork.hub3Desc}</p>
              <div className="text-xs text-[#1A3020] font-bold pt-2 border-t border-[#E6E2D3]">
                {t.home.whereWeWork.hub3Projects}
              </div>
            </StaggerItem>
          </StaggerGrid>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onNavigate('where-we-work')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors cursor-pointer"
            >
              <span>{t.home.whereWeWork.exploreMapCta}</span>
              <ChevronRight className="w-4 h-4 text-[#F27D26] rtl:rotate-180" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. CURRENT PROJECTS */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#E6E2D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#F27D26] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
                {t.home.projects.badge}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
                {t.home.projects.heading}
              </h2>
              <p className="text-sm text-[#5A5A40]">{t.home.projects.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="px-5 py-2.5 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] font-bold text-xs uppercase tracking-wider rounded-full transition-colors shrink-0 cursor-pointer"
            >
              {t.home.projects.viewAllPrefix} ({projects.length}) →
            </button>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeProjectsList.map((proj) => {
              const pct = Math.min(100, Math.round((proj.amountRaised / (proj.amountRequired || 1)) * 100));
              return (
                <StaggerItem
                  key={proj.id}
                  hoverLift
                  className="bg-[#FDFCF8] rounded-2xl overflow-hidden border border-[#E6E2D3] shadow-xs hover:shadow-lg transition-shadow duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={proj.heroImage}
                        alt={proj.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 start-3 flex gap-1">
                        {proj.urgentAppeal && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F27D26] text-white text-[10px] font-extrabold uppercase tracking-wider">
                            {t.home.projects.urgentBadge}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-[#1A3020]/90 text-[#E6E2D3] text-[10px] font-bold uppercase">
                          {proj.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-1.5 text-xs text-[#F27D26] font-semibold">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{proj.location}</span>
                      </div>

                      <h3 className="text-base font-bold text-[#1A3020] leading-snug">
                        {proj.title}
                      </h3>

                      <p className="text-xs text-[#5A5A40] line-clamp-2 leading-relaxed">
                        {proj.situation}
                      </p>

                      <div className="space-y-1.5 pt-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#1A3020] tabular-nums">
                            {formatCurrency(proj.amountRaised, currency)}
                          </span>
                          <span className="text-[#5A5A40] text-[11px] tabular-nums">
                            {t.home.projects.goalPrefix} {formatCurrency(proj.amountRequired, currency)}
                          </span>
                        </div>
                        <AnimatedProgressBar
                          percentage={pct}
                          heightClass="h-2.5"
                          trackBgClass="bg-[#E6E2D3]"
                          barColorClass="bg-[#F27D26]"
                          duration={1.2}
                          delay={0.15}
                        />
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[10px] text-[#5A5A40] font-medium">
                            {t.home.projects.verifiedProgress}
                          </span>
                          <span className="text-[11px] text-[#1A3020] font-bold">
                            <AnimatedCounter value={`${pct}%`} /> {t.home.projects.fundedSuffix}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex items-center justify-between gap-2 border-t border-[#E6E2D3] mt-2">
                    <button
                      type="button"
                      onClick={() => onOpenProjectDetail(proj)}
                      className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors cursor-pointer"
                    >
                      {t.home.projects.detailsUpdates}
                    </button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onOpenDonate(proj.title)}
                      className="px-4 py-2 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-xs transition-colors cursor-pointer"
                    >
                      {t.common.donate}
                    </motion.button>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. OUR IMPACT */}
      <section className="py-16 sm:py-20 bg-[#1A3020] text-white bg-islamic-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2C4D35] text-[#F27D26] text-xs font-bold uppercase tracking-wider border border-[#E6E2D3]/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.home.impact.badge}
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              {t.home.impact.heading}
            </h2>
            <p className="text-xs sm:text-sm text-[#E6E2D3]/80 leading-relaxed">
              {t.home.impact.subtitle}
            </p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {impactMetrics.map((m) => (
              <StaggerItem
                key={m.id}
                hoverLift
                className="bg-[#2C4D35] p-6 rounded-2xl border border-[#E6E2D3]/20 text-center space-y-2 shadow-lg"
              >
                <div className="w-12 h-12 rounded-xl bg-[#1A3020] text-[#F27D26] flex items-center justify-center mx-auto mb-2 border border-[#E6E2D3]/20">
                  <Smile className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight font-mono">
                  <AnimatedCounter value={m.value} />
                </h3>
                <p className="text-xs font-bold text-[#F27D26] uppercase tracking-wider">
                  {m.label}
                </p>
                <p className="text-[11px] text-[#E6E2D3]/80 leading-relaxed">{m.description}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="mt-8 text-center text-xs text-[#E6E2D3]/80">
            <span>{t.home.impact.transparencyPrompt} </span>
            <button
              type="button"
              onClick={() => onNavigate('transparency')}
              className="text-[#F27D26] font-bold underline hover:text-white cursor-pointer"
            >
              {t.home.impact.transparencyLink}
            </button>
          </div>
        </div>
      </section>

      {/* 9. STORIES OF HOPE */}
      <section className="py-16 sm:py-24 bg-[#FDFCF8] bg-pattern-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#F27D26] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
              {t.home.stories.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
              {t.home.stories.heading}
            </h2>
            <p className="text-sm text-[#5A5A40] leading-relaxed">{t.home.stories.subtitle}</p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {featuredStories.map((story) => (
              <StaggerItem
                key={story.id}
                hoverLift
                className="bg-white rounded-3xl overflow-hidden border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow p-6 sm:p-8 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <p className="text-xs text-[#5A5A40]">
                    <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                      {String(story.category).replace(/_/g, ' ')}
                    </span>
                    {' · '}
                    <span>{story.location}</span>
                  </p>

                  <h3 className="text-xl font-bold text-[#1A3020] leading-snug">{story.title}</h3>

                  <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                    {story.summary}
                  </p>

                  <div className="p-3 bg-[#F5F2EA] rounded-xl border border-[#E6E2D3] text-xs text-[#1A3020]">
                    <strong>{t.home.stories.outcomeLabel} </strong>
                    {story.impactOutcome}
                  </div>

                  <p className="text-[10px] text-[#5A5A40] italic">{story.safeguardingNotice}</p>
                </div>

                <div className="pt-2 border-t border-[#E6E2D3] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onOpenStoryDetail(story)}
                    className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>{t.common.readFullStory}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#F27D26] rtl:rotate-180" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDonate()}
                    className="text-xs font-bold text-[#F27D26] hover:underline cursor-pointer"
                  >
                    {t.home.stories.supportSimilar}
                  </button>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 10. HOW YOUR DONATION HELPS */}
      <section className="py-16 bg-white border-t border-[#E6E2D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <h2 className="text-3xl font-extrabold text-[#1A3020] tracking-tight">
              {t.home.donationUses.heading}
            </h2>
            <p className="text-sm text-[#5A5A40]">{t.home.donationUses.subtitle}</p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StaggerItem hoverLift className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] hover:shadow-md transition-shadow space-y-2 text-center">
              <div className="text-2xl font-extrabold text-[#F27D26] font-mono">
                <AnimatedCounter value={t.home.donationUses.tier1Amount} />
              </div>
              <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                {t.home.donationUses.tier1Title}
              </h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">
                {t.home.donationUses.tier1Desc}
              </p>
            </StaggerItem>

            <StaggerItem hoverLift className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] hover:shadow-md transition-shadow space-y-2 text-center">
              <div className="text-2xl font-extrabold text-[#F27D26] font-mono">
                <AnimatedCounter value={t.home.donationUses.tier2Amount} />
              </div>
              <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                {t.home.donationUses.tier2Title}
              </h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">
                {t.home.donationUses.tier2Desc}
              </p>
            </StaggerItem>

            <StaggerItem hoverLift className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] hover:shadow-md transition-shadow space-y-2 text-center">
              <div className="text-2xl font-extrabold text-[#F27D26] font-mono">
                <AnimatedCounter value={t.home.donationUses.tier3Amount} />
              </div>
              <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                {t.home.donationUses.tier3Title}
              </h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">
                {t.home.donationUses.tier3Desc}
              </p>
            </StaggerItem>

            <StaggerItem hoverLift className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] hover:shadow-md transition-shadow space-y-2 text-center">
              <div className="text-2xl font-extrabold text-[#F27D26] font-mono">
                <AnimatedCounter value={t.home.donationUses.tier4Amount} />
              </div>
              <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                {t.home.donationUses.tier4Title}
              </h3>
              <p className="text-xs text-[#5A5A40] leading-relaxed">
                {t.home.donationUses.tier4Desc}
              </p>
            </StaggerItem>
          </StaggerGrid>

          <RevealSection className="mt-8 text-center">
            <motion.button
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenDonate()}
              className="px-8 py-3.5 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>{t.home.donationUses.makeGiftBtn}</span>
            </motion.button>
          </RevealSection>
        </div>
      </section>

      {/* 11. GET INVOLVED */}
      <section className="py-16 sm:py-24 bg-[#FDFCF8] bg-pattern-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#1A3020] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
              {t.home.getInvolved.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
              {t.home.getInvolved.heading}
            </h2>
            <p className="text-sm text-[#5A5A40] leading-relaxed">{t.home.getInvolved.subtitle}</p>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem hoverLift className="bg-white p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] text-[#F27D26] flex items-center justify-center font-bold">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1A3020]">
                  {t.home.getInvolved.volunteerTitle}
                </h3>
                <p className="text-xs text-[#5A5A40] leading-relaxed">
                  {t.home.getInvolved.volunteerDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenVolunteer}
                className="w-full py-2.5 bg-[#F5F2EA] hover:bg-[#1A3020] hover:text-white text-[#1A3020] font-bold text-xs uppercase tracking-wider rounded-full transition-colors cursor-pointer"
              >
                {t.home.getInvolved.volunteerCta}
              </button>
            </StaggerItem>

            <StaggerItem hoverLift className="bg-white p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] text-[#1A3020] flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1A3020]">
                  {t.home.getInvolved.partnerTitle}
                </h3>
                <p className="text-xs text-[#5A5A40] leading-relaxed">
                  {t.home.getInvolved.partnerDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('get-involved')}
                className="w-full py-2.5 bg-[#F5F2EA] hover:bg-[#1A3020] hover:text-white text-[#1A3020] font-bold text-xs uppercase tracking-wider rounded-full transition-colors cursor-pointer"
              >
                {t.home.getInvolved.partnerCta}
              </button>
            </StaggerItem>

            <StaggerItem hoverLift className="bg-white p-6 rounded-2xl border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#F5F2EA] text-[#F27D26] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#1A3020]">
                  {t.home.getInvolved.sponsorTitle}
                </h3>
                <p className="text-xs text-[#5A5A40] leading-relaxed">
                  {t.home.getInvolved.sponsorDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('get-involved')}
                className="w-full py-2.5 bg-[#F5F2EA] hover:bg-[#1A3020] hover:text-white text-[#1A3020] font-bold text-xs uppercase tracking-wider rounded-full transition-colors cursor-pointer"
              >
                {t.home.getInvolved.sponsorCta}
              </button>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* 12. TRANSPARENCY & ACCOUNTABILITY TEASER */}
      <section className="py-14 bg-white border-y border-[#E6E2D3]">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-[#FDFCF8] rounded-2xl p-6 sm:p-8 border border-[#E6E2D3] flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl text-center lg:text-start">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F27D26] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
                {t.home.transparencyTeaser.badge}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#1A3020]">
                {t.home.transparencyTeaser.heading}
              </h3>
              <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                {t.home.transparencyTeaser.desc}
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('transparency')}
              className="px-6 py-3 bg-[#1A3020] hover:bg-[#2C4D35] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow-md transition-colors shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#F27D26]" />
              <span>{t.home.transparencyTeaser.cta}</span>
            </motion.button>
          </div>
        </RevealSection>
      </section>

      {/* 13. LATEST NEWS & ARTICLES */}
      <section className="py-16 sm:py-24 bg-[#FDFCF8] bg-pattern-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EA] text-[#F27D26] border border-[#E6E2D3] text-xs font-bold uppercase tracking-wider">
                {t.home.news.badge}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A3020] tracking-tight">
                {t.home.news.heading}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('news-stories')}
              className="text-xs sm:text-sm font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors cursor-pointer"
            >
              {t.home.news.viewAll}
            </button>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentPosts.map((post) => (
              <StaggerItem
                key={post.id}
                hoverLift
                onClick={() => onOpenPostDetail(post)}
                className="bg-white rounded-2xl overflow-hidden border border-[#E6E2D3] shadow-xs hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 overflow-hidden bg-[#F5F2EA]">
                    <img
                      src={post.featuredImage}
                      alt={post.imageAltText || post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-[11px] text-[#5A5A40]">
                      <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                        {post.category}
                      </span>
                      {' · '}
                      <span>{post.readingTime || '9 min read'}</span>
                      {' · '}
                      <span>{post.date}</span>
                    </p>
                    <h3 className="text-base font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-[#5A5A40] line-clamp-2 leading-relaxed">
                      {post.summary}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0 text-xs font-bold text-[#1A3020] flex items-center gap-1">
                  <span>{t.common.readArticle}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#F27D26] rtl:rotate-180" />
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 14. FINAL DONATION CTA */}
      <section className="py-20 bg-[#1A3020] text-white bg-islamic-pattern text-center relative overflow-hidden">
        <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#F27D26] text-white flex items-center justify-center mx-auto shadow-xl">
            <Heart className="w-8 h-8 fill-white" />
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {t.home.finalCta.heading}
          </h2>

          <p className="text-base sm:text-lg text-[#E6E2D3]/90 max-w-2xl mx-auto leading-relaxed">
            {t.home.finalCta.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <motion.button
              id="final-cta-donate-btn"
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenDonate()}
              className="w-full sm:w-auto px-9 py-4 bg-[#F27D26] hover:bg-[#d86c1e] text-white font-extrabold text-xs uppercase tracking-wider rounded-full shadow-xl transition-colors cursor-pointer"
            >
              {t.common.donateNow}
            </motion.button>

            <motion.button
              id="final-cta-volunteer-btn"
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onOpenVolunteer}
              className="w-full sm:w-auto px-8 py-4 bg-[#2C4D35] hover:bg-[#386043] text-white font-bold text-xs uppercase tracking-wider rounded-full border border-[#E6E2D3]/30 transition-colors cursor-pointer"
            >
              {t.home.finalCta.volunteerBtn}
            </motion.button>

            <motion.button
              id="final-cta-partner-btn"
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('get-involved')}
              className="w-full sm:w-auto px-7 py-4 bg-transparent hover:bg-white/10 text-[#E6E2D3] font-semibold text-xs uppercase tracking-wider rounded-full transition-colors cursor-pointer"
            >
              {t.home.finalCta.partnerBtn}
            </motion.button>
          </div>

          <p className="text-xs text-[#E6E2D3]/70 pt-4">{t.home.finalCta.hqNote}</p>
        </RevealSection>
      </section>
    </div>
  );
};
