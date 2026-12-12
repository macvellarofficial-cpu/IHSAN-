import React, { useEffect, useState } from 'react';
import {
  Heart,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { Program, Project, CurrencyCode } from '../types';
import { useI18n } from '../i18n/I18nContext';
import { AnimatePresence, motion } from 'motion/react';
import { EDITORIAL_EASE, RevealSection } from '../components/common/MotionPrimitives';

interface ProgramsPageProps {
  onNavigate: (tab: string, meta?: any) => void;
  onOpenDonate: (programName?: string) => void;
  onOpenProjectDetail: (project: Project) => void;
  programs: Program[];
  projects: Project[];
  currency: CurrencyCode;
  initialCategory?: string;
}

export const ProgramsPage: React.FC<ProgramsPageProps> = ({
  onNavigate,
  onOpenDonate,
  onOpenProjectDetail,
  programs,
  projects,
  initialCategory
}) => {
  const { t } = useI18n();
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const categories = [
    { id: 'all', label: t.programsPage.categories.all || 'All 8 Programs' },
    { id: 'child_protection', label: t.programsPage.categories.child_protection || 'Child Protection' },
    { id: 'education', label: t.programsPage.categories.education || 'Education Support' },
    { id: 'food_security', label: t.programsPage.categories.food_security || 'Food Security' },
    { id: 'emergency_relief', label: t.programsPage.categories.emergency_relief || 'Emergency Relief' },
    { id: 'health', label: t.programsPage.categories.health || 'Community Health' },
    { id: 'clean_water', label: t.programsPage.categories.clean_water || 'Clean Water (WASH)' },
    { id: 'refugees', label: t.programsPage.categories.refugees || 'Refugee Support' },
    { id: 'seasonal_aid', label: t.programsPage.categories.seasonal_aid || 'Seasonal & Winter Aid' }
  ];

  const filteredPrograms =
    selectedCategory === 'all'
      ? programs
      : programs.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner */}
      <section className="bg-[#1A3020] text-white py-16 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#24422c] text-[#F27D26] text-xs font-semibold uppercase tracking-wider border border-[#F27D26]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#F27D26]" />
            {t.programsPage.heroBadge}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FDFCF8]">
            {t.programsPage.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed font-light">
            {t.programsPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* Main Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <Filter className="w-4 h-4 text-[#5A5A40] shrink-0 ms-1" />
          {categories.map((cat) => (
            <motion.button
              key={cat.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#1A3020] text-[#FDFCF8] shadow-sm'
                  : 'bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#5A5A40] border border-[#E6E2D3]'
              }`}
            >
              {cat.label}
            </motion.button>
          ))}
        </div>

        {/* Programs Listing */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="space-y-12"
          >
            {filteredPrograms.map((prog, index) => {
              const isEven = index % 2 === 0;
              const relatedProjects = projects.filter((p) => p.category === prog.category);
              const objectivesList =
                (prog as any).objectives || prog.keyObjectives || prog.detailedScope || [];

              return (
                <RevealSection
                  key={prog.id}
                  className="bg-[#FDFCF8] rounded-3xl overflow-hidden border border-[#E6E2D3] shadow-sm p-6 sm:p-8 lg:p-10 transition-colors hover:border-[#F27D26]"
                >
                  <div id={prog.category} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {/* Image Column */}
                  <div className={`lg:col-span-5 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                    <div className="relative rounded-2xl overflow-hidden shadow-md border border-[#E6E2D3]">
                      <img
                        src={prog.image}
                        alt={prog.title}
                        className="w-full h-72 sm:h-80 object-cover"
                      />
                      <div className="absolute top-3 start-3 bg-[#1A3020]/90 backdrop-blur-xs text-[#F27D26] text-[11px] font-bold px-3 py-1 rounded-lg uppercase tracking-wider border border-[#F27D26]/30">
                        {t.programsPage.categories[prog.category] || prog.category.replace('_', ' ')}
                      </div>
                    </div>
                  </div>

                  {/* Content Column */}
                  <div className={`lg:col-span-7 space-y-4 ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                    <div className="space-y-1">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A3020] tracking-tight">
                        {prog.title}
                      </h2>
                      <p className="text-xs font-bold text-[#F27D26] uppercase tracking-wide">
                        {prog.tagline || t.programsPage.defaultTagline}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                      {prog.description}
                    </p>

                    {objectivesList.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <h3 className="text-xs font-bold text-[#1A3020] uppercase tracking-wider">
                          {t.programsPage.keyObjectivesTitle}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {objectivesList.map((obj: string, i: number) => (
                            <div
                              key={i}
                              className="flex items-start gap-2 text-xs text-[#5A5A40] bg-[#F5F2EA] p-2.5 rounded-xl border border-[#E6E2D3]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#F27D26] shrink-0 mt-0.5" />
                              <span>{obj}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {relatedProjects.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider">
                          {t.programsPage.activeFieldProjectLabel}{' '}
                        </span>
                        {relatedProjects.map((rp) => (
                          <button
                            key={rp.id}
                            type="button"
                            onClick={() => onOpenProjectDetail(rp)}
                            className="inline-flex items-center gap-1 text-xs text-[#1A3020] font-semibold underline hover:text-[#F27D26] ms-1 me-2 cursor-pointer"
                          >
                            {rp.title}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Program Actions */}
                    <div className="pt-4 border-t border-[#E6E2D3] flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenDonate(prog.title)}
                        className="px-6 py-2.5 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-white" />
                        <span>{t.programsPage.supportProgramBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate('contact', { subject: prog.title })}
                        className="px-4 py-2.5 bg-[#F5F2EA] hover:bg-[#E6E2D3] text-[#1A3020] font-semibold text-xs rounded-xl border border-[#E6E2D3] transition-colors cursor-pointer"
                      >
                        {t.programsPage.partnerProgramBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </RevealSection>
            );
          })}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Child Safeguarding Commitment footer bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="p-6 bg-[#F5F2EA] rounded-3xl border border-[#E6E2D3] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-start">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#1A3020] flex items-center justify-center sm:justify-start gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#F27D26]" />
              {t.programsPage.safeguardingTitle}
            </h3>
            <p className="text-xs text-[#5A5A40]">{t.programsPage.safeguardingDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('safeguarding')}
            className="px-4 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            {t.programsPage.safeguardingBtn}
          </button>
        </div>
      </section>
    </div>
  );
};
