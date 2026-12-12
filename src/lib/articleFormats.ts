import { BlogPost } from '../types';

const SITE_BASE_URL = 'https://albernathchildrensfoundation.org';

const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const countArticleWords = (post: BlogPost): number => {
  const parts: string[] = [
    post.title || '',
    post.summary || '',
    post.featuredQuote || '',
    ...(post.pullQuotes || []),
    ...(post.sections
      ? post.sections.flatMap((s) => [s.heading, s.subheading || '', ...s.paragraphs])
      : [post.content || '']),
    post.ctaHeadline || '',
    post.ctaBody || ''
  ];
  return parts
    .join(' ')
    .replace(/[#>*_`]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
};

export const resolveRelatedPosts = (post: BlogPost, allPosts: BlogPost[]): BlogPost[] => {
  const picked: BlogPost[] = [];
  if (post.relatedArticleIds && post.relatedArticleIds.length > 0) {
    for (const rid of post.relatedArticleIds) {
      const match = allPosts.find((p) => p.id === rid && p.id !== post.id);
      if (match) picked.push(match);
    }
  }
  if (picked.length < 3) {
    for (const candidate of allPosts) {
      if (candidate.id !== post.id && !picked.some((p) => p.id === candidate.id)) {
        picked.push(candidate);
      }
      if (picked.length === 3) break;
    }
  }
  return picked.slice(0, 3);
};

export const generateBlogPostingSchema = (post: BlogPost): string => {
  const wordCount = countArticleWords(post);
  const canonicalUrl = `${SITE_BASE_URL}/news-stories/${post.slug}`;
  const parsedDate = new Date(post.date);
  const isoDate = !Number.isNaN(parsedDate.getTime())
    ? parsedDate.toISOString().split('T')[0]
    : '2026-03-01';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    },
    headline: post.seoTitle || post.title,
    description: post.metaDescription,
    image: [
      post.featuredImage.startsWith('http')
        ? post.featuredImage
        : `${SITE_BASE_URL}${post.featuredImage}`
    ],
    datePublished: isoDate,
    dateModified: isoDate,
    wordCount,
    articleSection: post.category,
    keywords: (post.focusKeywords || post.tags || []).join(', '),
    author: {
      '@type': 'Person',
      name: post.author
    },
    publisher: {
      '@type': 'NGO',
      name: "Albernath Children's Foundation",
      identifier: '80034605161571',
      url: SITE_BASE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_BASE_URL}/assets/aistudio/albernath_photo_4434a759.png`
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Lubowa, Kampala',
        addressCountry: 'UG'
      }
    }
  };

  return JSON.stringify(schema, null, 2);
};

export const generateRankMathSeo = (post: BlogPost): string => {
  const canonicalUrl = `${SITE_BASE_URL}/news-stories/${post.slug}`;
  const keywords = (post.focusKeywords && post.focusKeywords.length > 0
    ? post.focusKeywords
    : post.tags
  ).join(', ');

  return [
    `SEO Title: ${post.seoTitle || post.title}`,
    `Focus Keywords: ${keywords}`,
    `SEO Meta Description (${post.metaDescription.length} chars): ${post.metaDescription}`,
    `URL Slug: /${post.slug}`,
    `Canonical URL: ${canonicalUrl}`,
    `Category: ${post.category}`,
    `Author: ${post.author}`,
    `Publish Date: ${post.date}`,
    `Reading Time: ${post.readingTime || '9 min read'}`,
    `Word Count: ${countArticleWords(post).toLocaleString()} words`,
    `Image Alt Text: ${post.imageAltText || post.title}`,
    '',
    '--- OPEN GRAPH & SOCIAL TAGS ---',
    `<title>${post.seoTitle || post.title}</title>`,
    `<meta name="description" content="${escapeHtml(post.metaDescription)}" />`,
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${escapeHtml(post.seoTitle || post.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(post.metaDescription)}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(post.seoTitle || post.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(post.metaDescription)}" />`,
    '',
    '--- FEATURED IMAGE PROMPT ---',
    post.featuredImagePrompt || 'Authentic documentary photography in Uganda.'
  ].join('\n');
};

