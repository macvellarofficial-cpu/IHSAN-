import React, { useMemo, useState } from 'react';
import {
  Search,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  X
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Story, BlogPost } from '../types';
import { EDITORIAL_CATEGORIES } from '../data/editorialArticles';
import { useI18n } from '../i18n/I18nContext';
import {
  EDITORIAL_EASE,
  RevealSection,
  StaggerGrid,
  StaggerItem
} from '../components/common/MotionPrimitives';

interface StoriesNewsPageProps {
  onNavigate: (tab: string, meta?: any) => void;
  onOpenDonate: (fundCategory?: string) => void;
  onOpenStoryDetail: (story: Story) => void;
  onOpenPostDetail: (post: BlogPost) => void;
  stories: Story[];
  posts: BlogPost[];
}

export const StoriesNewsPage: React.FC<StoriesNewsPageProps> = ({
  onOpenDonate,
  onOpenStoryDetail,
  onOpenPostDetail,
  stories,
  posts
}) => {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'news' | 'stories'>('news');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.isPublished !== false),
    [posts]
  );

  const publishedStories = useMemo(
    () => stories.filter((s) => s.isPublished !== false),
    [stories]
  );

  const categories = useMemo(() => {
    const present = new Set<string>([
      ...EDITORIAL_CATEGORIES,
      ...publishedPosts.map((p) => p.category),
      ...publishedStories.map((s) => String(s.category))
    ]);
    return ['all', ...Array.from(present)];
  }, [publishedPosts, publishedStories]);

  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return publishedPosts.filter((p) => {
      const matchesCat =
        selectedCategory === 'all' ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [publishedPosts, selectedCategory, searchTerm]);

  const filteredStories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return publishedStories.filter((s) => {
      const matchesCat =
        selectedCategory === 'all' ||
        String(s.category).toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [publishedStories, selectedCategory, searchTerm]);

  const showEditorialTieredHero =
    activeTab === 'news' &&
    selectedCategory === 'all' &&
    !searchTerm.trim() &&
    filteredPosts.length >= 3;

  const leadPost = showEditorialTieredHero ? filteredPosts[0] : null;
  const secondaryPosts = showEditorialTieredHero ? filteredPosts.slice(1, 3) : [];
  const remainingPosts = showEditorialTieredHero ? filteredPosts.slice(3) : filteredPosts;

  return (
    <div className="space-y-12 pb-20 bg-[#FDFCF8]">
      {/* Editorial Hero Header */}
      <section className="bg-[#1A3020] text-white py-14 sm:py-20 bg-islamic-pattern border-b-4 border-[#F27D26]">
        <RevealSection yOffset={12} className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F27D26]">
            <BookOpen className="w-4 h-4" />
            <span>{t.storiesNewsPage.heroBadge}</span>
          </p>
          <h1
            className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#FDFCF8] leading-tight"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {t.storiesNewsPage.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#E6E2D3] max-w-2xl mx-auto leading-relaxed">
            {t.storiesNewsPage.heroSubtitle}
          </p>
        </RevealSection>
      </section>

      {/* Main Content Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <RevealSection yOffset={10} delay={0.04} className="bg-[#F5F2EA] p-4 sm:p-6 rounded-2xl border border-[#E6E2D3] space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 bg-[#FDFCF8] p-1 rounded-xl border border-[#E6E2D3]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('news');
                  setSelectedCategory('all');
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'news'
                    ? 'bg-[#1A3020] text-[#FDFCF8]'
                    : 'text-[#5A5A40] hover:text-[#1A3020]'
                }`}
              >
                {t.storiesNewsPage.tabArticles} ({publishedPosts.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('stories');
                  setSelectedCategory('all');
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'stories'
                    ? 'bg-[#1A3020] text-[#FDFCF8]'
                    : 'text-[#5A5A40] hover:text-[#1A3020]'
                }`}
              >
                {t.storiesNewsPage.tabStories} ({publishedStories.length})
              </button>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#5A5A40] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.storiesNewsPage.searchPlaceholder}
                className="w-full ps-9 pe-8 py-2 bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] placeholder-[#5A5A40]/70 rounded-xl text-xs focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label={t.storiesNewsPage.clearSearchAria}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#5A5A40] hover:text-[#1A3020] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border cursor-pointer ${
                    active
                      ? 'bg-[#1A3020] text-[#FDFCF8] border-[#1A3020]'
                      : 'bg-[#FDFCF8] text-[#5A5A40] border-[#E6E2D3] hover:border-[#1A3020] hover:text-[#1A3020]'
                  }`}
                >
                  {cat === 'all' ? t.storiesNewsPage.allReports : cat}
                </button>
              );
            })}
          </div>
        </RevealSection>

        {/* Safeguarding Charter Note */}
        <RevealSection yOffset={8} delay={0.06} className="p-4 bg-[#F5F2EA] rounded-2xl border border-[#E6E2D3] text-xs text-[#1A3020] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#F27D26] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>{t.storiesNewsPage.safeguardingTitle}: </strong>
            {t.storiesNewsPage.safeguardingBody}
          </p>
        </RevealSection>

        <AnimatePresence mode="wait" initial={false}>
        {/* TAB 1: FIELD ARTICLES */}
        {activeTab === 'news' && (
          <motion.div
            key="tab-news"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: EDITORIAL_EASE }}
            className="space-y-10"
          >
            {filteredPosts.length === 0 && (
              <div className="bg-[#F5F2EA] border border-[#E6E2D3] rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-[#1A3020]">
                  {t.storiesNewsPage.noArticlesMatch}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchTerm('');
                  }}
                  className="px-4 py-2 bg-[#1A3020] text-white text-xs font-bold rounded-full cursor-pointer"
                >
                  {t.storiesNewsPage.showAllPrefix} {publishedPosts.length} {t.storiesNewsPage.articlesSuffix}
                </button>
              </div>
            )}

            {leadPost && (
              <article
                onClick={() => onOpenPostDetail(leadPost)}
                className="bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer grid grid-cols-1 lg:grid-cols-12 group"
              >
                <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-[#F5F2EA]">
                  <img
                    src={leadPost.featuredImage}
                    alt={leadPost.imageAltText || leadPost.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A5A40]">
                      <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                        {t.storiesNewsPage.leadDispatchPrefix} · {leadPost.category}
                      </span>
                      <span>·</span>
                      <span>{leadPost.date}</span>
                      <span>·</span>
                      <span>{leadPost.readingTime || '9 min read'}</span>
                    </div>

                    <h2
                      className="text-2xl sm:text-3xl font-semibold text-[#1A3020] leading-snug group-hover:text-[#F27D26] transition-colors"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {leadPost.title}
                    </h2>

                    <p className="text-sm text-[#5A5A40] leading-relaxed">{leadPost.summary}</p>

                    {leadPost.featuredQuote && (
                      <blockquote className="border-y border-[#E6E2D3] py-3 text-xs italic text-[#1A3020] leading-relaxed">
                        “{leadPost.featuredQuote}”
                      </blockquote>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E6E2D3] flex items-center justify-between text-xs">
                    <span className="text-[#5A5A40] font-medium">
                      {leadPost.location || t.common.uganda}
                    </span>
                    <span className="font-bold text-[#1A3020] inline-flex items-center gap-1 group-hover:text-[#F27D26] transition-colors">
                      <span>{t.common.readFullReport}</span>
                      <ChevronRight className="w-4 h-4 text-[#F27D26] rtl:rotate-180" />
                    </span>
                  </div>
                </div>
              </article>
            )}

            {secondaryPosts.length > 0 && (
              <StaggerGrid
                key={`sec-${selectedCategory}-${searchTerm.trim() ? 'q' : 'all'}`}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {secondaryPosts.map((post) => (
                  <StaggerItem
                    key={post.id}
                    hoverLift
                    onClick={() => onOpenPostDetail(post)}
                    className="bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] overflow-hidden shadow-2xs hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5F2EA]">
                        <img
                          src={post.featuredImage}
                          alt={post.imageAltText || post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-6 space-y-2.5">
                        <p className="text-[11px] font-medium text-[#5A5A40]">
                          <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                            {post.category}
                          </span>
                          {' · '}
                          {post.date}
                          {' · '}
                          {post.readingTime || '9 min read'}
                        </p>
                        <h3
                          className="text-xl font-semibold text-[#1A3020] leading-snug group-hover:text-[#F27D26] transition-colors"
                          style={{ fontFamily: 'var(--font-serif)' }}
                        >
                          {post.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#5A5A40] line-clamp-3 leading-relaxed">
                          {post.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 border-t border-[#E6E2D3] flex items-center justify-between text-xs">
                      <span className="text-[#5A5A40] truncate pe-2">
                        {post.location || t.common.uganda}
                      </span>
                      <span className="font-bold text-[#1A3020] inline-flex items-center gap-1 shrink-0">
                        <span>{t.common.readArticle}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#F27D26] rtl:rotate-180" />
                      </span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}

            {remainingPosts.length > 0 && (
              <StaggerGrid
                key={`rem-${selectedCategory}-${searchTerm.trim() ? 'q' : 'all'}-${remainingPosts.length}`}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {remainingPosts.map((post) => (
                  <StaggerItem
                    key={post.id}
                    hoverLift
                    onClick={() => onOpenPostDetail(post)}
                    className="bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] overflow-hidden shadow-2xs hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5F2EA]">
                        <img
                          src={post.featuredImage}
                          alt={post.imageAltText || post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <p className="text-[11px] text-[#5A5A40]">
                          <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                            {post.category}
                          </span>
                          {' · '}
                          {post.readingTime || '9 min read'}
                        </p>
                        <h3
                          className="text-base sm:text-lg font-semibold text-[#1A3020] leading-snug group-hover:text-[#F27D26] transition-colors"
                          style={{ fontFamily: 'var(--font-serif)' }}
                        >
                          {post.title}
                        </h3>
                        <p className="text-xs text-[#5A5A40] line-clamp-3 leading-relaxed">
                          {post.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-[#E6E2D3] flex items-center justify-between text-xs">
                      <span className="text-[#5A5A40] truncate pe-2">{post.date}</span>
                      <span className="font-bold text-[#1A3020] inline-flex items-center gap-1 shrink-0">
                        <span>{t.common.readMore}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#F27D26] rtl:rotate-180" />
                      </span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </motion.div>
        )}

        {/* TAB 2: STORIES OF HOPE */}
        {activeTab === 'stories' && (
          <motion.div
            key="tab-stories"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: EDITORIAL_EASE }}
            className="space-y-6"
          >
            {filteredStories.length === 0 ? (
              <div className="bg-[#F5F2EA] border border-[#E6E2D3] rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-[#1A3020]">
                  {t.storiesNewsPage.noStoriesMatch}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchTerm('');
                  }}
                  className="px-4 py-2 bg-[#1A3020] text-white text-xs font-bold rounded-full cursor-pointer"
                >
                  {t.common.resetFilters}
                </button>
              </div>
            ) : (
              <StaggerGrid
                key={`stories-${selectedCategory}-${searchTerm.trim() ? 'q' : 'all'}-${filteredStories.length}`}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {filteredStories.map((story) => (
                  <StaggerItem
                    key={story.id}
                    hoverLift
                    className="bg-[#FDFCF8] rounded-2xl overflow-hidden border border-[#E6E2D3] shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5F2EA]">
                        <img
                          src={story.featuredImage}
                          alt={story.imageAltText || story.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="p-6 space-y-3.5">
                        <p className="text-[11px] text-[#5A5A40]">
                          <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                            {String(story.category).replace(/_/g, ' ')}
                          </span>
                          {' · '}
                          {story.location}
                          {' · '}
                          {story.date}
                        </p>

                        <h3
                          className="text-xl font-semibold text-[#1A3020] leading-snug"
                          style={{ fontFamily: 'var(--font-serif)' }}
                        >
                          {story.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#5A5A40] leading-relaxed">
                          {story.summary}
                        </p>

                        <div className="p-3.5 bg-[#F5F2EA] rounded-xl border border-[#E6E2D3] text-xs text-[#1A3020] space-y-1">
                          <span className="font-bold text-[#1A3020] block">
                            {t.storiesNewsPage.documentedImpact}
                          </span>
                          <p className="text-[#5A5A40]">{story.impactOutcome}</p>
                        </div>

                        <p className="text-[11px] text-[#5A5A40] italic">
                          {story.safeguardingNotice}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-3 flex items-center justify-between border-t border-[#E6E2D3]">
                      <button
                        type="button"
                        onClick={() => onOpenStoryDetail(story)}
                        className="text-xs font-bold text-[#1A3020] hover:text-[#F27D26] transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>{t.common.readFullStory}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#F27D26] rtl:rotate-180" />
                      </button>

                      <motion.button
                        type="button"
                        onClick={() => onOpenDonate(String(story.category))}
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        className="px-4 py-2 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs rounded-full transition-colors cursor-pointer"
                      >
                        {t.storiesNewsPage.supportCause}
                      </motion.button>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      </section>
    </div>
  );
};
