import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Clock,
  MapPin,
  User,
  Calendar,
  Heart,
  HeartHandshake,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Copy,
  Check,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { BlogPost } from '../../types';
import {
  countArticleWords,
  generateBlogPostingSchema,
  resolveRelatedPosts
} from '../../lib/articleFormats';
import { useI18n } from '../../i18n/I18nContext';

interface ArticleReaderModalProps {
  post: BlogPost | null;
  allPosts: BlogPost[];
  onClose: () => void;
  onSelectPost: (post: BlogPost) => void;
  onOpenDonate: (fundCategory?: string) => void;
  onOpenVolunteer: () => void;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  post,
  allPosts,
  onClose,
  onSelectPost,
  onOpenDonate,
  onOpenVolunteer
}) => {
  const { t, locale, getHrefForRoute } = useI18n();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Schema.org BlogPosting JSON-LD injection + scroll reset (head title/meta/hreflang managed by I18nContext)
  useEffect(() => {
    if (!post) return;

    const existingJsonLd = document.getElementById('acf-article-jsonld');
    if (existingJsonLd) existingJsonLd.remove();

    const script = document.createElement('script');
    script.id = 'acf-article-jsonld';
    script.type = 'application/ld+json';
    script.text = generateBlogPostingSchema(post);
    document.head.appendChild(script);

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      setReadProgress(0);
    }

    return () => {
      const added = document.getElementById('acf-article-jsonld');
      if (added) added.remove();
    };
  }, [post]);

  if (!post) return null;

  const relatedPosts = resolveRelatedPosts(post, allPosts);
  const wordCount = countArticleWords(post);
  const sections = post.sections || [];
  const pullQuotes = post.pullQuotes || [];

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const total = el.scrollHeight - el.clientHeight;
    if (total <= 0) {
      setReadProgress(0);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / total) * 100)));
  };

  const scrollToSection = (sectionId: string) => {
    const container = scrollRef.current;
    if (!container) return;
    const target = container.querySelector(`#${CSS.escape(sectionId)}`) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPlatform(key);
    setTimeout(() => setCopiedPlatform(null), 2200);
  };

  const handleCopyShareLink = () => {
    const localizedPath = getHrefForRoute('news-stories', locale, { articleSlug: post.slug });
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://albernathchildrensfoundation.org';
    navigator.clipboard.writeText(`${origin}${localizedPath}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1A3020]/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5 animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
    >
      <div className="bg-[#FDFCF8] w-full max-w-4xl rounded-2xl shadow-2xl border border-[#E6E2D3] overflow-hidden flex flex-col max-h-[93vh]">
        {/* Top Reading Bar */}
        <div className="bg-[#1A3020] text-[#FDFCF8] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/albernath_photo_4434a759.png"
              alt={t.header.logoAlt}
              className="w-7 h-7 rounded-md bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F27D26] truncate">
                {post.category}
              </p>
              <p className="text-[11px] text-[#E6E2D3]/85 truncate">
                {t.modals.projectDetail.fieldDispatch} · {wordCount.toLocaleString(locale)} {t.modals.articleReader.wordsLabel} · {post.readingTime || '9 min'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyShareLink}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#24422c] hover:bg-[#2f5439] text-[#E6E2D3] text-[11px] font-semibold transition-colors cursor-pointer"
              title={t.modals.articleReader.shareTitle}
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[#F27D26]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? t.modals.projectDetail.linkCopied : t.modals.articleReader.share}</span>
            </button>
            <button
              onClick={onClose}
              aria-label={t.modals.articleReader.closeAria}
              className="p-2 rounded-lg bg-[#24422c] hover:bg-[#F27D26] text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reading Progress Track */}
        <div className="w-full h-1 bg-[#E6E2D3] shrink-0">
          <div
            className="h-full bg-[#F27D26] transition-all duration-150"
            style={{ width: `${readProgress}%` }}
          />
        </div>

        {/* Scrollable Long-Form Paper */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="overflow-y-auto px-5 sm:px-10 md:px-14 py-8 sm:py-10 space-y-8"
        >
          {/* Editorial Header */}
          <header className="max-w-2xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A5A40] font-medium">
              <span className="font-bold uppercase tracking-wider text-[#F27D26]">
                {post.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#5A5A40]" />
                {post.date}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#5A5A40]" />
                {post.readingTime || '9 min'}
              </span>
              {post.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#5A5A40]" />
                    {post.location}
                  </span>
                </>
              )}
            </div>

            <h1
              className="text-2xl sm:text-4xl font-semibold text-[#1A3020] leading-[1.18] tracking-tight"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {post.title}
            </h1>

            <p className="text-base sm:text-lg text-[#5A5A40] leading-relaxed">
              {post.summary}
            </p>

            <div className="flex items-center gap-2.5 pt-2 border-t border-[#E6E2D3] text-xs text-[#5A5A40]">
              <User className="w-3.5 h-3.5 text-[#1A3020]" />
              <span>
                {t.modals.articleReader.byPrefix} <strong className="text-[#1A3020] font-semibold">{post.author}</strong>
              </span>
            </div>
          </header>

          {/* Documentary Lead Photograph */}
          <figure className="max-w-3xl mx-auto space-y-2.5">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E6E2D3] bg-[#F5F2EA]">
              <img
                src={post.featuredImage}
                alt={post.imageAltText || post.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="text-xs text-[#5A5A40] leading-relaxed max-w-2xl">
              {post.imageAltText || post.title}
            </figcaption>
          </figure>

          {/* Featured Quote */}
          {post.featuredQuote && (
            <blockquote className="max-w-2xl mx-auto border-y border-[#E6E2D3] py-6 px-2 text-center space-y-2">
              <p
                className="text-lg sm:text-xl italic text-[#1A3020] leading-relaxed"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                “{post.featuredQuote}”
              </p>
              <cite className="block not-italic text-[11px] uppercase tracking-wider text-[#5A5A40] font-semibold">
                {t.common.brandFull} · {post.location || t.common.uganda}
              </cite>
            </blockquote>
          )}

          {/* Table of Contents */}
          {sections.length > 0 && (
            <nav
              aria-label={t.modals.articleReader.tocTitle}
              className="max-w-2xl mx-auto bg-[#F5F2EA] border border-[#E6E2D3] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1A3020]">
                <BookOpen className="w-4 h-4 text-[#F27D26]" />
                <span>{t.modals.articleReader.tocTitle}</span>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                {sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className="text-start text-[#1A3020] hover:text-[#F27D26] font-medium transition-colors flex items-baseline gap-2 cursor-pointer"
                    >
                      <span className="font-mono text-[11px] text-[#5A5A40]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="underline-offset-2 hover:underline">{sec.heading}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Full Editorial Narrative */}
          <div className="max-w-2xl mx-auto space-y-8">
            {sections.length > 0 ? (
              sections.map((sec, idx) => (
                <section key={sec.id} id={sec.id} className="space-y-4 scroll-mt-6">
                  <div className="space-y-1">
                    <h2
                      className="text-xl sm:text-2xl font-semibold text-[#1A3020] tracking-tight"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {sec.heading}
                    </h2>
                    {sec.subheading && (
                      <h3 className="text-sm font-semibold text-[#F27D26] uppercase tracking-wide">
                        {sec.subheading}
                      </h3>
                    )}
                  </div>

                  <div className="space-y-4 text-[16px] leading-[1.78] text-[#1A3020]/90">
                    {sec.paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className={
                          idx === 0 && pIdx === 0
                            ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-start first-letter:me-3 first-letter:leading-[0.88] first-letter:text-[#1A3020]'
                            : ''
                        }
                      >
                        {para}
                      </p>
                    ))}
                  </div>

                  {pullQuotes[idx] && (
                    <blockquote className="border-y border-[#E6E2D3] py-5 my-6 text-center">
                      <p
                        className="text-base sm:text-lg italic text-[#1A3020] leading-relaxed"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        “{pullQuotes[idx]}”
                      </p>
                    </blockquote>
                  )}
                </section>
              ))
            ) : (
              <div className="whitespace-pre-line text-[16px] leading-[1.78] text-[#1A3020]/90 space-y-4">
                {post.content}
              </div>
            )}

            {/* Verified Outcome & Safeguarding Block */}
            {(post.impactOutcome || post.safeguardingNotice) && (
              <div className="bg-[#F5F2EA] border border-[#E6E2D3] rounded-xl p-5 sm:p-6 space-y-3">
                {post.impactOutcome && (
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1A3020]">
                    <CheckCircle2 className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold">{t.modals.articleReader.verifiedOutcome} </strong>
                      <span className="text-[#5A5A40]">{post.impactOutcome}</span>
                    </div>
                  </div>
                )}
                {post.safeguardingNotice && (
                  <div className="flex items-start gap-2.5 text-xs text-[#5A5A40] pt-2 border-t border-[#E6E2D3]">
                    <ShieldCheck className="w-4 h-4 text-[#1A3020] shrink-0 mt-0.5" />
                    <span className="italic">{post.safeguardingNotice}</span>
                  </div>
                )}
              </div>
            )}

            {/* Direct Donation & Action CTA */}
            <aside className="bg-[#1A3020] text-[#FDFCF8] rounded-2xl p-6 sm:p-8 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F27D26]">
                {t.modals.articleReader.ctaBadge}
              </p>
              <h2
                className="text-xl sm:text-2xl font-semibold text-white leading-snug"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {post.ctaHeadline || t.modals.articleReader.ctaFallbackHeadline}
              </h2>
              <p className="text-xs sm:text-sm text-[#E6E2D3]/90 leading-relaxed">
                {post.ctaBody || t.modals.articleReader.ctaFallbackBody}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => {
                    onClose();
                    onOpenDonate(post.donateCategory || post.category);
                  }}
                  className="px-6 py-3 bg-[#F27D26] hover:bg-[#d96b1c] text-white font-bold text-xs uppercase tracking-wider rounded-full transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>{t.modals.articleReader.donateToPrefix} {post.donateCategory || post.category}</span>
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onOpenVolunteer();
                  }}
                  className="px-5 py-3 bg-[#24422c] hover:bg-[#2d5338] text-[#FDFCF8] font-semibold text-xs uppercase tracking-wider rounded-full border border-[#E6E2D3]/25 transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4 text-[#F27D26]" />
                  <span>{t.footer.orgLinks.volunteerApp}</span>
                </button>
              </div>
            </aside>

            {/* Social Media Excerpts */}
            {post.socialExcerpts && (
              <section className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A5A40]">
                  {t.modals.articleReader.shareCommunityTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      ['facebook', 'Facebook', post.socialExcerpts.facebook],
                      ['linkedin', 'LinkedIn', post.socialExcerpts.linkedin],
                      ['twitter', 'X / Twitter', post.socialExcerpts.twitter],
                      ['instagram', 'Instagram', post.socialExcerpts.instagram]
                    ] as const
                  ).map(([key, label, excerpt]) => (
                    <div
                      key={key}
                      className="bg-[#F5F2EA] border border-[#E6E2D3] rounded-xl p-3.5 space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1A3020]">
                            {label}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(key, excerpt)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F27D26] hover:underline cursor-pointer"
                          >
                            {copiedPlatform === key ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>{t.modals.articleReader.copied}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>{t.modals.articleReader.copyPost}</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-[#5A5A40] leading-relaxed line-clamp-3">
                          {excerpt}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* 3 Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="max-w-3xl mx-auto pt-6 border-t border-[#E6E2D3] space-y-4">
              <h3
                className="text-lg font-semibold text-[#1A3020]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {t.modals.articleReader.continueReading}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedPosts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectPost(rel)}
                    className="text-start bg-[#F5F2EA] hover:bg-[#EFECE1] border border-[#E6E2D3] rounded-xl overflow-hidden transition-colors flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#E6E2D3]">
                        <img
                          src={rel.featuredImage}
                          alt={rel.imageAltText || rel.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3.5 space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#F27D26]">
                          {rel.category} · {rel.readingTime || '9 min'}
                        </p>
                        <h4 className="text-xs font-bold text-[#1A3020] leading-snug line-clamp-2 group-hover:text-[#F27D26] transition-colors">
                          {rel.title}
                        </h4>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3 text-[11px] font-semibold text-[#1A3020] flex items-center gap-1">
                      <span>{t.common.readFullReport}</span>
                      <ChevronRight className="w-3 h-3 text-[#F27D26] rtl:rotate-180" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