export const generateMarkdown = (post: BlogPost, allPosts: BlogPost[]): string => {
  const related = resolveRelatedPosts(post, allPosts);
  const tocLines = (post.sections || []).map(
    (sec, i) => `${i + 1}. [${sec.heading}](#${sec.id})`
  );

  const sectionBlocks = (post.sections || []).flatMap((sec, i) => {
    const out: string[] = [`## ${sec.heading}`];
    if (sec.subheading) out.push(`### ${sec.subheading}`);
    out.push(...sec.paragraphs);
    if (post.pullQuotes && post.pullQuotes[i]) {
      out.push(`> "${post.pullQuotes[i]}"`);
    }
    return out;
  });

  const socialBlock = post.socialExcerpts
    ? [
        '## Social Media Excerpts',
        `- **Facebook**: ${post.socialExcerpts.facebook}`,
        `- **LinkedIn**: ${post.socialExcerpts.linkedin}`,
        `- **X (Twitter)**: ${post.socialExcerpts.twitter}`,
        `- **Instagram**: ${post.socialExcerpts.instagram}`
      ]
    : [];

  return [
    '---',
    `title: "${post.title.replace(/"/g, '\\"')}"`,
    `seo_title: "${(post.seoTitle || post.title).replace(/"/g, '\\"')}"`,
    `slug: "${post.slug}"`,
    `category: "${post.category}"`,
    `author: "${post.author}"`,
    `date: "${post.date}"`,
    `reading_time: "${post.readingTime || '9 min read'}"`,
    `location: "${post.location || 'Uganda'}"`,
    `meta_description: "${post.metaDescription.replace(/"/g, '\\"')}"`,
    `focus_keywords: [${(post.focusKeywords || post.tags).map((k) => `"${k}"`).join(', ')}]`,
    `image_alt: "${(post.imageAltText || post.title).replace(/"/g, '\\"')}"`,
    '---',
    '',
    `# ${post.title}`,
    '',
    `*${post.category} · ${post.date} · ${post.readingTime || '9 min read'} · By ${post.author}*`,
    '',
    `![${post.imageAltText || post.title}](${post.featuredImage})`,
    '',
    `> "${post.featuredQuote || post.summary}"`,
    '',
    '## Table of Contents',
    ...tocLines,
    '',
    ...(sectionBlocks.length > 0 ? sectionBlocks : [post.content]),
    '',
    `## ${post.ctaHeadline || 'Stand With Children Across Uganda'}`,
    post.ctaBody ||
      "Your generosity strengthens community-led child protection, school retention, nutrition, and safe homes across Uganda under Albernath Children's Foundation (Reg. No. 80034605161571).",
    '',
    '## Related Stories & Dispatches',
    ...related.map((r) => `- [${r.title}](${SITE_BASE_URL}/news-stories/${r.slug}) (${r.category})`),
    '',
    ...socialBlock,
    '',
    `> *${post.safeguardingNotice || 'Child Safeguarding Charter: Names and identifying details of minors are protected.'}*`
  ].join('\n');
};

