import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Upload,
  Plus,
  Trash2,
  Sparkles,
  Globe,
  X,
  Image as ImageIcon,
  ShieldCheck
} from 'lucide-react';
import { ArticleSection, BlogPost, Story } from '../../types';
import { ARTICLE_IMAGES } from '../../data/articleImages';
import { EDITORIAL_CATEGORIES, hydrateArticleContentText } from '../../data/editorialArticles';
import { countArticleWords } from '../../lib/articleFormats';
import { saveBlogPost, saveStory, uploadProjectOrArticleImage } from '../../lib/storage';

interface SeoArticleComposerProps {
  editingPost: BlogPost | null;
  allPosts: BlogPost[];
  onCancel: () => void;
  onSaved: (savedPost: BlogPost, savedId: string, alsoStory: boolean) => Promise<void>;
}

interface EditableSectionDraft {
  id: string;
  heading: string;
  subheading: string;
  bodyText: string;
}

const slugifyHeadline = (input: string): string =>
  input
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);

const DEFAULT_SAFEGUARDING_NOTICE =
  "Child Safeguarding Charter: Names and identifying details of vulnerable minors are protected in compliance with Albernath Children's Foundation policies (Reg. No. 80034605161571).";

const createDefaultSections = (): EditableSectionDraft[] => [
  {
    id: 'field-context',
    heading: 'Field Context & Community Reality',
    subheading: 'On-the-Ground Needs Assessment',
    bodyText: ''
  },
  {
    id: 'foundation-intervention',
    heading: 'Albernath Intervention & Local Stewardship',
    subheading: 'Community-Led Implementation',
    bodyText: ''
  },
  {
    id: 'outcomes-safeguarding',
    heading: 'Measurable Outcomes & Child Safeguarding Commitment',
    subheading: 'Long-Term Accountability Across Uganda',
    bodyText: ''
  }
];

