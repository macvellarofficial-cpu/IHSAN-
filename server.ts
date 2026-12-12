import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express, { type Request, type Response, type NextFunction } from 'express';
import {
  buildSeoHeadTags,
  buildSitemapXml,
  getLocaleMeta,
  normalizeBaseUrl,
  parseLocalizedPath
} from './src/i18n/seoConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_COMPILED_ENTRY = path.basename(__filename) === 'server.js';
const IS_PROD = process.env.NODE_ENV === 'production' || IS_COMPILED_ENTRY;
const CANONICAL_DOMAIN = 'albernathchildrensfoundation.org';
const CANONICAL_BASE_URL = `https://${CANONICAL_DOMAIN}`;

function getHeaderHost(req: Request): string {
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host || '';
  const firstHost = Array.isArray(rawHost) ? rawHost[0] : rawHost.split(',')[0];
  return firstHost.trim().toLowerCase().replace(/:\d+$/, '');
}

function getHeaderProto(req: Request): string {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const rawProto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : (forwardedProto || req.protocol || 'http').split(',')[0];
  return rawProto.trim().toLowerCase();
}

function getRequestBaseUrl(req: Request): string {
  const hostname = getHeaderHost(req);
  if (hostname === CANONICAL_DOMAIN || hostname === `www.${CANONICAL_DOMAIN}`) {
    return CANONICAL_BASE_URL;
  }
  const configured = process.env.APP_URL || process.env.VITE_SITE_URL;
  if (configured) {
    return normalizeBaseUrl(configured);
  }
  const proto = getHeaderProto(req) || 'http';
  const rawHost = req.headers['x-forwarded-host'] || req.headers.host || `127.0.0.1:${PORT}`;
  const cleanHost = (Array.isArray(rawHost) ? rawHost[0] : rawHost.split(',')[0]).trim();
  return normalizeBaseUrl(`${proto}://${cleanHost}`);
}

interface ArticleSeoMeta {
  slug: string;
  title?: string;
  seoTitle?: string;
  summary?: string;
  metaDescription?: string;
  featuredImage?: string;
}

function readStaticArticleMeta(): ArticleSeoMeta[] {
  const files = ['articlesPart1.ts', 'articlesPart2.ts', 'articlesPart3.ts'];
  const items: ArticleSeoMeta[] = [];

  for (const fileName of files) {
    const filePath = path.resolve(__dirname, 'src/data', fileName);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf-8');
    const slugRegex = /slug:\s*['"]([^'"]+)['"]/g;
    let match: RegExpExecArray | null;
    while ((match = slugRegex.exec(raw)) !== null) {
      items.push({ slug: match[1] });
    }
  }

  return items;
}

const STATIC_ARTICLE_META = readStaticArticleMeta();

let cachedSupabaseArticles: { fetchedAt: number; items: ArticleSeoMeta[] } = {
  fetchedAt: 0,
  items: []
};

