import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { list as listBlobs, put as putBlob } from '@vercel/blob';
import {
  buildMailtoUrl,
  formatInquiryMessage,
  InquiryRecord,
  InquiryStatus,
  NotificationStatus,
  OwnerSettings,
  sanitizePlainText,
  stripHeaderControlChars,
} from './src/utils/inquiryUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSCODE = process.env.STUDIO_PASSCODE || 'studio2026';

app.use(express.json({ limit: '150mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const isServerless = Boolean(process.env.VERCEL);
const uploadDir = isServerless
  ? path.join('/tmp', 'uploads')
  : path.join(__dirname, 'public', 'uploads');
const videosDir = path.join(__dirname, 'public', 'videos');
const dataDir = isServerless ? path.join('/tmp', 'data') : path.join(__dirname, 'data');
const inquiriesFile = path.join(dataDir, 'inquiries.json');
const settingsFile = path.join(dataDir, 'owner_settings.json');
const portfolioFile = path.join(dataDir, 'portfolio.json');

for (const dir of [uploadDir, videosDir, dataDir]) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch {}
}

app.use('/uploads', express.static(uploadDir));
app.use('/videos', express.static(videosDir));

interface FilmProject {
  id: string;
  title: string;
  category: string;
  year: string;
  duration: string;
  aspect: 'wide' | 'portrait' | 'square';
  description: string;
  tools: string[];
  thumbnailUrl: string;
  videoUrl: string;
  role?: string;
  processSummary?: string;
}

interface AboutConfig {
  sectionTitle?: string;
  headline: string;
  bio: string;
  base: string;
  focus: string;
  pipeline: string;
  imageUrl?: string;
  imageCaptionLeft?: string;
  imageCaptionRight?: string;
}

interface ProcessStage {
  index: string;
  traditional: string;
  traditionalDetail: string;
  ai: string;
  aiDetail: string;
}

interface ProcessConfig {
  bannerLeft: string;
  bannerRight: string;
  bannerSub: string;
  heading: string;
  bio: string;
  tools: string[];
  stages: ProcessStage[];
  creativeStages?: Array<{ index: string; title: string; lens: string; summary: string }>;
}

interface StudioConfig {
  filmmakerName: string;
  heroVideoUrl: string;
  showreelUrl: string;
  showreelTitle: string;
  showreelSubtitle?: string;
  worksTitle?: string;
  worksSubtitle?: string;
  contactEmail: string;
  sections?: Record<string, boolean>;
  hero?: {
    tagline: string;
    headline: string;
    primaryCta: string;
    secondaryCta: string;
    posterUrl: string;
  };
  statement?: {
    prefix: string;
    pillText: string;
    suffix: string;
  };
  about: AboutConfig;
  process: ProcessConfig;
  toolkit?: {
    heading: string;
    subtitle: string;
    capabilities: Array<{ name: string; note: string }>;
  };
  contact?: {
    headline: string;
    linkedinUrl: string;
    instagramUrl: string;
    copyright: string;
  };
  projects: FilmProject[];
}

const DEFAULT_PORTFOLIO: StudioConfig = {
  filmmakerName: 'Parth Kulkarni',
  heroVideoUrl: '/videos/showreel_2026.mp4',
  showreelUrl: '/videos/showreel_2026.mp4',
  showreelTitle: '2026 Director’s AI Cinema Reel',
  contactEmail: 'studio@parthkulkarni.film',
  about: {
    headline: 'Directing generative cinema with human restraint.',
    bio: 'I’m Parth Kulkarni, an AI Filmmaker and Visual Storyteller working at the intersection of classical cinematography and neural synthesis. Every project starts with lens grammar, chiaroscuro lighting, and emotional pacing—then uses bespoke diffusion models, motion control, and 35mm finishing to build worlds that feel filmed, not prompted.',
    base: 'Mumbai · Los Angeles · Worldwide',
    focus: 'AI Brand Films, Sci-Fi Shorts & Music Videos',
    pipeline: 'Runway Gen-3 · Kling · ComfyUI · Resolve ACEScc',
  },
  process: {
    bannerLeft: 'Great cinema',
    bannerRight: 'takes craft',
    bannerSub: 'and AI accelerates it',
    heading: 'Traditional Craft meets AI-Augmented Workflow',
    bio: 'Parth Kulkarni directs hybrid cinema from Mumbai and Los Angeles. Every frame is treated like celluloid—grounded in classical lighting, blocking, and sound pressure, then accelerated by custom neural pipelines.',
    tools: [
      'Stable Diffusion XL',
      'ComfyUI',
      'Runway Gen-3 Alpha',
      'Kling 1.6',
      'Sora',
      'Midjourney v6',
      'ControlNet Depth',
      'DaVinci Resolve ACEScc',
      'Nuke',
      'Topaz Video AI',
    ],
    stages: [
      {
        index: '01',
        traditional: 'Lensing, Blocking & Visual Grammar',
        traditionalDetail:
          'Anamorphic focal choices, chiaroscuro lighting ratios, and classical 24fps shot rhythm established before a single prompt is written.',
        ai: 'Neural Concepting & Custom LoRA Training',
        aiDetail:
          'Bespoke Stable Diffusion XL / Flux character & wardrobe models trained to lock visual continuity across every scene.',
      },
      {
        index: '02',
        traditional: 'Camera Movement & Storyboard Timing',
        traditionalDetail:
          'Hand-blocked animatics, parallax depth cues, and editorial pacing cuts that prioritize emotional tension over spectacle.',
        ai: 'Runway Gen-3, Kling & ControlNet Motion',
        aiDetail:
          'Depth-conditioned video synthesis and multi-pass optical flow to direct exact dolly, crane, and actor micro-expressions.',
      },
      {
        index: '03',
        traditional: 'Theatrical Color & Spatial Sound Mix',
        traditionalDetail:
          '35mm Kodak print emulation, halation, tactile foley beds, and sub-bass scoring finished for cinema projection.',
        ai: '4K Neural Upscaling & Hybrid Compositing',
        aiDetail:
          'ACEScc pipeline in DaVinci Resolve Studio paired with Nuke relighting and Topaz Video AI temporal restoration.',
      },
    ],
  },
  projects: [
    {
      id: 'solaris-echoes',
      title: 'Solaris Echoes',
      category: 'Sci-Fi Short',
      year: '2026',
      duration: '02:48',
      aspect: 'wide',
      description:
        'An orbital memory archive reconstructed through custom LoRA character consistency, Runway Gen-3 motion passes, and 35mm film emulation.',
      tools: ['Runway Gen-3', 'ComfyUI / SDXL', 'DaVinci Resolve'],
      thumbnailUrl: '/assets/aistudio/image_14864d62.png',
      videoUrl: '/videos/commercial_apex.mp4',
    },
    {
      id: 'nocturne-in-chrome',
      title: 'Nocturne in Chrome',
      category: 'AI Commercial',
      year: '2026',
      duration: '01:15',
      aspect: 'portrait',
      description:
        'A nocturnal luxury horology film blending macro physical plate photography with neural fluid reflections and temporal upscaling.',
      tools: ['Kling 1.6', 'ControlNet Depth', 'ACEScc Grade'],
      thumbnailUrl: '/assets/aistudio/image_aee7d58b.png',
      videoUrl: '/videos/color_grade_chronograph.mp4',
    },
    {
      id: 'velvet-horizon',
      title: 'Velvet Horizon',
      category: 'Experimental',
      year: '2025',
      duration: '03:22',
      aspect: 'wide',
      description:
        'Poetic desert monograph exploring synthetic cinematography, anamorphic lens flare synthesis, and spatial sound design.',
      tools: ['Sora', 'Midjourney v6', 'Fairlight Mix'],
      thumbnailUrl: '/assets/aistudio/image_14864d62.png',
      videoUrl: '/videos/documentary.mp4',
    },
    {
      id: 'glass-cathedral',
      title: 'Glass Cathedral',
      category: 'Music Film',
      year: '2025',
      duration: '02:54',
      aspect: 'square',
      description:
        'Beat-synchronized architectural metamorphosis driven by audio-reactive diffusion weights and optical-flow interpolation.',
      tools: ['AnimateDiff', 'TouchDesigner', 'Topaz Video AI'],
      thumbnailUrl: '/assets/aistudio/image_aee7d58b.png',
      videoUrl: '/videos/music_video.mp4',
    },
    {
      id: 'kinetic-monolith',
      title: 'Kinetic Monolith',
      category: 'Spec Film',
      year: '2026',
      duration: '00:58',
      aspect: 'portrait',
      description:
        'High-contrast brutalist fashion study shot on virtual 65mm lenses with real-time depth-pass relighting.',
      tools: ['Runway Gen-3', 'Nuke Relight', 'FilmConvert'],
      thumbnailUrl: '/assets/aistudio/image_14864d62.png',
      videoUrl: '/videos/motion_vertical.mp4',
    },
  ],
};

function sanitizeFilename(filename: string): string {
  const base = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  return base || `upload_${Date.now()}`;
}

const ALLOWED_EXTENSIONS = new Set([
  '.mp4',
  '.webm',
  '.mov',
  '.m4v',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

/* --- IP Rate Limiter for POST /api/inquiries (10 requests / 10 min) --- */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

/* --- Admin Auth Middleware --- */
function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const token = String(req.headers['x-studio-passcode'] || '').trim();
  if (!token || token !== ADMIN_PASSCODE) {
    res.status(401).json({ error: 'Unauthorized: invalid or missing studio passcode.' });
    return;
  }
  next();
}

/* --- Portfolio Helpers --- */
const PORTFOLIO_BLOB_PATH = 'studio-data/portfolio.json';

function mergePortfolioWithDefaults(parsed: any): StudioConfig {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_PORTFOLIO;
  return {
    ...DEFAULT_PORTFOLIO,
    ...parsed,
    about: {
      ...DEFAULT_PORTFOLIO.about,
      ...(parsed.about || {}),
    },
    process: {
      ...DEFAULT_PORTFOLIO.process,
      ...(parsed.process || {}),
      tools: Array.isArray(parsed.process?.tools)
        ? parsed.process.tools
        : DEFAULT_PORTFOLIO.process.tools,
      stages: Array.isArray(parsed.process?.stages)
        ? parsed.process.stages
        : DEFAULT_PORTFOLIO.process.stages,
    },
    projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_PORTFOLIO.projects,
  };
}

async function readPortfolio(): Promise<StudioConfig> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await listBlobs({ prefix: PORTFOLIO_BLOB_PATH, limit: 5 });
      const blob = blobs.find((b) => b.pathname === PORTFOLIO_BLOB_PATH) || blobs[0];
      if (blob?.url) {
        const version = blob.uploadedAt ? new Date(blob.uploadedAt).getTime() : Date.now();
        const res = await fetch(`${blob.url}?v=${version}`, { cache: 'no-store' });
        if (res.ok) {
          const parsed = await res.json();
          return mergePortfolioWithDefaults(parsed);
        }
      }
    } catch (err) {
      console.error('Failed to read portfolio from Vercel Blob:', err);
    }
  }

  try {
    if (!fs.existsSync(portfolioFile)) {
      fs.writeFileSync(portfolioFile, JSON.stringify(DEFAULT_PORTFOLIO, null, 2));
      return DEFAULT_PORTFOLIO;
    }
    const raw = fs.readFileSync(portfolioFile, 'utf-8');
    return mergePortfolioWithDefaults(JSON.parse(raw));
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

async function writePortfolio(config: StudioConfig): Promise<void> {
  try {
    fs.writeFileSync(portfolioFile, JSON.stringify(config, null, 2));
  } catch {}

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await putBlob(PORTFOLIO_BLOB_PATH, JSON.stringify(config, null, 2), {
      access: 'public',
      allowOverwrite: true,
      addRandomSuffix: false,
      cacheControlMaxAge: 60,
      contentType: 'application/json',
    });
  }
}

/* --- Owner Settings & Inquiries Helpers --- */
function readOwnerSettings(): OwnerSettings {
  const envFallback =
    process.env.OWNER_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'studio@parthkulkarni.film';
  try {
    if (!fs.existsSync(settingsFile)) {
      const initial: OwnerSettings = {
        id: 1,
        owner_email: envFallback,
        auto_notify: true,
        updated_at: new Date().toISOString(),
      };
      fs.writeFileSync(settingsFile, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = JSON.parse(fs.readFileSync(settingsFile, 'utf-8')) as Partial<OwnerSettings>;
    return {
      id: 1,
      owner_email: stripHeaderControlChars(raw.owner_email || envFallback, 160) || envFallback,
      auto_notify: typeof raw.auto_notify === 'boolean' ? raw.auto_notify : true,
      updated_at: raw.updated_at || new Date().toISOString(),
    };
  } catch {
    return {
      id: 1,
      owner_email: envFallback,
      auto_notify: true,
      updated_at: new Date().toISOString(),
    };
  }
}

function writeOwnerSettings(owner_email: string, auto_notify: boolean): OwnerSettings {
  const next: OwnerSettings = {
    id: 1,
    owner_email: stripHeaderControlChars(owner_email, 160),
    auto_notify: Boolean(auto_notify),
    updated_at: new Date().toISOString(),
  };
  fs.writeFileSync(settingsFile, JSON.stringify(next, null, 2));
  return next;
}

function readInquiries(): InquiryRecord[] {
  try {
    if (!fs.existsSync(inquiriesFile)) return [];
    const parsed = JSON.parse(fs.readFileSync(inquiriesFile, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeInquiries(list: InquiryRecord[]) {
  fs.writeFileSync(inquiriesFile, JSON.stringify(list.slice(0, 300), null, 2));
}

function hasSmtpCredentials(): boolean {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

async function dispatchAlertEmail(params: {
  ownerEmail: string;
  clientName: string;
  clientEmail: string;
  projectType: string;
  formattedMessage: string;
  replyMailtoUrl: string;
}): Promise<{ ok: boolean; error?: string }> {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!user || !pass || !params.ownerEmail) {
    return { ok: false, error: 'SMTP credentials not configured in .env' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const rawFrom = process.env.SMTP_FROM?.trim() || user;
    const formattedFrom = rawFrom.includes('<') && rawFrom.includes('>')
      ? rawFrom
      : `"AI Film Studio Alerts" <${rawFrom}>`;

    const subject = stripHeaderControlChars(
      `[${params.projectType}] New Inquiry from ${params.clientName}`,
      180
    );

    await transporter.sendMail({
      from: formattedFrom,
      to: stripHeaderControlChars(params.ownerEmail, 160),
      replyTo: stripHeaderControlChars(params.clientEmail, 160),
      subject,
      text: `${params.formattedMessage}\n\nReply: ${params.replyMailtoUrl}`,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 620px; padding: 28px; background: #09090B; color: #FAFAFA; border: 1px solid #27272A;">
          <p style="font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #F59E0B; margin: 0 0 10px;">
            ${params.projectType}
          </p>
          <h2 style="margin: 0 0 16px; font-weight: 500; font-size: 24px;">
            New Inquiry from ${params.clientName}
          </h2>
          <pre style="padding: 16px; background: #18181B; border: 1px solid #27272A; color: #FAFAFA; font-family: monospace; font-size: 13px; line-height: 1.6; white-space: pre-wrap;">${params.formattedMessage}</pre>
          <div style="margin-top: 22px;">
            <a href="${params.replyMailtoUrl}" style="display: inline-block; padding: 12px 22px; background: #F59E0B; color: #09090B; font-weight: 600; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; text-decoration: none; border-radius: 6px;">
              Reply via Email
            </a>
          </div>
        </div>
      `,
    });

    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'SMTP transport error' };
  }
}

/* --- Portfolio & Media Upload Endpoints --- */
app.get('/api/media/videos', requireAdmin, (_req, res) => {
  const videoExts = new Set(['.mp4', '.webm', '.mov', '.m4v']);
  const items: Array<{ label: string; url: string; source: 'library' | 'upload' }> = [];

  const scanDir = (dir: string, prefix: string, source: 'library' | 'upload') => {
    try {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir)) {
        const ext = path.extname(entry).toLowerCase();
        if (videoExts.has(ext)) {
          items.push({ label: entry, url: `${prefix}/${entry}`, source });
        }
      }
    } catch {}
  };

  scanDir(uploadDir, '/uploads', 'upload');
  scanDir(videosDir, '/videos', 'library');
  res.json({ videos: items });
});

app.get('/api/portfolio', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  const portfolio = await readPortfolio();
  const settings = readOwnerSettings();
  res.json({
    ...portfolio,
    contactEmail: settings.owner_email || portfolio.contactEmail,
  });
});

app.put('/api/portfolio', async (req, res) => {
  const current = await readPortfolio();
  const incomingAbout = req.body?.about || {};
  const incomingProcess = req.body?.process || {};
  const incomingHero = req.body?.hero || {};
  const incomingStatement = req.body?.statement || {};
  const incomingToolkit = req.body?.toolkit || {};
  const incomingContact = req.body?.contact || {};
  const incomingSections = req.body?.sections || {};
  const next: StudioConfig = {
    filmmakerName: stripHeaderControlChars(req.body?.filmmakerName || current.filmmakerName, 120),
    heroVideoUrl: sanitizePlainText(req.body?.heroVideoUrl ?? current.heroVideoUrl, 1000),
    showreelUrl: sanitizePlainText(req.body?.showreelUrl ?? current.showreelUrl, 1000),
    showreelTitle: stripHeaderControlChars(req.body?.showreelTitle ?? current.showreelTitle, 160),
    showreelSubtitle: sanitizePlainText(req.body?.showreelSubtitle ?? current.showreelSubtitle, 400),
    worksTitle: stripHeaderControlChars(req.body?.worksTitle ?? current.worksTitle, 160),
    worksSubtitle: sanitizePlainText(req.body?.worksSubtitle ?? current.worksSubtitle, 400),
    contactEmail: stripHeaderControlChars(req.body?.contactEmail ?? current.contactEmail, 160),
    sections: {
      hero: incomingSections.hero ?? current.sections?.hero ?? true,
      about: incomingSections.about ?? current.sections?.about ?? true,
      statement: incomingSections.statement ?? current.sections?.statement ?? true,
      showreel: incomingSections.showreel ?? current.sections?.showreel ?? true,
      works: incomingSections.works ?? current.sections?.works ?? true,
      archiveCta: incomingSections.archiveCta ?? current.sections?.archiveCta ?? true,
      process: incomingSections.process ?? current.sections?.process ?? true,
      toolkit: incomingSections.toolkit ?? current.sections?.toolkit ?? true,
      contact: incomingSections.contact ?? current.sections?.contact ?? true,
    },
    hero: {
      tagline: stripHeaderControlChars(incomingHero.tagline ?? current.hero?.tagline ?? '', 200),
      headline: stripHeaderControlChars(incomingHero.headline ?? current.hero?.headline ?? '', 240),
      primaryCta: stripHeaderControlChars(incomingHero.primaryCta ?? current.hero?.primaryCta ?? '', 80),
      secondaryCta: stripHeaderControlChars(incomingHero.secondaryCta ?? current.hero?.secondaryCta ?? '', 80),
      posterUrl: sanitizePlainText(incomingHero.posterUrl ?? current.hero?.posterUrl ?? '', 1000),
    },
    statement: {
      prefix: stripHeaderControlChars(incomingStatement.prefix ?? current.statement?.prefix ?? '', 160),
      pillText: stripHeaderControlChars(incomingStatement.pillText ?? current.statement?.pillText ?? '', 60),
      suffix: stripHeaderControlChars(incomingStatement.suffix ?? current.statement?.suffix ?? '', 160),
    },
    about: {
      sectionTitle: stripHeaderControlChars(incomingAbout.sectionTitle ?? current.about.sectionTitle ?? '', 240),
      headline: stripHeaderControlChars(
        incomingAbout.headline ?? current.about.headline,
        240
      ),
      bio: sanitizePlainText(incomingAbout.bio ?? current.about.bio, 2000),
      base: stripHeaderControlChars(incomingAbout.base ?? current.about.base, 160),
      focus: stripHeaderControlChars(incomingAbout.focus ?? current.about.focus, 200),
      pipeline: stripHeaderControlChars(incomingAbout.pipeline ?? current.about.pipeline, 240),
      imageUrl: sanitizePlainText(incomingAbout.imageUrl ?? current.about.imageUrl ?? '', 1000),
      imageCaptionLeft: stripHeaderControlChars(incomingAbout.imageCaptionLeft ?? current.about.imageCaptionLeft ?? '', 120),
      imageCaptionRight: stripHeaderControlChars(incomingAbout.imageCaptionRight ?? current.about.imageCaptionRight ?? '', 120),
    },
    process: {
      bannerLeft: stripHeaderControlChars(
        incomingProcess.bannerLeft ?? current.process.bannerLeft,
        80
      ),
      bannerRight: stripHeaderControlChars(
        incomingProcess.bannerRight ?? current.process.bannerRight,
        80
      ),
      bannerSub: stripHeaderControlChars(
        incomingProcess.bannerSub ?? current.process.bannerSub,
        120
      ),
      heading: stripHeaderControlChars(
        incomingProcess.heading ?? current.process.heading,
        200
      ),
      bio: sanitizePlainText(incomingProcess.bio ?? current.process.bio, 2000),
      tools: Array.isArray(incomingProcess.tools)
        ? incomingProcess.tools.map((t: unknown) => stripHeaderControlChars(t, 60)).filter(Boolean)
        : current.process.tools,
      stages: Array.isArray(incomingProcess.stages)
        ? incomingProcess.stages.map((s: any, idx: number) => ({
            index: stripHeaderControlChars(s?.index ?? String(idx + 1).padStart(2, '0'), 10),
            traditional: stripHeaderControlChars(s?.traditional, 160),
            traditionalDetail: sanitizePlainText(s?.traditionalDetail, 1000),
            ai: stripHeaderControlChars(s?.ai, 160),
            aiDetail: sanitizePlainText(s?.aiDetail, 1000),
          }))
        : current.process.stages,
      creativeStages: Array.isArray(incomingProcess.creativeStages)
        ? incomingProcess.creativeStages.map((s: any, idx: number) => ({
            index: stripHeaderControlChars(s?.index ?? String(idx + 1).padStart(2, '0'), 10),
            title: stripHeaderControlChars(s?.title, 120),
            lens: stripHeaderControlChars(s?.lens, 80),
            summary: sanitizePlainText(s?.summary, 600),
          }))
        : current.process.creativeStages,
    },
    toolkit: {
      heading: stripHeaderControlChars(incomingToolkit.heading ?? current.toolkit?.heading ?? '', 160),
      subtitle: sanitizePlainText(incomingToolkit.subtitle ?? current.toolkit?.subtitle ?? '', 400),
      capabilities: Array.isArray(incomingToolkit.capabilities)
        ? incomingToolkit.capabilities.map((c: any) => ({
            name: stripHeaderControlChars(c?.name, 100),
            note: sanitizePlainText(c?.note, 400),
          }))
        : current.toolkit?.capabilities ?? [],
    },
    contact: {
      headline: stripHeaderControlChars(incomingContact.headline ?? current.contact?.headline ?? '', 200),
      linkedinUrl: sanitizePlainText(incomingContact.linkedinUrl ?? current.contact?.linkedinUrl ?? '', 500),
      instagramUrl: sanitizePlainText(incomingContact.instagramUrl ?? current.contact?.instagramUrl ?? '', 500),
      copyright: stripHeaderControlChars(incomingContact.copyright ?? current.contact?.copyright ?? '', 200),
    },
    projects: Array.isArray(req.body?.projects) ? req.body.projects : current.projects,
  };
  await writePortfolio(next);
  res.json(next);
});

app.post('/api/portfolio/reset', async (_req, res) => {
  await writePortfolio(DEFAULT_PORTFOLIO);
  res.json(DEFAULT_PORTFOLIO);
});

app.post('/api/projects', async (req, res) => {
  const current = await readPortfolio();
  const title = stripHeaderControlChars(req.body?.title, 160);
  if (!title) {
    res.status(400).json({ error: 'Project title is required.' });
    return;
  }

  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'film';

  const requestedId = stripHeaderControlChars(req.body?.id || '', 120);
  const project: FilmProject = {
    id: requestedId || `${slug}-${Date.now().toString().slice(-4)}`,
    title,
    category: stripHeaderControlChars(req.body?.category || 'AI Short Film', 80),
    year: stripHeaderControlChars(req.body?.year || '2026', 12),
    duration: stripHeaderControlChars(req.body?.duration || '02:00', 20),
    aspect:
      req.body?.aspect === 'portrait' || req.body?.aspect === 'square'
        ? req.body.aspect
        : 'wide',
    description: sanitizePlainText(req.body?.description, 2000),
    tools: Array.isArray(req.body?.tools)
      ? req.body.tools.map((t: unknown) => stripHeaderControlChars(t, 60)).filter(Boolean)
      : [],
    thumbnailUrl: sanitizePlainText(req.body?.thumbnailUrl, 1000),
    videoUrl: sanitizePlainText(req.body?.videoUrl, 1000),
    role: stripHeaderControlChars(req.body?.role || '', 120),
    processSummary: sanitizePlainText(req.body?.processSummary || '', 1000),
  };

  const next: StudioConfig = {
    ...current,
    projects: [project, ...current.projects],
  };
  await writePortfolio(next);
  res.status(201).json({ project, config: next });
});

app.put('/api/projects/:id', async (req, res) => {
  const current = await readPortfolio();
  const idx = current.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const existing = current.projects[idx];
  const updated: FilmProject = {
    ...existing,
    title: stripHeaderControlChars(req.body?.title ?? existing.title, 160) || existing.title,
    category: stripHeaderControlChars(req.body?.category ?? existing.category, 80),
    year: stripHeaderControlChars(req.body?.year ?? existing.year, 12),
    duration: stripHeaderControlChars(req.body?.duration ?? existing.duration, 20),
    aspect:
      req.body?.aspect === 'portrait' ||
      req.body?.aspect === 'square' ||
      req.body?.aspect === 'wide'
        ? req.body.aspect
        : existing.aspect,
    description: sanitizePlainText(req.body?.description ?? existing.description, 2000),
    tools: Array.isArray(req.body?.tools)
      ? req.body.tools.map((t: unknown) => stripHeaderControlChars(t, 60)).filter(Boolean)
      : existing.tools,
    thumbnailUrl: sanitizePlainText(req.body?.thumbnailUrl ?? existing.thumbnailUrl, 1000),
    videoUrl: sanitizePlainText(req.body?.videoUrl ?? existing.videoUrl, 1000),
    role: stripHeaderControlChars(req.body?.role ?? existing.role ?? '', 120),
    processSummary: sanitizePlainText(req.body?.processSummary ?? existing.processSummary ?? '', 1000),
  };

  const projects = [...current.projects];
  projects[idx] = updated;
  const next = { ...current, projects };
  await writePortfolio(next);
  res.json({ project: updated, config: next });
});

app.delete('/api/projects/:id', async (req, res) => {
  const current = await readPortfolio();
  const next: StudioConfig = {
    ...current,
    projects: current.projects.filter((p) => p.id !== req.params.id),
  };
  await writePortfolio(next);
  res.json({ ok: true, config: next });
});

app.post('/api/blob/upload', async (req, res) => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: 'Vercel Blob is not configured in this environment.' });
    return;
  }

  try {
    const jsonResponse = await handleUpload({
      body: req.body as HandleUploadBody,
      request: req as any,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'video/mp4',
          'video/webm',
          'video/quicktime',
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/avif',
        ],
        maximumSizeInBytes: 500 * 1024 * 1024,
        addRandomSuffix: true,
      }),
      onUploadCompleted: async () => {},
    });
    res.status(200).json(jsonResponse);
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Blob upload token generation failed.' });
  }
});

app.post('/api/upload', (req, res) => {
  const rawName = String(req.body?.filename || '');
  const contentBase64 = String(req.body?.contentBase64 || '');
  if (!rawName || !contentBase64) {
    res.status(400).json({ error: 'filename and contentBase64 are required.' });
    return;
  }

  const safeName = sanitizeFilename(rawName);
  const ext = path.extname(safeName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    res.status(400).json({ error: `Unsupported file type: ${ext}` });
    return;
  }

  const base64Data = contentBase64.includes(',')
    ? contentBase64.split(',')[1]
    : contentBase64;
  const buffer = Buffer.from(base64Data, 'base64');
  const finalName = `${Date.now()}_${safeName}`;
  fs.writeFileSync(path.join(uploadDir, finalName), buffer);

  res.status(201).json({ url: `/uploads/${finalName}`, filename: finalName });
});

/* --- Inquiries & Alerts Endpoints --- */
app.post('/api/inquiries', async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({ error: 'Too many inquiries sent. Please wait a few minutes.' });
    return;
  }

  const client_name = stripHeaderControlChars(req.body?.client_name ?? req.body?.name, 120);
  const client_email = stripHeaderControlChars(req.body?.client_email ?? req.body?.email, 160);
  const client_phone = stripHeaderControlChars(req.body?.client_phone ?? req.body?.phone, 60);
  const project_type = stripHeaderControlChars(
    req.body?.project_type || 'Direct Owner Contact',
    100
  );
  const budget_range = stripHeaderControlChars(req.body?.budget_range, 80);
  const timeline = stripHeaderControlChars(req.body?.timeline, 80);
  const message = sanitizePlainText(req.body?.message ?? req.body?.brief, 4000);

  if (!client_name || !client_email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }

  const formatted_message = formatInquiryMessage({
    client_name,
    client_email,
    client_phone,
    project_type,
    budget_range,
    timeline,
    message,
  });

  const settings = readOwnerSettings();
  const replyMailtoUrl = buildMailtoUrl(
    client_email,
    `Re: ${project_type} — Parth Kulkarni Studio`,
    `Hi ${client_name},\n\nThank you for reaching out.\n\n`
  );
  const fallbackMailto = buildMailtoUrl(
    settings.owner_email,
    `[${project_type}] Inquiry from ${client_name}`,
    formatted_message
  );

  let notification_status: NotificationStatus = 'ready_in_inbox';
  if (!settings.auto_notify) {
    notification_status = 'saved_inbox_only';
  } else if (hasSmtpCredentials()) {
    const result = await dispatchAlertEmail({
      ownerEmail: settings.owner_email,
      clientName: client_name,
      clientEmail: client_email,
      projectType: project_type,
      formattedMessage: formatted_message,
      replyMailtoUrl,
    });
    notification_status = result.ok ? 'sent_via_email' : 'fallback_inbox_ready';
  }

  const record: InquiryRecord = {
    id: `inq-${Date.now()}`,
    client_name,
    client_email,
    client_phone,
    project_type,
    budget_range,
    timeline,
    message,
    preferred_channel: 'email',
    notification_status,
    formatted_message,
    status: 'new',
    created_at: new Date().toISOString(),
  };

  const list = readInquiries();
  list.unshift(record);
  writeInquiries(list);

  res.status(201).json({
    ok: true,
    inquiry: record,
    fallback_mailto: fallbackMailto,
  });
});

app.get('/api/inquiries', requireAdmin, (_req, res) => {
  const settings = readOwnerSettings();
  const inquiries = readInquiries().map((inq) => ({
    ...inq,
    client_email_url: buildMailtoUrl(
      inq.client_email,
      `Re: ${inq.project_type} — Parth Kulkarni Studio`,
      `Hi ${inq.client_name},\n\nThank you for reaching out.\n\n`
    ),
  }));
  res.json({ inquiries, settings });
});

app.put('/api/inquiries/:id', requireAdmin, (req, res) => {
  const nextStatus = req.body?.status as InquiryStatus;
  if (!['new', 'contacted', 'archived'].includes(nextStatus)) {
    res.status(400).json({ error: 'Invalid status. Must be new, contacted, or archived.' });
    return;
  }

  const list = readInquiries();
  const idx = list.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }

  list[idx] = { ...list[idx], status: nextStatus };
  writeInquiries(list);
  res.json({ ok: true, inquiry: list[idx] });
});

app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
  const remaining = readInquiries().filter((i) => i.id !== req.params.id);
  writeInquiries(remaining);
  res.json({ ok: true });
});

app.get('/api/settings/notifications', requireAdmin, (_req, res) => {
  res.json({
    settings: readOwnerSettings(),
    smtpConfigured: hasSmtpCredentials(),
  });
});

app.put('/api/settings/notifications', requireAdmin, async (req, res) => {
  const owner_email = stripHeaderControlChars(req.body?.owner_email, 160);
  if (!owner_email || !owner_email.includes('@')) {
    res.status(400).json({ error: 'A valid owner email address is required.' });
    return;
  }
  const auto_notify = Boolean(req.body?.auto_notify);
  const settings = writeOwnerSettings(owner_email, auto_notify);
  const portfolio = await readPortfolio();
  await writePortfolio({ ...portfolio, contactEmail: settings.owner_email });
  res.json({ ok: true, settings });
});

app.post('/api/settings/notifications/test', requireAdmin, async (_req, res) => {
  const settings = readOwnerSettings();
  const sampleFormatted = formatInquiryMessage({
    client_name: 'Test Producer',
    client_email: settings.owner_email,
    client_phone: '+1 310 555 0100',
    project_type: 'AI Brand Film',
    budget_range: '$15k - $30k',
    timeline: 'Within 2–4 Weeks',
    message: 'Sample test inquiry from Owner Dashboard -> Email Enquiry Alerts.',
  });

  if (!hasSmtpCredentials()) {
    res.status(400).json({
      ok: false,
      notification_status: 'ready_in_inbox',
      error: 'SMTP credentials (SMTP_USER, SMTP_PASS) are not configured in .env.',
    });
    return;
  }

  const result = await dispatchAlertEmail({
    ownerEmail: settings.owner_email,
    clientName: 'Test Producer',
    clientEmail: settings.owner_email,
    projectType: 'AI Brand Film (Test)',
    formattedMessage: sampleFormatted,
    replyMailtoUrl: buildMailtoUrl(settings.owner_email, 'Test Reply', ''),
  });

  if (!result.ok) {
    res.status(502).json({
      ok: false,
      notification_status: 'fallback_inbox_ready',
      error: result.error || 'SMTP delivery failed.',
    });
    return;
  }

  res.json({
    ok: true,
    notification_status: 'sent_via_email',
    message: `Test alert sent to ${settings.owner_email}`,
  });
});

/* --- Google Drive Integration --- */
interface GDriveFolderRef {
  id: string;
  name: string;
}

interface GDriveStore {
  clientId: string;
  clientSecret: string;
  apiKey: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  connectedEmail: string;
  selectedFolders: GDriveFolderRef[];
}

const gdriveFile = path.join(dataDir, 'gdrive_tokens.json');

function readGDriveStore(): GDriveStore {
  const defaults: GDriveStore = {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    apiKey: process.env.GOOGLE_DRIVE_API_KEY || '',
    accessToken: '',
    refreshToken: '',
    expiresAt: 0,
    connectedEmail: '',
    selectedFolders: [],
  };
  try {
    if (!fs.existsSync(gdriveFile)) return defaults;
    const parsed = JSON.parse(fs.readFileSync(gdriveFile, 'utf-8'));
    return {
      ...defaults,
      ...parsed,
      clientId: parsed.clientId || defaults.clientId,
      clientSecret: parsed.clientSecret || defaults.clientSecret,
      apiKey: parsed.apiKey || defaults.apiKey,
      selectedFolders: Array.isArray(parsed.selectedFolders) ? parsed.selectedFolders : [],
    };
  } catch {
    return defaults;
  }
}

function writeGDriveStore(store: GDriveStore): void {
  fs.writeFileSync(gdriveFile, JSON.stringify(store, null, 2));
}

function extractDriveFolderId(input: string): string {
  const trimmed = input.trim();
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];
  return trimmed;
}

async function getValidDriveAuth(): Promise<{ token?: string; apiKey?: string }> {
  const store = readGDriveStore();
  if (store.accessToken) {
    if (store.expiresAt && Date.now() > store.expiresAt - 60_000 && store.refreshToken && store.clientId && store.clientSecret) {
      try {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: store.clientId,
            client_secret: store.clientSecret,
            refresh_token: store.refreshToken,
            grant_type: 'refresh_token',
          }),
        });
        if (tokenRes.ok) {
          const data = (await tokenRes.json()) as any;
          store.accessToken = data.access_token || store.accessToken;
          store.expiresAt = Date.now() + (Number(data.expires_in) || 3600) * 1000;
          writeGDriveStore(store);
        }
      } catch {}
    }
    return { token: store.accessToken };
  }
  if (store.apiKey) {
    return { apiKey: store.apiKey };
  }
  return {};
}

async function driveFetch(url: string, auth: { token?: string; apiKey?: string }) {
  const sep = url.includes('?') ? '&' : '?';
  const finalUrl = auth.token ? url : auth.apiKey ? `${url}${sep}key=${encodeURIComponent(auth.apiKey)}` : url;
  const headers: Record<string, string> = {};
  if (auth.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }
  return fetch(finalUrl, { headers });
}

app.get('/api/gdrive/status', requireAdmin, (_req, res) => {
  const store = readGDriveStore();
  const authMode = store.accessToken ? 'oauth' : store.apiKey ? 'apikey' : 'none';
  res.json({
    connected: authMode !== 'none',
    authMode,
    connectedEmail: store.connectedEmail,
    hasOAuthClient: Boolean(store.clientId && store.clientSecret),
    hasApiKey: Boolean(store.apiKey),
    selectedFolders: store.selectedFolders,
  });
});

app.post('/api/gdrive/config', requireAdmin, (req, res) => {
  const store = readGDriveStore();
  if (req.body?.disconnect) {
    store.accessToken = '';
    store.refreshToken = '';
    store.expiresAt = 0;
    store.connectedEmail = '';
    store.apiKey = '';
  } else {
    if (typeof req.body?.clientId === 'string') store.clientId = req.body.clientId.trim();
    if (typeof req.body?.clientSecret === 'string') store.clientSecret = req.body.clientSecret.trim();
    if (typeof req.body?.apiKey === 'string') store.apiKey = req.body.apiKey.trim();
    if (typeof req.body?.accessToken === 'string' && req.body.accessToken.trim()) {
      store.accessToken = req.body.accessToken.trim();
      store.expiresAt = Date.now() + 3600 * 1000;
    }
    if (Array.isArray(req.body?.selectedFolders)) {
      store.selectedFolders = req.body.selectedFolders
        .filter((f: any) => f && typeof f.id === 'string' && f.id.trim())
        .map((f: any) => ({
          id: stripHeaderControlChars(f.id, 120),
          name: stripHeaderControlChars(f.name || f.id, 140),
        }));
    }
  }
  writeGDriveStore(store);
  const authMode = store.accessToken ? 'oauth' : store.apiKey ? 'apikey' : 'none';
  res.json({
    ok: true,
    connected: authMode !== 'none',
    authMode,
    connectedEmail: store.connectedEmail,
    hasOAuthClient: Boolean(store.clientId && store.clientSecret),
    hasApiKey: Boolean(store.apiKey),
    selectedFolders: store.selectedFolders,
  });
});

app.get('/api/gdrive/auth-url', requireAdmin, (req, res) => {
  const store = readGDriveStore();
  if (!store.clientId || !store.clientSecret) {
    res.status(400).json({
      error: 'Google OAuth Client ID and Client Secret are required first.',
    });
    return;
  }
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers.host || `localhost:${PORT}`;
  const redirectUri = `${protocol}://${host}/api/gdrive/callback`;

  const params = new URLSearchParams({
    client_id: store.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/userinfo.email',
    access_type: 'offline',
    prompt: 'consent',
  });
  res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

app.get('/api/gdrive/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const store = readGDriveStore();
  if (!code || !store.clientId || !store.clientSecret) {
    res.status(400).send('<p>Google Drive authorization failed or missing OAuth config.</p>');
    return;
  }

  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers.host || `localhost:${PORT}`;
  const redirectUri = `${protocol}://${host}/api/gdrive/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: store.clientId,
        client_secret: store.clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = (await tokenRes.json()) as any;
    if (!tokenRes.ok || !tokenData.access_token) {
      res.status(400).send(`<p>OAuth token exchange failed: ${tokenData.error_description || tokenData.error || 'Unknown error'}</p>`);
      return;
    }

    store.accessToken = tokenData.access_token;
    if (tokenData.refresh_token) store.refreshToken = tokenData.refresh_token;
    store.expiresAt = Date.now() + (Number(tokenData.expires_in) || 3600) * 1000;

    try {
      const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${store.accessToken}` },
      });
      if (userRes.ok) {
        const user = (await userRes.json()) as any;
        if (user.email) store.connectedEmail = user.email;
      }
    } catch {}

    writeGDriveStore(store);
    res.send(`<!doctype html><html><body style="background:#09090B;color:#FAFAFA;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;"><div><h2 style="color:#F59E0B;">Google Drive Connected</h2><p>You can close this window and return to Studio Access.</p><script>if(window.opener){window.opener.postMessage({type:'gdrive_connected'},'*');}window.close();</script></div></body></html>`);
  } catch (err: any) {
    res.status(500).send(`<p>OAuth callback error: ${err?.message || 'Unknown error'}</p>`);
  }
});

app.get('/api/gdrive/folders', requireAdmin, async (req, res) => {
  const auth = await getValidDriveAuth();
  if (!auth.token && !auth.apiKey) {
    res.status(401).json({ error: 'Connect Google Drive (OAuth or API Key) first.' });
    return;
  }

  const search = String(req.query.q || '').trim().replace(/'/g, "\\'");
  const query = search
    ? `mimeType='application/vnd.google-apps.folder' and trashed=false and name contains '${search}'`
    : `mimeType='application/vnd.google-apps.folder' and trashed=false`;

  try {
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=50`;
    const r = await driveFetch(url, auth);
    const data = (await r.json()) as any;
    if (!r.ok) {
      res.status(r.status).json({ error: data?.error?.message || 'Failed to list Drive folders.' });
      return;
    }
    res.json({ folders: Array.isArray(data.files) ? data.files : [] });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to fetch Drive folders.' });
  }
});

app.post('/api/gdrive/folders/resolve', requireAdmin, async (req, res) => {
  const rawInput = String(req.body?.folderInput || '').trim();
  const folderId = extractDriveFolderId(rawInput);
  if (!folderId) {
    res.status(400).json({ error: 'Please provide a valid Google Drive folder URL or ID.' });
    return;
  }

  const auth = await getValidDriveAuth();
  let folderName = stripHeaderControlChars(req.body?.name || '', 140);

  if (!folderName && (auth.token || auth.apiKey)) {
    try {
      const r = await driveFetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?fields=id,name,mimeType`,
        auth
      );
      if (r.ok) {
        const meta = (await r.json()) as any;
        if (meta?.name) folderName = meta.name;
      }
    } catch {}
  }

  const resolved: GDriveFolderRef = {
    id: folderId,
    name: folderName || `Drive Folder (${folderId.slice(0, 8)})`,
  };

  const store = readGDriveStore();
  if (!store.selectedFolders.some((f) => f.id === resolved.id)) {
    store.selectedFolders.push(resolved);
    writeGDriveStore(store);
  }
  res.json({ folder: resolved, selectedFolders: store.selectedFolders });
});

app.post('/api/gdrive/list-videos', requireAdmin, async (req, res) => {
  const auth = await getValidDriveAuth();
  if (!auth.token && !auth.apiKey) {
    res.status(401).json({ error: 'Connect Google Drive (OAuth or API Key) first.' });
    return;
  }

  const store = readGDriveStore();
  const folders: GDriveFolderRef[] = Array.isArray(req.body?.folders) && req.body.folders.length > 0
    ? req.body.folders
    : store.selectedFolders;

  if (folders.length === 0) {
    res.status(400).json({ error: 'Select or add at least one Google Drive folder first.' });
    return;
  }

  try {
    const allVideos: Array<{
      id: string;
      name: string;
      mimeType: string;
      size: string;
      folderId: string;
      folderName: string;
      thumbnailLink?: string;
    }> = [];

    for (const folder of folders) {
      const q = `'${folder.id.replace(/'/g, '')}' in parents and mimeType contains 'video/' and trashed=false`;
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,mimeType,size,thumbnailLink)&pageSize=50`;
      const r = await driveFetch(url, auth);
      const data = (await r.json()) as any;
      if (!r.ok) {
        res.status(r.status).json({
          error: `Folder "${folder.name}": ${data?.error?.message || 'Failed to read folder.'}`,
        });
        return;
      }
      const files = Array.isArray(data.files) ? data.files : [];
      for (const f of files) {
        allVideos.push({
          id: f.id,
          name: f.name,
          mimeType: f.mimeType,
          size: f.size || '',
          folderId: folder.id,
          folderName: folder.name,
          thumbnailLink: f.thumbnailLink,
        });
      }
    }

    res.json({ videos: allVideos });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to list videos from Google Drive.' });
  }
});

app.post('/api/gdrive/import', requireAdmin, async (req, res) => {
  const auth = await getValidDriveAuth();
  if (!auth.token && !auth.apiKey) {
    res.status(401).json({ error: 'Connect Google Drive (OAuth or API Key) first.' });
    return;
  }

  const files = Array.isArray(req.body?.files) ? req.body.files : [];
  if (files.length === 0) {
    res.status(400).json({ error: 'Select at least one video to import.' });
    return;
  }

  const current = await readPortfolio();
  const importedProjects: FilmProject[] = [];

  try {
    for (const item of files) {
      const fileId = String(item.id || '').trim();
      const rawName = String(item.name || 'Imported Film').trim();
      if (!fileId) continue;

      const dlRes = await driveFetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
        auth
      );
      if (!dlRes.ok) {
        throw new Error(`Failed to download "${rawName}" from Google Drive (HTTP ${dlRes.status}).`);
      }

      const arrayBuf = await dlRes.arrayBuffer();
      const extMatch = rawName.match(/\.(mp4|webm|mov|m4v)$/i);
      const ext = extMatch ? extMatch[0].toLowerCase() : '.mp4';
      const baseSlug = rawName
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'drive-film';

      const filename = `gdrive-${baseSlug}-${Date.now().toString().slice(-5)}${ext}`;
      const outPath = path.join(uploadDir, filename);
      fs.writeFileSync(outPath, Buffer.from(arrayBuf));

      const cleanTitle = rawName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const folderCategory = stripHeaderControlChars(item.folderName || 'AI Films', 80);

      importedProjects.push({
        id: `${baseSlug}-${Date.now().toString().slice(-4)}`,
        title: cleanTitle || 'Imported Film',
        category: folderCategory,
        year: String(new Date().getFullYear()),
        duration: '01:30',
        aspect: 'wide',
        description: `Imported from Google Drive folder "${folderCategory}".`,
        tools: ['Google Drive Sync'],
        thumbnailUrl: '',
        videoUrl: `/uploads/${filename}`,
      });
    }

    const next: StudioConfig = {
      ...current,
      projects: [...importedProjects, ...current.projects],
    };
    await writePortfolio(next);
    res.json({ ok: true, importedCount: importedProjects.length, config: next });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Google Drive import failed.' });
  }
});

async function start() {
  const distDir = path.join(__dirname, 'dist');
  const isDev = process.env.NODE_ENV !== 'production' && !process.env.SERVE_DIST;

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Film Studio server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  start();
}

export default app;