export const generateCompleteHtml = (post: BlogPost, allPosts: BlogPost[]): string => {
  const related = resolveRelatedPosts(post, allPosts);
  const schemaJson = generateBlogPostingSchema(post);
  const tocHtml = (post.sections || [])
    .map((sec) => `      <li><a href="#${escapeHtml(sec.id)}">${escapeHtml(sec.heading)}</a></li>`)
    .join('\n');

  const bodySectionsHtml = (post.sections || [])
    .map((sec, idx) => {
      const sub = sec.subheading ? `\n      <h3>${escapeHtml(sec.subheading)}</h3>` : '';
      const paras = sec.paragraphs
        .map((p) => `      <p>${escapeHtml(p)}</p>`)
        .join('\n');
      const pull =
        post.pullQuotes && post.pullQuotes[idx]
          ? `\n      <blockquote class="pull-quote"><p>"${escapeHtml(post.pullQuotes[idx])}"</p></blockquote>`
          : '';
      return `    <section id="${escapeHtml(sec.id)}">\n      <h2>${escapeHtml(sec.heading)}</h2>${sub}\n${paras}${pull}\n    </section>`;
    })
    .join('\n\n');

  const relatedHtml = related
    .map(
      (r) =>
        `        <li><a href="${SITE_BASE_URL}/news-stories/${escapeHtml(r.slug)}">${escapeHtml(r.title)}</a> — <span>${escapeHtml(r.category)}</span></li>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(post.seoTitle || post.title)}</title>
  <meta name="description" content="${escapeHtml(post.metaDescription)}" />
  <meta name="keywords" content="${escapeHtml((post.focusKeywords || post.tags).join(', '))}" />
  <link rel="canonical" href="${SITE_BASE_URL}/news-stories/${escapeHtml(post.slug)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(post.seoTitle || post.title)}" />
  <meta property="og:description" content="${escapeHtml(post.metaDescription)}" />
  <script type="application/ld+json">
${schemaJson}
  </script>
</head>
<body>
  <article itemscope itemtype="https://schema.org/BlogPosting">
    <header>
      <p class="article-meta">${escapeHtml(post.category)} · ${escapeHtml(post.date)} · ${escapeHtml(post.readingTime || '9 min read')} · ${escapeHtml(post.author)}</p>
      <h1 itemprop="headline">${escapeHtml(post.title)}</h1>
      <p class="lead">${escapeHtml(post.summary)}</p>
      <figure>
        <img src="${escapeHtml(post.featuredImage)}" alt="${escapeHtml(post.imageAltText || post.title)}" itemprop="image" />
        <figcaption>${escapeHtml(post.imageAltText || post.title)}</figcaption>
      </figure>
      <blockquote class="featured-quote">
        <p>"${escapeHtml(post.featuredQuote || post.summary)}"</p>
      </blockquote>
    </header>

    <nav aria-label="Table of Contents">
      <h2>In This Story</h2>
      <ol>
${tocHtml}
      </ol>
    </nav>

${bodySectionsHtml}

    <aside class="donation-cta">
      <h2>${escapeHtml(post.ctaHeadline || 'Stand With Children Across Uganda')}</h2>
      <p>${escapeHtml(post.ctaBody || "Your support helps Albernath Children's Foundation sustain community-led protection, schooling, nutrition, and family resilience.")}</p>
      <a href="${SITE_BASE_URL}/donate?fund=${encodeURIComponent(post.donateCategory || post.category)}">Donate Today</a>
    </aside>

    <aside class="related-articles">
      <h2>Related Stories &amp; Field Reports</h2>
      <ul>
${relatedHtml}
      </ul>
    </aside>

    <footer>
      <p><em>${escapeHtml(post.safeguardingNotice || 'Child Safeguarding Notice: Identifying personal details of minors are protected.')}</em></p>
      <p>Published by Albernath Children's Foundation · Lubowa, Kampala, Uganda · Registration No. 80034605161571</p>
    </footer>
  </article>
</body>
</html>`;
};

export const generateGutenbergBlocks = (post: BlogPost, allPosts: BlogPost[]): string => {
  const related = resolveRelatedPosts(post, allPosts);
  const blocks: string[] = [];

  blocks.push(
    `<!-- wp:paragraph {"className":"acf-meta"} -->\n<p>${escapeHtml(post.category)} · ${escapeHtml(post.date)} · ${escapeHtml(post.readingTime || '9 min read')} · ${escapeHtml(post.author)}</p>\n<!-- /wp:paragraph -->`
  );

  blocks.push(
    `<!-- wp:heading {"level":1} -->\n<h1>${escapeHtml(post.title)}</h1>\n<!-- /wp:heading -->`
  );

  blocks.push(
    `<!-- wp:image {"sizeSlug":"large"} -->\n<figure class="wp-block-image size-large"><img src="${escapeHtml(post.featuredImage)}" alt="${escapeHtml(post.imageAltText || post.title)}"/><figcaption>${escapeHtml(post.imageAltText || post.title)}</figcaption></figure>\n<!-- /wp:image -->`
  );

  if (post.featuredQuote) {
    blocks.push(
      `<!-- wp:quote -->\n<blockquote class="wp-block-quote"><p>${escapeHtml(post.featuredQuote)}</p><cite>${escapeHtml(post.author)}</cite></blockquote>\n<!-- /wp:quote -->`
    );
  }

  if (post.sections && post.sections.length > 0) {
    const tocList = post.sections
      .map((s) => `<li><a href="#${escapeHtml(s.id)}">${escapeHtml(s.heading)}</a></li>`)
      .join('');
    blocks.push(
      `<!-- wp:heading {"level":2} -->\n<h2>Table of Contents</h2>\n<!-- /wp:heading -->\n<!-- wp:list {"ordered":true} -->\n<ol>${tocList}</ol>\n<!-- /wp:list -->`
    );

    post.sections.forEach((sec, idx) => {
      blocks.push(
        `<!-- wp:heading {"level":2,"anchor":"${escapeHtml(sec.id)}"} -->\n<h2 id="${escapeHtml(sec.id)}">${escapeHtml(sec.heading)}</h2>\n<!-- /wp:heading -->`
      );
      if (sec.subheading) {
        blocks.push(
          `<!-- wp:heading {"level":3} -->\n<h3>${escapeHtml(sec.subheading)}</h3>\n<!-- /wp:heading -->`
        );
      }
      sec.paragraphs.forEach((p) => {
        blocks.push(`<!-- wp:paragraph -->\n<p>${escapeHtml(p)}</p>\n<!-- /wp:paragraph -->`);
      });
      if (post.pullQuotes && post.pullQuotes[idx]) {
        blocks.push(
          `<!-- wp:pullquote -->\n<figure class="wp-block-pullquote"><blockquote><p>${escapeHtml(post.pullQuotes[idx])}</p></blockquote></figure>\n<!-- /wp:pullquote -->`
        );
      }
    });
  }

  blocks.push(
    `<!-- wp:heading {"level":2} -->\n<h2>${escapeHtml(post.ctaHeadline || 'Support This Work in Uganda')}</h2>\n<!-- /wp:heading -->\n<!-- wp:paragraph -->\n<p>${escapeHtml(post.ctaBody || "Stand alongside vulnerable children and guardians across Uganda with Albernath Children's Foundation.")}</p>\n<!-- /wp:paragraph -->\n<!-- wp:buttons -->\n<div class="wp-block-buttons"><!-- wp:button {"backgroundColor":"vivid-orange"} --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="${SITE_BASE_URL}/donate">Donate to ${escapeHtml(post.donateCategory || post.category)}</a></div><!-- /wp:button --></div>\n<!-- /wp:buttons -->`
  );

  const relatedItems = related
    .map(
      (r) =>
        `<li><a href="${SITE_BASE_URL}/news-stories/${escapeHtml(r.slug)}">${escapeHtml(r.title)}</a></li>`
    )
    .join('');

  blocks.push(
    `<!-- wp:heading {"level":2} -->\n<h2>Related Articles</h2>\n<!-- /wp:heading -->\n<!-- wp:list -->\n<ul>${relatedItems}</ul>\n<!-- /wp:list -->`
  );

  return blocks.join('\n\n');
};