export const SeoArticleComposer: React.FC<SeoArticleComposerProps> = ({
  editingPost,
  allPosts,
  onCancel,
  onSaved
}) => {
  const isEditing = Boolean(editingPost);

  const [title, setTitle] = useState(editingPost?.title || '');
  const [slug, setSlug] = useState(editingPost?.slug || '');
  const [slugLockedManual, setSlugLockedManual] = useState(Boolean(editingPost?.slug));
  const [category, setCategory] = useState(editingPost?.category || EDITORIAL_CATEGORIES[0]);
  const [author, setAuthor] = useState(
    editingPost?.author || 'Albernath Field Communications Team'
  );
  const [location, setLocation] = useState(editingPost?.location || 'Lubowa, Kampala, Uganda');
  const [isPublished, setIsPublished] = useState(editingPost?.isPublished !== false);
  const [alsoFeatureInStories, setAlsoFeatureInStories] = useState(!editingPost);

  // Featured Photography
  const [featuredImage, setFeaturedImage] = useState(
    editingPost?.featuredImage || ARTICLE_IMAGES.lubowaCommunity
  );
  const [imageAltText, setImageAltText] = useState(editingPost?.imageAltText || '');
  const [featuredImagePrompt, setFeaturedImagePrompt] = useState(
    editingPost?.featuredImagePrompt || ''
  );
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoNotice, setPhotoNotice] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Editorial Narrative
  const [summary, setSummary] = useState(editingPost?.summary || '');
  const [featuredQuote, setFeaturedQuote] = useState(editingPost?.featuredQuote || '');
  const [sections, setSections] = useState<EditableSectionDraft[]>(() => {
    if (editingPost?.sections && editingPost.sections.length > 0) {
      return editingPost.sections.map((s) => ({
        id: s.id,
        heading: s.heading,
        subheading: s.subheading || '',
        bodyText: (s.paragraphs || []).join('\n\n')
      }));
    }
    if (editingPost?.content) {
      return [
        {
          id: 'article-body',
          heading: editingPost.title || 'Field Report Narrative',
          subheading: editingPost.category,
          bodyText: editingPost.content
        }
      ];
    }
    return createDefaultSections();
  });

  // On-Page SEO Fields
  const [seoTitle, setSeoTitle] = useState(editingPost?.seoTitle || '');
  const [metaDescription, setMetaDescription] = useState(editingPost?.metaDescription || '');
  const [focusKeywordsInput, setFocusKeywordsInput] = useState(
    (editingPost?.focusKeywords || []).join(', ')
  );
  const [tagsInput, setTagsInput] = useState((editingPost?.tags || []).join(', '));

  // Outcomes, CTA & Safeguarding
  const [impactOutcome, setImpactOutcome] = useState(editingPost?.impactOutcome || '');
  const [safeguardingNotice, setSafeguardingNotice] = useState(
    editingPost?.safeguardingNotice || DEFAULT_SAFEGUARDING_NOTICE
  );
  const [donateCategory, setDonateCategory] = useState(
    editingPost?.donateCategory || editingPost?.category || 'Education Support'
  );
  const [ctaHeadline, setCtaHeadline] = useState(
    editingPost?.ctaHeadline || 'Support Children & Families Across Uganda'
  );
  const [ctaBody, setCtaBody] = useState(
    editingPost?.ctaBody ||
      "Every verified gift directly powers classrooms, safe water boreholes, child protection, and nutrition programs under Albernath Children's Foundation (Reg. No. 80034605161571)."
  );

  // Social Excerpts
  const [socialFacebook, setSocialFacebook] = useState(
    editingPost?.socialExcerpts?.facebook || ''
  );
  const [socialLinkedIn, setSocialLinkedIn] = useState(
    editingPost?.socialExcerpts?.linkedin || ''
  );
  const [socialTwitter, setSocialTwitter] = useState(
    editingPost?.socialExcerpts?.twitter || ''
  );
  const [socialInstagram, setSocialInstagram] = useState(
    editingPost?.socialExcerpts?.instagram || ''
  );

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugLockedManual) {
      setSlug(slugifyHeadline(val));
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoNotice(null);
    setUploadingPhoto(true);
    const res = await uploadProjectOrArticleImage(file, 'articles');
    setUploadingPhoto(false);
    if (!res.ok || !res.url) {
      setPhotoError(res.error || 'Could not process image upload.');
      return;
    }
    setFeaturedImage(res.url);
    setPhotoNotice(res.notice || 'Photo ready.');
    if (!imageAltText.trim() && title.trim()) {
      setImageAltText(`${title.trim()} — documentary field photograph in ${location}`);
    }
  };

  const addSection = () => {
    const nextIndex = sections.length + 1;
    setSections((prev) => [
      ...prev,
      {
        id: `section-${nextIndex}-${Date.now().toString().slice(-4)}`,
        heading: '',
        subheading: '',
        bodyText: ''
      }
    ]);
  };

  const updateSection = (
    idx: number,
    field: keyof EditableSectionDraft,
    value: string
  ) => {
    setSections((prev) =>
      prev.map((sec, i) => {
        if (i !== idx) return sec;
        const updated = { ...sec, [field]: value };
        if (field === 'heading' && !isEditing) {
          const autoId = slugifyHeadline(value);
          if (autoId) updated.id = autoId;
        }
        return updated;
      })
    );
  };

  const removeSection = (idx: number) => {
    if (sections.length <= 1) return;
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const parsedSections: ArticleSection[] = useMemo(() => {
    return sections
      .map((sec, idx) => {
        const cleanHeading = sec.heading.trim();
        const paragraphs = sec.bodyText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);
        return {
          id: slugifyHeadline(cleanHeading) || sec.id || `section-${idx + 1}`,
          heading: cleanHeading || `Section ${idx + 1}`,
          subheading: sec.subheading.trim() || undefined,
          paragraphs
        };
      })
      .filter((sec) => sec.paragraphs.length > 0 || sec.heading.length > 0);
  }, [sections]);

  const parsedKeywords = useMemo(
    () =>
      focusKeywordsInput
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    [focusKeywordsInput]
  );

  const parsedTags = useMemo(
    () =>
      tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsInput]
  );

  const liveWordCount = useMemo(() => {
    const draftPost: BlogPost = {
      id: editingPost?.id || 'draft',
      title,
      slug,
      category,
      author,
      date: editingPost?.date || 'Today',
      featuredImage,
      metaDescription,
      summary,
      sections: parsedSections,
      content: '',
      tags: parsedTags
    };
    return countArticleWords(draftPost);
  }, [title, slug, category, author, editingPost, featuredImage, metaDescription, summary, parsedSections, parsedTags]);

  const computedReadingTime = useMemo(() => {
    const mins = Math.max(1, Math.ceil(liveWordCount / 210));
    return `${mins} min read`;
  }, [liveWordCount]);

  const effectiveSeoTitle = seoTitle.trim() || (title.trim() ? `${title.trim()} | Albernath Uganda` : '');
  const effectiveMetaDesc = metaDescription.trim() || summary.trim();
  const primaryKeyword = (parsedKeywords[0] || '').toLowerCase();

  const seoChecklist = useMemo(() => {
    const cleanSlug = slug.trim();
    const sectionsWithBody = parsedSections.filter((s) => s.paragraphs.length > 0);
    return [
      {
        label: 'Editorial headline provided',
        passed: title.trim().length >= 12
      },
      {
        label: 'Clean, descriptive URL slug',
        passed: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)
      },
      {
        label: `SEO Title length optimal (40–65 chars · currently ${effectiveSeoTitle.length})`,
        passed: effectiveSeoTitle.length >= 40 && effectiveSeoTitle.length <= 65
      },
      {
        label: `Meta description length optimal (120–160 chars · currently ${effectiveMetaDesc.length})`,
        passed: effectiveMetaDesc.length >= 120 && effectiveMetaDesc.length <= 160
      },
      {
        label: 'At least one focus keyword set & used in SEO Title or Summary',
        passed:
          Boolean(primaryKeyword) &&
          (effectiveSeoTitle.toLowerCase().includes(primaryKeyword) ||
            summary.toLowerCase().includes(primaryKeyword) ||
            title.toLowerCase().includes(primaryKeyword))
      },
      {
        label: 'Featured photograph & descriptive Image Alt Text set',
        passed: Boolean(featuredImage.trim()) && imageAltText.trim().length >= 10
      },
      {
        label: `Structured H2 hierarchy (at least 2 sections with prose · currently ${sectionsWithBody.length})`,
        passed: sectionsWithBody.length >= 2
      }
    ];
  }, [
    title,
    slug,
    effectiveSeoTitle,
    effectiveMetaDesc,
    primaryKeyword,
    summary,
    featuredImage,
    imageAltText,
    parsedSections
  ]);

  const handleAutoFillSeoAndSocial = () => {
    const cleanTitle = title.trim() || 'Community Child Protection Report in Uganda';
    const cleanLoc = location.trim() || 'Uganda';
    const cleanSummary =
      summary.trim() ||
      `How Albernath Children's Foundation partners with local communities in ${cleanLoc} to strengthen ${category.toLowerCase()}.`;

    if (!seoTitle.trim()) {
      const candidate = `${cleanTitle} | Albernath`;
      setSeoTitle(candidate.length <= 62 ? candidate : cleanTitle.slice(0, 60));
    }

    if (!metaDescription.trim()) {
      const candidateMeta = cleanSummary.slice(0, 158);
      setMetaDescription(candidateMeta);
    }

    if (!imageAltText.trim()) {
      setImageAltText(
        `${cleanTitle} — documentary community photograph in ${cleanLoc}`
      );
    }

    if (!focusKeywordsInput.trim()) {
      setFocusKeywordsInput(
        `${category.toLowerCase()} uganda, albernath childrens foundation, ${cleanLoc.toLowerCase()}`
      );
    }

    if (!tagsInput.trim()) {
      setTagsInput(`${category}, Uganda, Child Welfare, ${cleanLoc.split(',')[0].trim()}`);
    }

    const articleUrl = `https://albernathchildrensfoundation.org/news-stories/${slug || slugifyHeadline(cleanTitle)}`;
    if (!socialFacebook.trim()) {
      setSocialFacebook(
        `${cleanTitle}\n\n${cleanSummary}\n\nRead the full Uganda field dispatch: ${articleUrl}`
      );
    }
    if (!socialLinkedIn.trim()) {
      setSocialLinkedIn(
        `New Field Report (${cleanLoc}): ${cleanTitle}. ${cleanSummary} Transparency & safeguarding verified under Uganda NGO Reg. No. 80034605161571. ${articleUrl}`
      );
    }
    if (!socialTwitter.trim()) {
      const shortLine = `${cleanTitle} (${cleanLoc}) — ${cleanSummary.slice(0, 110)}...`;
      setSocialTwitter(`${shortLine} #Uganda #ChildProtection ${articleUrl}`.slice(0, 275));
    }
    if (!socialInstagram.trim()) {
      setSocialInstagram(
        `${cleanTitle}\n\n${cleanSummary}\n\nLink in bio to read the full report from ${cleanLoc}. #AlbernathFoundation #Uganda #ChildWelfare #HumanitarianImpact`
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);

    const cleanTitle = title.trim();
    const cleanSlug = (slug.trim() || slugifyHeadline(cleanTitle)).replace(/^-+|-+$/g, '');
    const cleanSummary = summary.trim();
    const nonEmptySections = parsedSections.filter((s) => s.paragraphs.length > 0);

    if (!cleanTitle || !cleanSlug || !cleanSummary) {
      setSaveError('Headline, URL slug, and lead summary are required.');
      return;
    }

    if (nonEmptySections.length === 0) {
      setSaveError('Please add body prose to at least one structured section.');
      return;
    }

    const duplicateSlug = allPosts.find(
      (p) => p.slug === cleanSlug && p.id !== editingPost?.id
    );
    if (duplicateSlug) {
      setSaveError(
        `Another article already uses the slug "${cleanSlug}". Please adjust the URL slug slightly.`
      );
      return;
    }

    const displayDate =
      editingPost?.date ||
      new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric'
      });

    const relatedIds = editingPost?.relatedArticleIds?.length
      ? editingPost.relatedArticleIds
      : allPosts
          .filter((p) => p.id !== editingPost?.id)
          .slice(0, 3)
          .map((p) => p.id);

    const draftPost: BlogPost = {
      id: editingPost?.id || `acf-custom-${Date.now()}`,
      title: cleanTitle,
      slug: cleanSlug,
      category,
      author: author.trim() || 'Albernath Field Communications Team',
      date: displayDate,
      featuredImage: featuredImage.trim() || ARTICLE_IMAGES.lubowaCommunity,
      featuredImagePrompt: featuredImagePrompt.trim() || undefined,
      imageAltText: imageAltText.trim() || cleanTitle,
      seoTitle: effectiveSeoTitle || cleanTitle,
      metaDescription: effectiveMetaDesc || cleanSummary,
      focusKeywords: parsedKeywords.length > 0 ? parsedKeywords : [category, 'Uganda'],
      summary: cleanSummary,
      featuredQuote: featuredQuote.trim() || undefined,
      pullQuotes: editingPost?.pullQuotes || [],
      sections: nonEmptySections,
      content: '',
      tags: parsedTags.length > 0 ? parsedTags : [category, 'Uganda'],
      readingTime: computedReadingTime,
      location: location.trim() || 'Uganda',
      donateCategory: donateCategory.trim() || category,
      ctaHeadline: ctaHeadline.trim() || undefined,
      ctaBody: ctaBody.trim() || undefined,
      safeguardingNotice: safeguardingNotice.trim() || DEFAULT_SAFEGUARDING_NOTICE,
      impactOutcome: impactOutcome.trim() || undefined,
      relatedArticleIds: relatedIds,
      socialExcerpts: {
        facebook:
          socialFacebook.trim() ||
          `${cleanTitle} — ${cleanSummary}`,
        linkedin:
          socialLinkedIn.trim() ||
          `${cleanTitle} (${location.trim() || 'Uganda'}). ${cleanSummary}`,
        twitter:
          socialTwitter.trim() ||
          `${cleanTitle.slice(0, 180)} #AlbernathFoundation #Uganda`,
        instagram:
          socialInstagram.trim() ||
          `${cleanTitle}\n\n${cleanSummary} #Uganda #ChildProtection`
      },
      isPublished
    };

    draftPost.content = hydrateArticleContentText(draftPost);

    setSaving(true);
    const res = await saveBlogPost(draftPost);
    if (!res.ok) {
      setSaving(false);
      setSaveError(res.error || 'Could not save article to Supabase.');
      return;
    }

    const finalId = res.savedId || draftPost.id;
    const savedPost: BlogPost = { ...draftPost, id: finalId };

    if (alsoFeatureInStories) {
      const leadParagraphs = nonEmptySections
        .flatMap((s) => s.paragraphs.slice(0, 1))
        .slice(0, 4);
      const linkedStory: Story = {
        id: `story-${finalId}`,
        title: savedPost.title,
        slug: savedPost.slug,
        category: savedPost.category,
        location: savedPost.location || 'Uganda',
        date: savedPost.date,
        author: savedPost.author,
        featuredImage: savedPost.featuredImage,
        imageAltText: savedPost.imageAltText,
        summary: savedPost.summary,
        content: leadParagraphs.length > 0 ? leadParagraphs : [savedPost.summary],
        fullStory: savedPost.content,
        impactOutcome:
          savedPost.impactOutcome ||
          'Verified field report published under Albernath safeguarding protocols.',
        safeguardingNotice: savedPost.safeguardingNotice || DEFAULT_SAFEGUARDING_NOTICE,
        linkedArticleId: finalId,
        isPublished: savedPost.isPublished !== false
      };
      await saveStory(linkedStory);
    }

    setSaving(false);
    await onSaved(savedPost, finalId, alsoFeatureInStories);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#F5F2EA] p-5 sm:p-7 rounded-2xl border border-[#E6E2D3] space-y-6"
    >
      {/* Composer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E6E2D3]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#F27D26]">
            {isEditing ? 'Edit Existing Article & SEO' : 'New SEO-Optimized Field Article'}
          </span>
          <h3 className="text-base font-bold text-[#1A3020]">
            {isEditing ? editingPost?.title : 'Compose Long-Form Uganda Field Report'}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-[#5A5A40] tabular-nums px-2.5 py-1 bg-[#FDFCF8] border border-[#E6E2D3] rounded-lg">
            {liveWordCount.toLocaleString()} words · {computedReadingTime}
          </span>
          <button
            type="button"
            onClick={handleAutoFillSeoAndSocial}
            className="px-3 py-1.5 bg-[#FDFCF8] hover:bg-[#E6E2D3] border border-[#E6E2D3] text-[#1A3020] text-xs font-bold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            title="Auto-populate blank SEO title, meta description, alt text, and social excerpts"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F27D26]" />
            <span>Auto-Fill SEO</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 text-[#5A5A40] hover:text-[#1A3020] cursor-pointer"
            aria-label="Close composer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {saveError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* 1. Headline, Slug & Taxonomy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            Article Headline (H1) *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g. Clean Borehole Water Transforms School Attendance in Wakiso District"
            className="w-full px-3.5 py-2.5 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-[#1A3020]">URL Slug *</label>
            <button
              type="button"
              onClick={() => {
                setSlugLockedManual(false);
                setSlug(slugifyHeadline(title));
              }}
              className="text-[11px] font-semibold text-[#F27D26] hover:underline cursor-pointer"
            >
              Regenerate from Title
            </button>
          </div>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugLockedManual(true);
              setSlug(slugifyHeadline(e.target.value));
            }}
            placeholder="clean-borehole-water-wakiso-district"
            className="w-full px-3.5 py-2 text-xs font-mono bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            Editorial Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          >
            {EDITORIAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1">Author / Byline *</label>
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            District / Field Location *
          </label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Wakiso District, Uganda"
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>
      </div>

      {/* 2. Featured Photo Upload + Alt Text */}
      <div className="bg-[#FDFCF8] p-4 rounded-xl border border-[#E6E2D3] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-[#1A3020] flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-[#F27D26]" />
              <span>Featured Documentary Photograph &amp; Image SEO</span>
            </h4>
            <p className="text-[11px] text-[#5A5A40]">
              Upload JPG, PNG, or WebP (max 8 MB) directly from your device or specify a verified URL.
            </p>
          </div>

          <label className="px-3.5 py-2 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="w-3.5 h-3.5 text-[#F27D26]" />
            <span>{uploadingPhoto ? 'Uploading...' : 'Upload Article Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              disabled={uploadingPhoto}
              className="hidden"
            />
          </label>
        </div>

        {photoError && (
          <p className="text-xs font-semibold text-rose-700">{photoError}</p>
        )}
        {photoNotice && (
          <p className="text-[11px] font-medium text-[#1A3020]">{photoNotice}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-4 aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2D3] bg-[#F5F2EA]">
            <img
              src={featuredImage || ARTICLE_IMAGES.lubowaCommunity}
              alt={imageAltText || title || 'Article preview'}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:col-span-8 space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                SEO Image Alt Text (Accessibility &amp; Google Images) *
              </label>
              <input
                type="text"
                required
                value={imageAltText}
                onChange={(e) => setImageAltText(e.target.value)}
                placeholder="Describe the scene accurately with location and non-identifying context..."
                className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                Image URL / Uploaded Source
              </label>
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                Optional Documentary Photo Prompt / Archival Note
              </label>
              <input
                type="text"
                value={featuredImagePrompt}
                onChange={(e) => setFeaturedImagePrompt(e.target.value)}
                placeholder="Editorial context or documentary caption reference..."
                className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Lead Summary & Structured Narrative Sections */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1A3020] mb-1">
              Lead Summary / Excerpt *
            </label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise 1–3 sentence overview shown on cards and below the article headline..."
              className="w-full px-3.5 py-2.5 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1A3020] mb-1">
              Optional Featured Quote (Editorial Callout)
            </label>
            <textarea
              rows={3}
              value={featuredQuote}
              onChange={(e) => setFeaturedQuote(e.target.value)}
              placeholder="A dignified community or educator quote highlighted below the lead photograph..."
              className="w-full px-3.5 py-2.5 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[#1A3020]">
                Structured Article Sections (Powers Table of Contents, H2/H3 Hierarchy &amp; Exports)
              </h4>
              <p className="text-[11px] text-[#5A5A40]">
                Separate multiple paragraphs inside a section with a blank line.
              </p>
            </div>
            <button
              type="button"
              onClick={addSection}
              className="px-3 py-1.5 bg-[#1A3020] hover:bg-[#24422c] text-[#FDFCF8] text-xs font-bold rounded-lg inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Section</span>
            </button>
          </div>

          <div className="space-y-3">
            {sections.map((sec, idx) => (
              <div
                key={`${sec.id}-${idx}`}
                className="bg-[#FDFCF8] p-4 rounded-xl border border-[#E6E2D3] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase text-[#F27D26] tabular-nums">
                    Section {String(idx + 1).padStart(2, '0')}
                  </span>
                  {sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSection(idx)}
                      className="text-rose-600 hover:text-rose-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                      Section Heading (H2) *
                    </label>
                    <input
                      type="text"
                      required
                      value={sec.heading}
                      onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                      placeholder="e.g. Restoring Safe Classroom Access"
                      className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                      Optional Subheading (H3)
                    </label>
                    <input
                      type="text"
                      value={sec.subheading}
                      onChange={(e) => updateSection(idx, 'subheading', e.target.value)}
                      placeholder="e.g. Parent-Teacher Committee Coordination"
                      className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                    Section Prose *
                  </label>
                  <textarea
                    rows={4}
                    value={sec.bodyText}
                    onChange={(e) => updateSection(idx, 'bodyText', e.target.value)}
                    placeholder="Write detailed, dignified reporting grounded in Uganda field realities..."
                    className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden leading-relaxed"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. On-Page SEO Optimizer & Live Google SERP Preview */}
      <div className="bg-[#FDFCF8] p-4 sm:p-5 rounded-xl border border-[#E6E2D3] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E2D3]">
          <h4 className="text-xs font-bold text-[#1A3020] flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-[#F27D26]" />
            <span>On-Page SEO Metadata, Keywords &amp; Search Snippet Preview</span>
          </h4>
          <span className="text-[11px] font-mono text-[#5A5A40] tabular-nums">
            {seoChecklist.filter((c) => c.passed).length} of {seoChecklist.length} SEO checks met
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-[#1A3020]">
                  SEO Meta Title (&lt;title&gt;)
                </label>
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    effectiveSeoTitle.length > 65 ? 'text-amber-700 font-bold' : 'text-[#5A5A40]'
                  }`}
                >
                  {effectiveSeoTitle.length} / 60 chars
                </span>
              </div>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Aim for 45–60 characters including primary Uganda keyword..."
                className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-[#1A3020]">
                  SEO Meta Description
                </label>
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    effectiveMetaDesc.length > 165 ? 'text-amber-700 font-bold' : 'text-[#5A5A40]'
                  }`}
                >
                  {effectiveMetaDesc.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Compelling 120–160 character search summary with clear call to learn or support..."
                className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                  Focus Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={focusKeywordsInput}
                  onChange={(e) => setFocusKeywordsInput(e.target.value)}
                  placeholder="clean water wakiso, uganda school attendance"
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
                  Topic Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="WASH, Education, Wakiso, Child Welfare"
                  className="w-full px-3 py-2 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            {/* Live Search Result Preview */}
            <div className="bg-[#F5F2EA] p-3.5 rounded-xl border border-[#E6E2D3] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A40]">
                Live Search Engine Preview
              </span>
              <div className="text-[11px] text-[#1A3020] font-mono truncate">
                https://albernathchildrensfoundation.org/news-stories/{slug || 'article-slug'}
              </div>
              <div className="text-sm font-semibold text-[#1a0dab] leading-snug line-clamp-1">
                {effectiveSeoTitle || 'Your SEO Meta Title Will Appear Here'}
              </div>
              <p className="text-xs text-[#5A5A40] leading-relaxed line-clamp-2">
                {effectiveMetaDesc ||
                  'Your concise 120–160 character meta description will summarize this field report on Google search results.'}
              </p>
            </div>

            {/* Factual SEO Checklist */}
            <ul className="space-y-1.5 text-[11px]">
              {seoChecklist.map((item) => (
                <li
                  key={item.label}
                  className={`flex items-start gap-2 ${
                    item.passed ? 'text-[#1A3020]' : 'text-[#5A5A40]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      item.passed ? 'text-emerald-700' : 'text-[#E6E2D3]'
                    }`}
                  />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Impact Outcome, Safeguarding, CTA & Social Excerpts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            Verified Field Outcome (Callout Box)
          </label>
          <input
            type="text"
            value={impactOutcome}
            onChange={(e) => setImpactOutcome(e.target.value)}
            placeholder="e.g. 320 learners gained reliable clean drinking water and classroom hygiene kits."
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F27D26]" />
            <span>Child Safeguarding Notice</span>
          </label>
          <input
            type="text"
            value={safeguardingNotice}
            onChange={(e) => setSafeguardingNotice(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            Linked Donation Appeal Category
          </label>
          <input
            type="text"
            value={donateCategory}
            onChange={(e) => setDonateCategory(e.target.value)}
            placeholder="Education Support"
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            Article Bottom CTA Headline
          </label>
          <input
            type="text"
            value={ctaHeadline}
            onChange={(e) => setCtaHeadline(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-[#1A3020] mb-1">
            Article Bottom CTA Description
          </label>
          <textarea
            rows={2}
            value={ctaBody}
            onChange={(e) => setCtaBody(e.target.value)}
            className="w-full px-3.5 py-2 text-xs bg-[#FDFCF8] border border-[#E6E2D3] text-[#1A3020] rounded-xl focus:ring-2 focus:ring-[#F27D26] focus:outline-hidden"
          />
        </div>
      </div>

      {/* Optional Social Excerpts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FDFCF8] p-4 rounded-xl border border-[#E6E2D3]">
        <div>
          <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
            Facebook Share Copy
          </label>
          <textarea
            rows={2}
            value={socialFacebook}
            onChange={(e) => setSocialFacebook(e.target.value)}
            placeholder="Optional or click Auto-Fill SEO above..."
            className="w-full px-3 py-1.5 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
            LinkedIn Share Copy
          </label>
          <textarea
            rows={2}
            value={socialLinkedIn}
            onChange={(e) => setSocialLinkedIn(e.target.value)}
            placeholder="Optional or click Auto-Fill SEO above..."
            className="w-full px-3 py-1.5 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
            X / Twitter Share Copy
          </label>
          <textarea
            rows={2}
            value={socialTwitter}
            onChange={(e) => setSocialTwitter(e.target.value)}
            placeholder="Optional or click Auto-Fill SEO above..."
            className="w-full px-3 py-1.5 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[#1A3020] mb-1">
            Instagram Caption Copy
          </label>
          <textarea
            rows={2}
            value={socialInstagram}
            onChange={(e) => setSocialInstagram(e.target.value)}
            placeholder="Optional or click Auto-Fill SEO above..."
            className="w-full px-3 py-1.5 text-xs bg-[#F5F2EA] border border-[#E6E2D3] text-[#1A3020] rounded-lg"
          />
        </div>
      </div>

      {/* Publishing Options & Submit */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E6E2D3]">
        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#1A3020]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 text-[#F27D26] rounded-sm"
            />
            <span>Publish live on News &amp; Stories</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={alsoFeatureInStories}
              onChange={(e) => setAlsoFeatureInStories(e.target.checked)}
              className="w-4 h-4 text-[#F27D26] rounded-sm"
            />
            <span>Also feature in Stories of Hope tab</span>
          </label>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-[#E6E2D3] hover:bg-[#d8d3c2] text-[#1A3020] text-xs font-semibold rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploadingPhoto}
            className="px-5 py-2.5 bg-[#1A3020] hover:bg-[#24422c] disabled:opacity-60 text-[#FDFCF8] text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap"
          >
            {saving
              ? 'Saving to Supabase...'
              : isEditing
              ? 'Update SEO Article in Supabase'
              : 'Publish SEO Article to Supabase'}
          </button>
        </div>
      </div>
    </form>
  );
};
