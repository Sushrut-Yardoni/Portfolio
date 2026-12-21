import { upload } from '@vercel/blob/client';
import { FilmProject, StudioConfig } from '../types/portfolio';

const STORAGE_KEY = 'luxury_ai_film_studio_v1';
export const STUDIO_UPDATES_CHANNEL = 'luxury_ai_studio_updates';

export const DEFAULT_CONFIG: StudioConfig = {
  filmmakerName: 'Parth Kulkarni',
  heroVideoUrl: '/videos/showreel_2026.mp4',
  showreelUrl: '/videos/showreel_2026.mp4',
  showreelTitle: '2026 Director’s AI Cinema Reel',
  showreelSubtitle:
    'Two minutes of synthetic cinematography, neural lighting studies, and commercial AI direction.',
  worksTitle: 'SELECTED WORKS',
  worksSubtitle:
    'Each film pairs bespoke neural generation pipelines with classical cinematography and theatrical grading.',
  contactEmail: 'studio@parthkulkarni.film',
  sections: {
    hero: true,
    about: true,
    statement: true,
    showreel: true,
    works: true,
    archiveCta: true,
    process: true,
    toolkit: true,
    contact: true,
  },
  hero: {
    tagline: 'Creative Direction | AI Filmmaking | Visual Storytelling',
    headline: 'CREATING WORLDS BEYOND IMAGINATION.',
    primaryCta: 'Watch 2026 Showreel',
    secondaryCta: 'Explore Selected Works',
    posterUrl: '/assets/plates/lens-core-video.png',
  },
  statement: {
    prefix: 'Directing films that make audiences',
    pillText: 'pause',
    suffix: 'and feel every frame.',
  },
  about: {
    sectionTitle: 'IMAGINATION IS MY CREATIVE ENGINE.',
    headline: 'Directing generative cinema with human restraint.',
    bio: 'I’m Parth Kulkarni, an AI Filmmaker and Visual Storyteller working at the intersection of classical cinematography and neural synthesis. Every project starts with lens grammar, chiaroscuro lighting, and emotional pacing—then uses bespoke diffusion models, motion control, and 35mm finishing to build worlds that feel filmed, not prompted.',
    base: 'Mumbai · Los Angeles · Worldwide',
    focus: 'AI Brand Films, Sci-Fi Shorts & Music Videos',
    pipeline: 'Runway Gen-3 · Kling · ComfyUI · Resolve ACEScc',
    imageUrl: '/assets/plates/lens-core-video.png',
    imageCaptionLeft: '35mm Anamorphic Grammar',
    imageCaptionRight: 'Neural Synthesis',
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
    creativeStages: [
      {
        index: '01',
        title: 'CONCEPT',
        lens: '24mm f/2.8',
        summary: 'Distilling the emotional thesis, brand truth, and visual hook before opening any generative tool.',
      },
      {
        index: '02',
        title: 'STORY',
        lens: '35mm f/2.0',
        summary: 'Pacing beats, dramatic tension, and narrative blocking structured for 24fps cinema rhythm.',
      },
      {
        index: '03',
        title: 'WORLD BUILDING',
        lens: '40mm Anamorphic',
        summary: 'Establishing architecture, chiaroscuro lighting ratios, atmosphere, and spatial continuity.',
      },
      {
        index: '04',
        title: 'AI GENERATION',
        lens: '50mm Anamorphic',
        summary: 'Bespoke LoRA training, depth-conditioned motion control, and multi-pass neural synthesis.',
      },
      {
        index: '05',
        title: 'ART DIRECTION',
        lens: '65mm f/1.8',
        summary: 'Curating frame-by-frame composition, wardrobe texture, optical aberration, and lens flare.',
      },
      {
        index: '06',
        title: 'FINAL FILM',
        lens: '85mm f/1.4 · ACEScc',
        summary: '35mm Kodak print emulation, hybrid compositing, spatial sound pressure, and theatrical mastering.',
      },
    ],
  },
  toolkit: {
    heading: 'SKILLS & CREATIVE TOOLKIT',
    subtitle:
      'Select a discipline to inspect how classical filmmaking craft connects to the confirmed production stack.',
    capabilities: [
      { name: 'Creative Direction', note: 'End-to-end visual leadership from treatment to theatrical master.' },
      { name: 'AI Filmmaking', note: 'Bespoke diffusion pipelines engineered for narrative continuity.' },
      { name: 'Visual Storytelling', note: 'Emotional pacing, shot economy, and dramatic framing.' },
      { name: 'Cinematography', note: 'Anamorphic lens grammar, chiaroscuro lighting, and camera choreography.' },
      { name: 'Art Direction', note: 'Cohesive world design, texture discipline, and palette architecture.' },
      { name: 'Generative AI', note: 'Custom LoRAs, depth-conditioned synthesis, and temporal consistency.' },
      { name: 'Motion Design', note: 'Kinetic typography, 3D spatial transitions, and title sequences.' },
      { name: 'Video Editing', note: 'High-retention rhythmic cutting and sound-driven editorial pacing.' },
      { name: '3D Visualisation', note: 'Pre-visualization, camera blocking, and real-time WebGL environments.' },
    ],
  },
  contact: {
    headline: "LET'S CREATE SOMETHING IMPOSSIBLE.",
    linkedinUrl: 'https://www.linkedin.com',
    instagramUrl: 'https://www.instagram.com',
    copyright: '© 2026 Parth Kulkarni · Creative Direction & AI Cinema',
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

export function broadcastStudioUpdate() {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(STUDIO_UPDATES_CHANNEL);
      ch.postMessage({ type: 'updated', ts: Date.now() });
      ch.close();
    }
  } catch {}
}

