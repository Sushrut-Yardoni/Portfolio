export interface FilmProject {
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

export interface HeroConfig {
  tagline: string;
  headline: string;
  primaryCta: string;
  secondaryCta: string;
  posterUrl: string;
}

export interface StatementConfig {
  prefix: string;
  pillText: string;
  suffix: string;
}

export interface AboutConfig {
  sectionTitle: string;
  headline: string;
  bio: string;
  base: string;
  focus: string;
  pipeline: string;
  imageUrl: string;
  imageCaptionLeft: string;
  imageCaptionRight: string;
}

export interface ProcessStage {
  index: string;
  traditional: string;
  traditionalDetail: string;
  ai: string;
  aiDetail: string;
}

export interface CreativeStage {
  index: string;
  title: string;
  lens: string;
  summary: string;
}

export interface ProcessConfig {
  bannerLeft: string;
  bannerRight: string;
  bannerSub: string;
  heading: string;
  bio: string;
  tools: string[];
  stages: ProcessStage[];
  creativeStages: CreativeStage[];
}

export interface ToolkitCapability {
  name: string;
  note: string;
}

export interface ToolkitConfig {
  heading: string;
  subtitle: string;
  capabilities: ToolkitCapability[];
}

export interface ContactConfig {
  headline: string;
  linkedinUrl: string;
  instagramUrl: string;
  copyright: string;
}

export interface SectionVisibility {
  hero: boolean;
  about: boolean;
  statement: boolean;
  showreel: boolean;
  works: boolean;
  archiveCta: boolean;
  process: boolean;
  toolkit: boolean;
  contact: boolean;
}

export interface StudioConfig {
  filmmakerName: string;
  heroVideoUrl: string;
  showreelUrl: string;
  showreelTitle: string;
  showreelSubtitle: string;
  worksTitle: string;
  worksSubtitle: string;
  contactEmail: string;
  sections: SectionVisibility;
  hero: HeroConfig;
  statement: StatementConfig;
  about: AboutConfig;
  process: ProcessConfig;
  toolkit: ToolkitConfig;
  contact: ContactConfig;
  projects: FilmProject[];
}