async function getPublishedArticleMeta(): Promise<ArticleSeoMeta[]> {
  const now = Date.now();
  if (now - cachedSupabaseArticles.fetchedAt < 60_000 && cachedSupabaseArticles.items.length > 0) {
    return mergeArticles(STATIC_ARTICLE_META, cachedSupabaseArticles.items);
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return STATIC_ARTICLE_META;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/blog_posts?select=slug,title,seo_title,summary,meta_description,featured_image&is_published=eq.true`;
    const resp = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      },
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (resp.ok) {
      const rows = (await resp.json()) as Array<{
        slug?: string;
        title?: string;
        seo_title?: string;
        summary?: string;
        meta_description?: string;
        featured_image?: string;
      }>;
      const mapped: ArticleSeoMeta[] = rows
        .filter((r) => Boolean(r.slug))
        .map((r) => ({
          slug: String(r.slug),
          title: r.title,
          seoTitle: r.seo_title,
          summary: r.summary,
          metaDescription: r.meta_description,
          featuredImage: r.featured_image
        }));
      cachedSupabaseArticles = { fetchedAt: now, items: mapped };
      return mergeArticles(STATIC_ARTICLE_META, mapped);
    }
  } catch {
    // Fall back silently to static editorial articles
  }

  return mergeArticles(STATIC_ARTICLE_META, cachedSupabaseArticles.items);
}

function mergeArticles(base: ArticleSeoMeta[], dynamicItems: ArticleSeoMeta[]): ArticleSeoMeta[] {
  const map = new Map<string, ArticleSeoMeta>();
  for (const item of base) {
    if (item.slug) map.set(item.slug, item);
  }
  for (const item of dynamicItems) {
    if (item.slug) map.set(item.slug, { ...map.get(item.slug), ...item });
  }
  return Array.from(map.values());
}

function isStaticAssetPath(urlPath: string): boolean {
  if (
    urlPath.startsWith('/assets/') ||
    urlPath.startsWith('/@') ||
    urlPath.startsWith('/src/') ||
    urlPath.startsWith('/node_modules/')
  ) {
    return true;
  }
  return /\.(js|mjs|css|png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|ttf|eot|json|map|txt|xml)$/i.test(
    urlPath
  );
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  // Permanent 301 canonical redirect: www or HTTP on production domain -> https://albernathchildrensfoundation.org
  app.use((req: Request, res: Response, next: NextFunction) => {
    const hostname = getHeaderHost(req);
    const proto = getHeaderProto(req);
    const isApexHost = hostname === CANONICAL_DOMAIN;
    const isWwwHost = hostname === `www.${CANONICAL_DOMAIN}`;

    if (isWwwHost || (IS_PROD && isApexHost && proto === 'http')) {
      return res.redirect(301, `${CANONICAL_BASE_URL}${req.originalUrl || '/'}`);
    }
    return next();
  });

  // Response compression & defensive HTTP headers
  app.use(compression());
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '0');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (IS_PROD && getHeaderProto(req) === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Health / readiness check endpoint (no sensitive config exposed)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      status: 'ok',
      service: 'albernath-childrens-foundation',
      environment: IS_PROD ? 'production' : 'development',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      supabaseConfigured: Boolean(
        process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY
      )
    });
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  let viteServer: import('vite').ViteDevServer | null = null;

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    viteServer = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.includes('/assets/') && !normalized.includes('/assets/aistudio/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (normalized.includes('/assets/aistudio/')) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        }
      })
    );
  }

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getRequestBaseUrl(req);
    const robots = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(robots);
  });

  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getRequestBaseUrl(req);
    const articles = await getPublishedArticleMeta();
    const slugs = articles.map((a) => a.slug);
    const xml = buildSitemapXml(baseUrl, slugs);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(xml);
  });

  app.get('*', async (req: Request, res: Response, next: NextFunction) => {
    if (isStaticAssetPath(req.path) || req.path.startsWith('/api/')) {
      return next();
    }

    try {
      const baseUrl = getRequestBaseUrl(req);
      const parsed = parseLocalizedPath(req.path);
      const localeMeta = getLocaleMeta(parsed.locale);

      let customTitle: string | undefined;
      let customDescription: string | undefined;
      let customImage: string | undefined;

      if (parsed.routeKey === 'news-stories' && parsed.articleSlug) {
        const articles = await getPublishedArticleMeta();
        const found = articles.find((a) => a.slug === parsed.articleSlug);
        if (found) {
          customTitle = found.seoTitle || found.title;
          customDescription = found.metaDescription || found.summary;
          if (found.featuredImage && found.featuredImage.startsWith('http')) {
            customImage = found.featuredImage;
          } else if (found.featuredImage && found.featuredImage.startsWith('/')) {
            customImage = `${baseUrl}${found.featuredImage}`;
          }
        }
      }

      const templatePath = IS_PROD
        ? path.resolve(__dirname, 'dist/index.html')
        : path.resolve(__dirname, 'index.html');

      if (!fs.existsSync(templatePath)) {
        return res
          .status(503)
          .set({ 'Content-Type': 'text/plain; charset=utf-8' })
          .send('Production bundle not found. Run "npm run build" first.');
      }

      let html = fs.readFileSync(templatePath, 'utf-8');
      if (!IS_PROD && viteServer) {
        html = await viteServer.transformIndexHtml(req.originalUrl, html);
      }

      const seoHeadMarkup = buildSeoHeadTags({
        baseUrl,
        locale: parsed.locale,
        routeKey: parsed.routeKey,
        articleSlug: parsed.articleSlug,
        customTitle,
        customDescription,
        customImage
      });

      html = html.replace(
        /<html[^>]*>/i,
        `<html lang="${parsed.locale}" dir="${localeMeta.dir}" class="scroll-smooth">`
      );

      html = html.replace(
        /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
        seoHeadMarkup
      );

      if (parsed.routeKey === 'admin' || req.path.startsWith('/admin')) {
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }

      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(html);
    } catch (error) {
      if (!IS_PROD && viteServer && error instanceof Error) {
        viteServer.ssrFixStacktrace(error);
      }
      next(error);
    }
  });

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, closing HTTP server...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