export function normalizeStudioConfig(parsed: Partial<StudioConfig> | null | undefined): StudioConfig {
  if (!parsed) return DEFAULT_CONFIG;
  return {
    ...DEFAULT_CONFIG,
    ...parsed,
    sections: {
      ...DEFAULT_CONFIG.sections,
      ...(parsed.sections || {}),
    },
    hero: {
      ...DEFAULT_CONFIG.hero,
      ...(parsed.hero || {}),
    },
    statement: {
      ...DEFAULT_CONFIG.statement,
      ...(parsed.statement || {}),
    },
    about: {
      ...DEFAULT_CONFIG.about,
      ...(parsed.about || {}),
    },
    process: {
      ...DEFAULT_CONFIG.process,
      ...(parsed.process || {}),
      tools: Array.isArray(parsed.process?.tools)
        ? parsed.process.tools
        : DEFAULT_CONFIG.process.tools,
      stages: Array.isArray(parsed.process?.stages)
        ? parsed.process.stages
        : DEFAULT_CONFIG.process.stages,
      creativeStages: Array.isArray(parsed.process?.creativeStages) && parsed.process.creativeStages.length > 0
        ? parsed.process.creativeStages
        : DEFAULT_CONFIG.process.creativeStages,
    },
    toolkit: {
      ...DEFAULT_CONFIG.toolkit,
      ...(parsed.toolkit || {}),
      capabilities: Array.isArray(parsed.toolkit?.capabilities) && parsed.toolkit.capabilities.length > 0
        ? parsed.toolkit.capabilities
        : DEFAULT_CONFIG.toolkit.capabilities,
    },
    contact: {
      ...DEFAULT_CONFIG.contact,
      ...(parsed.contact || {}),
    },
    projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_CONFIG.projects,
  };
}

export function loadStudioConfig(): StudioConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return normalizeStudioConfig(JSON.parse(raw) as Partial<StudioConfig>);
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveStudioConfig(config: StudioConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {}
}

export async function fetchStudioConfig(): Promise<StudioConfig> {
  try {
    const res = await fetch('/api/portfolio', { cache: 'no-store' });
    if (res.ok) {
      const data = normalizeStudioConfig((await res.json()) as Partial<StudioConfig>);
      saveStudioConfig(data);
      return data;
    }
  } catch {}
  return loadStudioConfig();
}

export async function updatePortfolioRemote(config: StudioConfig): Promise<StudioConfig> {
  saveStudioConfig(config);
  try {
    const res = await fetch('/api/portfolio', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (res.ok) {
      const data = normalizeStudioConfig((await res.json()) as Partial<StudioConfig>);
      saveStudioConfig(data);
      broadcastStudioUpdate();
      return data;
    }
  } catch {}
  broadcastStudioUpdate();
  return config;
}

export async function createProjectRemote(
  project: Omit<FilmProject, 'id'>,
  fallbackConfig: StudioConfig
): Promise<StudioConfig> {
  try {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.config) {
        const normalized = normalizeStudioConfig(data.config as Partial<StudioConfig>);
        saveStudioConfig(normalized);
        broadcastStudioUpdate();
        return normalized;
      }
    }
  } catch {}

  const id =
    project.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'film';
  const next: StudioConfig = {
    ...fallbackConfig,
    projects: [{ ...project, id: `${id}-${Date.now().toString().slice(-4)}` }, ...fallbackConfig.projects],
  };
  saveStudioConfig(next);
  broadcastStudioUpdate();
  return next;
}

export async function updateProjectRemote(
  id: string,
  project: Omit<FilmProject, 'id'>,
  fallbackConfig: StudioConfig
): Promise<StudioConfig> {
  try {
    const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.config) {
        const normalized = normalizeStudioConfig(data.config as Partial<StudioConfig>);
        saveStudioConfig(normalized);
        broadcastStudioUpdate();
        return normalized;
      }
    }
  } catch {}

  const next: StudioConfig = {
    ...fallbackConfig,
    projects: fallbackConfig.projects.map((p) => (p.id === id ? { ...project, id } : p)),
  };
  saveStudioConfig(next);
  broadcastStudioUpdate();
  return next;
}

export async function deleteProjectRemote(
  id: string,
  fallbackConfig: StudioConfig
): Promise<StudioConfig> {
  try {
    const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.config) {
        const normalized = normalizeStudioConfig(data.config as Partial<StudioConfig>);
        saveStudioConfig(normalized);
        broadcastStudioUpdate();
        return normalized;
      }
    }
  } catch {}

  const next: StudioConfig = {
    ...fallbackConfig,
    projects: fallbackConfig.projects.filter((p) => p.id !== id),
  };
  saveStudioConfig(next);
  broadcastStudioUpdate();
  return next;
}

export async function resetStudioConfigRemote(): Promise<StudioConfig> {
  try {
    const res = await fetch('/api/portfolio/reset', { method: 'POST' });
    if (res.ok) {
      const data = normalizeStudioConfig((await res.json()) as Partial<StudioConfig>);
      saveStudioConfig(data);
      broadcastStudioUpdate();
      return data;
    }
  } catch {}
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  broadcastStudioUpdate();
  return DEFAULT_CONFIG;
}

export async function uploadMediaFile(
  file: File,
  onProgress?: (percent: number, stage?: string) => void
): Promise<string> {
  onProgress?.(2, 'Preparing upload...');
  // Prefer direct-to-Vercel-Blob client upload so large MP4s and images bypass serverless 4.5MB limits
  try {
    const blob = await upload(file.name, file, {
      access: 'public',
      handleUploadUrl: '/api/blob/upload',
      onUploadProgress: ({ percentage }) => {
        // Reserve 95-100% for server-side completion callback so 100% only shows when URL is ready
        const scaled = Math.min(95, Math.max(2, Math.round(percentage * 0.95)));
        const stage = scaled >= 95 ? 'Finalizing video...' : 'Uploading...';
        onProgress?.(scaled, stage);
      },
    });
    if (blob?.url) {
      onProgress?.(100, 'Complete');
      return blob.url;
    }
  } catch {
    // Fall back to local Express /api/upload when running locally without BLOB_READ_WRITE_TOKEN
  }

  const contentBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  const url = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const scaled = Math.min(95, Math.max(5, Math.round((e.loaded / e.total) * 95)));
        onProgress?.(scaled, scaled >= 95 ? 'Finalizing...' : 'Uploading...');
      }
    };
    xhr.onload = () => {
      let data: any = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && data?.url) {
        onProgress?.(100, 'Complete');
        resolve(data.url);
      } else {
        reject(new Error(data?.error || `Upload failed (HTTP ${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(JSON.stringify({ filename: file.name, contentBase64 }));
  });

  return url;
}

export const OWNER_PASSCODE = 'studio2026';
