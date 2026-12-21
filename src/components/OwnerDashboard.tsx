import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  RotateCcw,
  Save,
  Mail,
  Upload,
  Film,
  Copy,
  Check,
  Send,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  X,
  ChevronDown,
} from 'lucide-react';
import { FilmProject, ProcessStage, SectionVisibility, StudioConfig } from '../types/portfolio';
import { InquiryRecord, InquiryStatus } from '../utils/inquiryUtils';
import { GoogleDriveSyncPanel } from './GoogleDriveSyncPanel';
import {
  createProjectRemote,
  deleteProjectRemote,
  OWNER_PASSCODE,
  resetStudioConfigRemote,
  updatePortfolioRemote,
  updateProjectRemote,
  uploadMediaFile,
} from '../data/portfolioStore';

interface OwnerDashboardProps {
  config: StudioConfig;
  onUpdateConfig: (next: StudioConfig) => void;
  onExit: () => void;
}

const EMPTY_FORM: Omit<FilmProject, 'id'> = {
  title: '',
  category: 'AI Short Film',
  year: '2026',
  duration: '02:00',
  aspect: 'wide',
  description: '',
  tools: ['Runway Gen-3', 'ComfyUI'],
  thumbnailUrl: '/assets/aistudio/image_14864d62.png',
  videoUrl: '/videos/commercial_apex.mp4',
};

const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-studio-passcode': OWNER_PASSCODE,
};

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  config,
  onUpdateConfig,
  onExit,
}) => {
  const [activeTab, setActiveTab] = useState<'films' | 'about' | 'process' | 'inquiries'>('films');

  const [showreelUrl, setShowreelUrl] = useState(config.showreelUrl);
  const [showreelTitle, setShowreelTitle] = useState(config.showreelTitle);
  const [showreelSubtitle, setShowreelSubtitle] = useState(config.showreelSubtitle);
  const [heroVideoUrl, setHeroVideoUrl] = useState(config.heroVideoUrl);
  const [heroTagline, setHeroTagline] = useState(config.hero.tagline);
  const [heroHeadline, setHeroHeadline] = useState(config.hero.headline);
  const [heroPrimaryCta, setHeroPrimaryCta] = useState(config.hero.primaryCta);
  const [heroSecondaryCta, setHeroSecondaryCta] = useState(config.hero.secondaryCta);
  const [heroPosterUrl, setHeroPosterUrl] = useState(config.hero.posterUrl);
  const [worksTitle, setWorksTitle] = useState(config.worksTitle);
  const [worksSubtitle, setWorksSubtitle] = useState(config.worksSubtitle);
  const [stmtPrefix, setStmtPrefix] = useState(config.statement.prefix);
  const [stmtPill, setStmtPill] = useState(config.statement.pillText);
  const [stmtSuffix, setStmtSuffix] = useState(config.statement.suffix);

  const [filmmakerName, setFilmmakerName] = useState(config.filmmakerName);
  const [aboutSectionTitle, setAboutSectionTitle] = useState(config.about.sectionTitle);
  const [aboutHeadline, setAboutHeadline] = useState(config.about.headline);
  const [aboutBio, setAboutBio] = useState(config.about.bio);
  const [aboutBase, setAboutBase] = useState(config.about.base);
  const [aboutFocus, setAboutFocus] = useState(config.about.focus);
  const [aboutPipeline, setAboutPipeline] = useState(config.about.pipeline);
  const [aboutImageUrl, setAboutImageUrl] = useState(config.about.imageUrl);
  const [aboutCaptionLeft, setAboutCaptionLeft] = useState(config.about.imageCaptionLeft);
  const [aboutCaptionRight, setAboutCaptionRight] = useState(config.about.imageCaptionRight);

  // Process & Toolkit state
  const [procBannerLeft, setProcBannerLeft] = useState(config.process.bannerLeft);
  const [procBannerRight, setProcBannerRight] = useState(config.process.bannerRight);
  const [procBannerSub, setProcBannerSub] = useState(config.process.bannerSub);
  const [procHeading, setProcHeading] = useState(config.process.heading);
  const [procBio, setProcBio] = useState(config.process.bio);
  const [procToolsText, setProcToolsText] = useState(config.process.tools.join(', '));
  const [procStages, setProcStages] = useState<ProcessStage[]>(config.process.stages);
  const [creativeStages, setCreativeStages] = useState(config.process.creativeStages);
  const [toolkitHeading, setToolkitHeading] = useState(config.toolkit.heading);
  const [toolkitSubtitle, setToolkitSubtitle] = useState(config.toolkit.subtitle);
  const [capabilities, setCapabilities] = useState(config.toolkit.capabilities);

  // Contact & Footer state
  const [contactHeadline, setContactHeadline] = useState(config.contact.headline);
  const [linkedinUrl, setLinkedinUrl] = useState(config.contact.linkedinUrl);
  const [instagramUrl, setInstagramUrl] = useState(config.contact.instagramUrl);
  const [footerCopyright, setFooterCopyright] = useState(config.contact.copyright);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadStage, setUploadStage] = useState<string>('Uploading...');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showreelPanelOpen, setShowreelPanelOpen] = useState(false);
  const [skillModal, setSkillModal] = useState<{
    mode: 'add' | 'edit';
    index?: number;
    name: string;
    note: string;
  } | null>(null);
  const [form, setForm] = useState<Omit<FilmProject, 'id'>>(EMPTY_FORM);
  const [toolsText, setToolsText] = useState(EMPTY_FORM.tools.join(', '));
  const [editForm, setEditForm] = useState<Omit<FilmProject, 'id'>>(EMPTY_FORM);
  const [editToolsText, setEditToolsText] = useState('');

  useEffect(() => {
    if (!editingId && !showAddModal && !skillModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingId(null);
        setShowAddModal(false);
        setSkillModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    const handleToggleSection = async (key: keyof SectionVisibility) => {
    const nextSections: SectionVisibility = {
      ...config.sections,
      [key]: !config.sections[key],
    };
    const next = await updatePortfolioRemote({
      ...config,
      sections: nextSections,
    });
    onUpdateConfig(next);
    notify(
      `${key.charAt(0).toUpperCase() + key.slice(1)} section ${
        nextSections[key] ? 'enabled' : 'disabled'
      }`
    );
  };

  return () => window.removeEventListener('keydown', onKey);
  }, [editingId, showAddModal, skillModal]);

  // Inquiries & Alerts state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [ownerEmail, setOwnerEmail] = useState(config.contactEmail);
  const [autoNotify, setAutoNotify] = useState(true);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [availableVideos, setAvailableVideos] = useState<
    Array<{ label: string; url: string; source: 'library' | 'upload' }>
  >([]);

  const loadAvailableVideos = async () => {
    try {
      const res = await fetch('/api/media/videos', { headers: ADMIN_HEADERS });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.videos)) {
        setAvailableVideos(data.videos);
      }
    } catch {}
  };

  useEffect(() => {
    setShowreelUrl(config.showreelUrl);
    setShowreelTitle(config.showreelTitle);
    setShowreelSubtitle(config.showreelSubtitle);
    setHeroVideoUrl(config.heroVideoUrl);
    setHeroTagline(config.hero.tagline);
    setHeroHeadline(config.hero.headline);
    setHeroPrimaryCta(config.hero.primaryCta);
    setHeroSecondaryCta(config.hero.secondaryCta);
    setHeroPosterUrl(config.hero.posterUrl);
    setWorksTitle(config.worksTitle);
    setWorksSubtitle(config.worksSubtitle);
    setStmtPrefix(config.statement.prefix);
    setStmtPill(config.statement.pillText);
    setStmtSuffix(config.statement.suffix);
    setFilmmakerName(config.filmmakerName);
    setAboutSectionTitle(config.about.sectionTitle);
    setAboutHeadline(config.about.headline);
    setAboutBio(config.about.bio);
    setAboutBase(config.about.base);
    setAboutFocus(config.about.focus);
    setAboutPipeline(config.about.pipeline);
    setAboutImageUrl(config.about.imageUrl);
    setAboutCaptionLeft(config.about.imageCaptionLeft);
    setAboutCaptionRight(config.about.imageCaptionRight);
    setProcBannerLeft(config.process.bannerLeft);
    setProcBannerRight(config.process.bannerRight);
    setProcBannerSub(config.process.bannerSub);
    setProcHeading(config.process.heading);
    setProcBio(config.process.bio);
    setProcToolsText(config.process.tools.join(', '));
    setProcStages(config.process.stages);
    setCreativeStages(config.process.creativeStages);
    setToolkitHeading(config.toolkit.heading);
    setToolkitSubtitle(config.toolkit.subtitle);
    setCapabilities(config.toolkit.capabilities);
    setContactHeadline(config.contact.headline);
    setLinkedinUrl(config.contact.linkedinUrl);
    setInstagramUrl(config.contact.instagramUrl);
    setFooterCopyright(config.contact.copyright);
  }, [config]);

  const handleSaveSkillModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillModal) return;
    const trimmedName = skillModal.name.trim();
    if (!trimmedName) return;
    const trimmedNote = skillModal.note.trim();

    const nextCaps =
      skillModal.mode === 'add'
        ? [...capabilities, { name: trimmedName, note: trimmedNote }]
        : capabilities.map((c, idx) =>
            idx === skillModal.index ? { name: trimmedName, note: trimmedNote } : c
          );

    setCapabilities(nextCaps);
    setSkillModal(null);
    const next = await updatePortfolioRemote({
      ...config,
      toolkit: {
        heading: toolkitHeading.trim() || config.toolkit.heading,
        subtitle: toolkitSubtitle.trim() || config.toolkit.subtitle,
        capabilities: nextCaps,
      },
    });
    onUpdateConfig(next);
    notify(skillModal.mode === 'add' ? 'Skill added to toolkit' : 'Skill updated');
  };

  const handleRemoveSkill = async (idx: number) => {
    const nextCaps = capabilities.filter((_, i) => i !== idx);
    setCapabilities(nextCaps);
    const next = await updatePortfolioRemote({
      ...config,
      toolkit: {
        heading: toolkitHeading.trim() || config.toolkit.heading,
        subtitle: toolkitSubtitle.trim() || config.toolkit.subtitle,
        capabilities: nextCaps,
      },
    });
    onUpdateConfig(next);
    notify('Skill removed');
  };

  const handleSaveProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTools = procToolsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const next = await updatePortfolioRemote({
      ...config,
      process: {
        bannerLeft: procBannerLeft.trim() || config.process.bannerLeft,
        bannerRight: procBannerRight.trim() || config.process.bannerRight,
        bannerSub: procBannerSub.trim() || config.process.bannerSub,
        heading: procHeading.trim() || config.process.heading,
        bio: procBio.trim() || config.process.bio,
        tools: parsedTools,
        stages: procStages,
        creativeStages,
      },
      toolkit: {
        heading: toolkitHeading.trim() || config.toolkit.heading,
        subtitle: toolkitSubtitle.trim() || config.toolkit.subtitle,
        capabilities,
      },
    });
    onUpdateConfig(next);
    notify('Process & Toolkit saved');
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = await updatePortfolioRemote({
      ...config,
      filmmakerName: filmmakerName.trim() || config.filmmakerName,
      about: {
        sectionTitle: aboutSectionTitle.trim() || config.about.sectionTitle,
        headline: aboutHeadline.trim() || config.about.headline,
        bio: aboutBio.trim() || config.about.bio,
        base: aboutBase.trim() || config.about.base,
        focus: aboutFocus.trim() || config.about.focus,
        pipeline: aboutPipeline.trim() || config.about.pipeline,
        imageUrl: aboutImageUrl.trim() || config.about.imageUrl,
        imageCaptionLeft: aboutCaptionLeft.trim() || config.about.imageCaptionLeft,
        imageCaptionRight: aboutCaptionRight.trim() || config.about.imageCaptionRight,
      },
    });
    onUpdateConfig(next);
    notify('About & Identity saved');
  };

  const handleSaveContactFooter = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = await updatePortfolioRemote({
      ...config,
      contactEmail: ownerEmail.trim() || config.contactEmail,
      contact: {
        headline: contactHeadline.trim() || config.contact.headline,
        linkedinUrl: linkedinUrl.trim(),
        instagramUrl: instagramUrl.trim(),
        copyright: footerCopyright.trim() || config.contact.copyright,
      },
    });
    onUpdateConfig(next);
    notify('Contact & Footer saved');
  };

  const loadInquiriesAndSettings = async () => {
    try {
      const res = await fetch('/api/inquiries', { headers: ADMIN_HEADERS });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.inquiries)) {
        setInquiries(data.inquiries);
      }
      if (data?.settings) {
        setOwnerEmail(data.settings.owner_email || config.contactEmail);
        setAutoNotify(Boolean(data.settings.auto_notify));
      }
    } catch {}
  };

  useEffect(() => {
    loadInquiriesAndSettings();
    loadAvailableVideos();
  }, []);

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;

  const notify = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2800);
  };

  const handleFileUpload = async (
    file: File | undefined,
    fieldKey:
      | 'showreel'
      | 'hero'
      | 'heroPoster'
      | 'aboutImage'
      | 'projectVideo'
      | 'projectThumb'
      | 'editProjectVideo'
      | 'editProjectThumb'
  ) => {
    if (!file) return;
    setUploadingField(fieldKey);
    setUploadProgress(2);
    setUploadStage('Preparing upload...');
    try {
      const url = await uploadMediaFile(file, (pct, stage) => {
        setUploadProgress(pct);
        if (stage) setUploadStage(stage);
      });
      if (fieldKey === 'showreel') setShowreelUrl(url);
      if (fieldKey === 'hero') setHeroVideoUrl(url);
      if (fieldKey === 'heroPoster') setHeroPosterUrl(url);
      if (fieldKey === 'aboutImage') setAboutImageUrl(url);
      if (fieldKey === 'projectVideo') setForm((prev) => ({ ...prev, videoUrl: url }));
      if (fieldKey === 'projectThumb') setForm((prev) => ({ ...prev, thumbnailUrl: url }));
      if (fieldKey === 'editProjectVideo') setEditForm((prev) => ({ ...prev, videoUrl: url }));
      if (fieldKey === 'editProjectThumb') setEditForm((prev) => ({ ...prev, thumbnailUrl: url }));
      loadAvailableVideos();
      notify(`Uploaded ${file.name}`);
    } catch (err: any) {
      notify(err?.message || 'Upload failed');
    } finally {
      setUploadingField(null);
      setUploadProgress(null);
      setUploadStage('Uploading...');
    }
  };

  const handleSaveGlobalMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = await updatePortfolioRemote({
      ...config,
      showreelUrl: showreelUrl.trim() || config.showreelUrl,
      showreelTitle: showreelTitle.trim() || config.showreelTitle,
      showreelSubtitle: showreelSubtitle.trim() || config.showreelSubtitle,
      heroVideoUrl: heroVideoUrl.trim() || config.heroVideoUrl,
      worksTitle: worksTitle.trim() || config.worksTitle,
      worksSubtitle: worksSubtitle.trim() || config.worksSubtitle,
      hero: {
        tagline: heroTagline.trim() || config.hero.tagline,
        headline: heroHeadline.trim() || config.hero.headline,
        primaryCta: heroPrimaryCta.trim() || config.hero.primaryCta,
        secondaryCta: heroSecondaryCta.trim() || config.hero.secondaryCta,
        posterUrl: heroPosterUrl.trim() || config.hero.posterUrl,
      },
      statement: {
        prefix: stmtPrefix.trim() || config.statement.prefix,
        pillText: stmtPill.trim() || config.statement.pillText,
        suffix: stmtSuffix.trim() || config.statement.suffix,
      },
    });
    onUpdateConfig(next);
    notify('Hero, Showreel & Works settings saved');
  };

  const handleEditProject = (proj: FilmProject) => {
    setEditingId(proj.id);
    setEditForm({
      title: proj.title,
      category: proj.category,
      year: proj.year,
      duration: proj.duration,
      aspect: proj.aspect,
      description: proj.description,
      tools: proj.tools,
      thumbnailUrl: proj.thumbnailUrl,
      videoUrl: proj.videoUrl,
      role: proj.role || '',
      processSummary: proj.processSummary || '',
    });
    setEditToolsText(proj.tools.join(', '));
  };

  const handleDeleteProject = async (id: string) => {
    const next = await deleteProjectRemote(id, config);
    onUpdateConfig(next);
    if (editingId === id) {
      setEditingId(null);
    }
    notify('Project deleted');
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTools = toolsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Omit<FilmProject, 'id'> & { id?: string } = { ...form, tools: parsedTools };
    const projectId = `${
      payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'film'
    }-${Date.now().toString().slice(-4)}`;
    payload.id = projectId;
    const optimisticNext: StudioConfig = {
      ...config,
      projects: [{ ...payload, id: projectId }, ...config.projects],
    };

    onUpdateConfig(optimisticNext);
    notify('New project added');
    setShowAddModal(false);
    setForm(EMPTY_FORM);
    setToolsText(EMPTY_FORM.tools.join(', '));

    const next = await createProjectRemote(payload, optimisticNext);
    onUpdateConfig(next);
  };

  const handleSaveEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const parsedTools = editToolsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Omit<FilmProject, 'id'> = { ...editForm, tools: parsedTools };
    const targetId = editingId;
    const optimisticNext: StudioConfig = {
      ...config,
      projects: config.projects.map((p) => (p.id === targetId ? { ...payload, id: targetId } : p)),
    };

    onUpdateConfig(optimisticNext);
    notify('Project updated');
    setEditingId(null);

    const next = await updateProjectRemote(targetId, payload, optimisticNext);
    onUpdateConfig(next);
  };

  const handleReset = async () => {
    const fresh = await resetStudioConfigRemote();
    onUpdateConfig(fresh);
    notify('Restored default studio archive');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsFeedback(null);
    try {
      const res = await fetch('/api/settings/notifications', {
        method: 'PUT',
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ owner_email: ownerEmail, auto_notify: autoNotify }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Could not save email settings.');
      }
      onUpdateConfig({
        ...config,
        contactEmail: data.settings.owner_email,
      });
      setSettingsFeedback({
        type: 'success',
        text: `Saved alerts for ${data.settings.owner_email} (${
          data.settings.auto_notify ? 'auto-notify active' : 'paused'
        }).`,
      });
    } catch (err: any) {
      setSettingsFeedback({
        type: 'error',
        text: err?.message || 'Failed to save notification settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    setSettingsFeedback(null);
    try {
      const res = await fetch('/api/settings/notifications/test', {
        method: 'POST',
        headers: ADMIN_HEADERS,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'Test email could not be dispatched.');
      }
      setSettingsFeedback({
        type: 'success',
        text: data.message || 'Test alert email sent successfully.',
      });
    } catch (err: any) {
      setSettingsFeedback({
        type: 'error',
        text: err?.message || 'Test email failed.',
      });
    } finally {
      setSendingTest(false);
    }
  };

  const handleToggleInquiryStatus = async (inq: InquiryRecord) => {
    const nextStatus: InquiryStatus = inq.status === 'new' ? 'contacted' : 'new';
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(inq.id)}`, {
        method: 'PUT',
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((item) =>
            item.id === inq.id ? { ...item, status: nextStatus } : item
          )
        );
      }
    } catch {}
  };

  const handleCopyDetails = async (inq: InquiryRecord) => {
    try {
      await navigator.clipboard.writeText(inq.formatted_message);
      setCopiedId(inq.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: ADMIN_HEADERS,
      });
      if (res.ok) {
        setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      }
    } catch {}
  };

  const handleToggleSection = async (key: keyof SectionVisibility) => {
    const nextSections: SectionVisibility = {
      ...config.sections,
      [key]: !config.sections[key],
    };
    const next = await updatePortfolioRemote({
      ...config,
      sections: nextSections,
    });
    onUpdateConfig(next);
    notify(
      `${key.charAt(0).toUpperCase() + key.slice(1)} section ${
        nextSections[key] ? 'enabled' : 'disabled'
      }`
    );
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] px-5 sm:px-10 lg:px-16 py-10">
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27272A] pb-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-[#FAFAFA]">
              Studio Archive &amp; Direction Console
            </h1>
            <p className="mt-1 text-xs font-mono uppercase tracking-[0.18em] text-[#A1A1AA]">
              {config.projects.length} Films · {config.process.tools.length} Toolkit Tools · {unreadCount} Unread Inquiries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {savedNotice && (
              <span className="rounded-full border border-[#F59E0B]/40 bg-[#18181B] px-3 py-1.5 text-xs text-[#F59E0B]">
                {savedNotice}
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#27272A] bg-[#18181B] px-4 py-2 text-xs text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F59E0B] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Site</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-b border-[#27272A] pb-5">
          <button
            type="button"
            onClick={() => setActiveTab('films')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'films'
                ? 'bg-[#F59E0B] text-[#09090B] font-semibold'
                : 'border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Films &amp; Showreel ({config.projects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'about'
                ? 'bg-[#F59E0B] text-[#09090B] font-semibold'
                : 'border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <span>About &amp; Identity</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('process')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'process'
                ? 'bg-[#F59E0B] text-[#09090B] font-semibold'
                : 'border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <span>Process &amp; Toolkit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('inquiries');
              loadInquiriesAndSettings();
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'inquiries'
                ? 'bg-[#F59E0B] text-[#09090B] font-semibold'
                : 'border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#FAFAFA]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Inquiries &amp; Alerts ({inquiries.length})</span>
            {unreadCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  activeTab === 'inquiries'
                    ? 'bg-[#09090B] text-[#F59E0B]'
                    : 'bg-[#F59E0B] text-[#09090B]'
                }`}
              >
                {unreadCount} new
              </span>
            )}
          </button>
        </div>

        {/* Section Visibility Controls (Enable / Disable any portfolio section) */}
        <div className="mt-5 rounded-xl border border-[#27272A] bg-[#18181B]/70 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#F59E0B]">
              Portfolio Section Visibility
            </span>
            <span className="text-[11px] text-[#A1A1AA]">
              Click any section to enable or hide it on the live portfolio
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['hero', 'Hero'],
                ['about', 'About'],
                ['statement', 'Statement'],
                ['showreel', 'Showreel'],
                ['works', 'Selected Works'],
                ['archiveCta', 'Archive Folder'],
                ['process', 'Process'],
                ['toolkit', 'Skills & Toolkit'],
                ['contact', 'Contact & Footer'],
              ] as Array<[keyof SectionVisibility, string]>
            ).map(([key, label]) => {
              const enabled = config.sections[key] !== false;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={enabled}
                  onClick={() => handleToggleSection(key)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    enabled
                      ? 'border border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FAFAFA] hover:bg-[#F59E0B]/25'
                      : 'border border-[#27272A] bg-[#09090B] text-[#71717A] hover:text-[#A1A1AA]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      enabled ? 'bg-[#F59E0B]' : 'bg-[#3F3F46]'
                    }`}
                  />
                  <span className={enabled ? '' : 'line-through'}>{label}</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider opacity-75">
                    {enabled ? 'ON' : 'OFF'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === 'films' ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Showreel & Hero Settings + Add/Edit Project Form */}
            <div className="lg:col-span-5 space-y-8">
              <form
                onSubmit={handleSaveGlobalMedia}
                className="rounded-xl border border-[#27272A] bg-[#18181B] p-6"
              >
                <button
                  type="button"
                  aria-expanded={showreelPanelOpen}
                  onClick={() => setShowreelPanelOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <h2 className="font-display text-xl text-[#FAFAFA]">
                      Primary Showreel &amp; Hero Loop
                    </h2>
                    <p className="mt-1 text-[11px] text-[#A1A1AA]">
                      {showreelPanelOpen ? 'Click to collapse' : 'Click to expand Hero, Showreel & Copy settings'}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#F59E0B] transition-transform duration-200 ${
                      showreelPanelOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showreelPanelOpen && (
                  <div className="mt-5 space-y-4 border-t border-[#27272A] pt-5">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Showreel Title
                  </label>
                  <input
                    type="text"
                    value={showreelTitle}
                    onChange={(e) => setShowreelTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                      Showreel Video URL or Upload
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                      <Upload className="h-3 w-3" />
                      <span>{uploadingField === 'showreel' ? 'Uploading...' : 'Upload MP4'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'showreel')}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={showreelUrl}
                    onChange={(e) => setShowreelUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                      Hero Background Video (Select or Upload)
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                      <Upload className="h-3 w-3" />
                      <span>{uploadingField === 'hero' ? 'Uploading...' : 'Upload MP4'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'hero')}
                      />
                    </label>
                  </div>

                  <select
                    aria-label="Select uploaded or studio video for Hero background"
                    value={
                      availableVideos.some((v) => v.url === heroVideoUrl) ||
                      config.projects.some((p) => p.videoUrl === heroVideoUrl)
                        ? heroVideoUrl
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) setHeroVideoUrl(e.target.value);
                    }}
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  >
                    <option value="">-- Choose from uploaded / studio videos --</option>
                    {availableVideos.map((v) => (
                      <option key={v.url} value={v.url}>
                        [{v.source === 'upload' ? 'Uploaded' : 'Studio'}] {v.label}
                      </option>
                    ))}
                    {config.projects
                      .filter((p) => p.videoUrl && !availableVideos.some((v) => v.url === p.videoUrl))
                      .map((p) => (
                        <option key={p.id} value={p.videoUrl}>
                          [Project] {p.title}
                        </option>
                      ))}
                  </select>

                  <input
                    type="text"
                    value={heroVideoUrl}
                    onChange={(e) => setHeroVideoUrl(e.target.value)}
                    placeholder="Or paste custom video URL..."
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />

                  {heroVideoUrl && (
                    <div className="overflow-hidden rounded-md border border-[#27272A] bg-black">
                      <video
                        key={heroVideoUrl}
                        src={heroVideoUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="h-24 w-full object-cover opacity-80"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Showreel Subtitle
                  </label>
                  <input
                    type="text"
                    value={showreelSubtitle}
                    onChange={(e) => setShowreelSubtitle(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div className="border-t border-[#27272A] pt-4 space-y-3">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
                    Hero Copy &amp; Poster Image
                  </div>
                  <input
                    type="text"
                    value={heroTagline}
                    onChange={(e) => setHeroTagline(e.target.value)}
                    placeholder="Hero Tagline"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={heroHeadline}
                    onChange={(e) => setHeroHeadline(e.target.value)}
                    placeholder="Hero Headline"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={heroPrimaryCta}
                      onChange={(e) => setHeroPrimaryCta(e.target.value)}
                      placeholder="Primary CTA"
                      className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={heroSecondaryCta}
                      onChange={(e) => setHeroSecondaryCta(e.target.value)}
                      placeholder="Secondary CTA"
                      className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                      Hero Poster Fallback Image
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                      <Upload className="h-3 w-3" />
                      <span>{uploadingField === 'heroPoster' ? 'Uploading...' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'heroPoster')}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={heroPosterUrl}
                    onChange={(e) => setHeroPosterUrl(e.target.value)}
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div className="border-t border-[#27272A] pt-4 space-y-3">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
                    Statement &amp; Works Header
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={stmtPrefix}
                      onChange={(e) => setStmtPrefix(e.target.value)}
                      placeholder="Prefix"
                      className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={stmtPill}
                      onChange={(e) => setStmtPill(e.target.value)}
                      placeholder="Pill"
                      className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={stmtSuffix}
                      onChange={(e) => setStmtSuffix(e.target.value)}
                      placeholder="Suffix"
                      className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={worksTitle}
                    onChange={(e) => setWorksTitle(e.target.value)}
                    placeholder="Selected Works Heading"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={worksSubtitle}
                    onChange={(e) => setWorksSubtitle(e.target.value)}
                    placeholder="Selected Works Subtitle"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Hero, Showreel &amp; Copy</span>
                </button>
                  </div>
                )}
              </form>

              <GoogleDriveSyncPanel
                onImported={(nextConfig) => onUpdateConfig(nextConfig)}
                onNotify={notify}
              />
            </div>

            {/* Right: Project List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
                  Published Films ({config.projects.length})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    setToolsText(EMPTY_FORM.tools.join(', '));
                    setShowAddModal(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Film Project</span>
                </button>
              </div>

              {config.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#27272A] bg-[#18181B] p-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <video
                      src={`${proj.videoUrl}#t=0.5`}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-16 w-24 shrink-0 rounded-md object-cover border border-[#27272A] bg-black"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-lg text-[#FAFAFA] truncate">
                        {proj.title}
                      </h3>
                      <div className="text-xs text-[#A1A1AA]">
                        {proj.category} · {proj.year} · {proj.duration}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEditProject(proj)}
                      aria-label={`Edit ${proj.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(proj.id)}
                      aria-label={`Delete ${proj.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#EF4444] hover:text-[#EF4444] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'about' ? (
          /* About & Creative Identity Tab */
          <div className="mt-8 max-w-3xl">
            <form
              onSubmit={handleSaveAbout}
              className="rounded-2xl border border-[#27272A] bg-[#18181B] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-display text-2xl text-[#FAFAFA]">
                  About &amp; Creative Identity
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Feeds the &ldquo;IMAGINATION IS MY CREATIVE ENGINE.&rdquo; section and studio dossier.
                </p>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Section Display Headline
                </label>
                <input
                  type="text"
                  required
                  value={aboutSectionTitle}
                  onChange={(e) => setAboutSectionTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Director Name
                </label>
                <input
                  type="text"
                  required
                  value={filmmakerName}
                  onChange={(e) => setFilmmakerName(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Sub-Headline
                </label>
                <input
                  type="text"
                  required
                  value={aboutHeadline}
                  onChange={(e) => setAboutHeadline(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Bio
                </label>
                <textarea
                  rows={4}
                  required
                  value={aboutBio}
                  onChange={(e) => setAboutBio(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Base
                  </label>
                  <input
                    type="text"
                    value={aboutBase}
                    onChange={(e) => setAboutBase(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Focus
                  </label>
                  <input
                    type="text"
                    value={aboutFocus}
                    onChange={(e) => setAboutFocus(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Pipeline Summary
                </label>
                <input
                  type="text"
                  value={aboutPipeline}
                  onChange={(e) => setAboutPipeline(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div className="space-y-2 border-t border-[#27272A] pt-4">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    About Feature Image (URL or Upload)
                  </label>
                  <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingField === 'aboutImage' ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], 'aboutImage')}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={aboutImageUrl}
                  onChange={(e) => setAboutImageUrl(e.target.value)}
                  className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
                {aboutImageUrl && (
                  <img
                    src={aboutImageUrl}
                    alt="About section preview"
                    className="h-28 w-44 rounded-lg object-cover border border-[#27272A]"
                  />
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <input
                    type="text"
                    value={aboutCaptionLeft}
                    onChange={(e) => setAboutCaptionLeft(e.target.value)}
                    placeholder="Image Caption Left"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={aboutCaptionRight}
                    onChange={(e) => setAboutCaptionRight(e.target.value)}
                    placeholder="Image Caption Right"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save About &amp; Identity</span>
              </button>
            </form>
          </div>
        ) : activeTab === 'process' ? (
          /* Process & Creative Toolkit Tab */
          <div className="mt-8 max-w-4xl">
            <form
              onSubmit={handleSaveProcess}
              className="rounded-2xl border border-[#27272A] bg-[#18181B] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-display text-2xl text-[#FAFAFA]">
                  Creative Process &amp; Toolkit Stack
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Configures the parallax banner, 6-stage process narrative, and Confirmed Production Stack in the Skills &amp; Creative Toolkit section.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Banner Left
                  </label>
                  <input
                    type="text"
                    value={procBannerLeft}
                    onChange={(e) => setProcBannerLeft(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Banner Right
                  </label>
                  <input
                    type="text"
                    value={procBannerRight}
                    onChange={(e) => setProcBannerRight(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Banner Subtitle
                  </label>
                  <input
                    type="text"
                    value={procBannerSub}
                    onChange={(e) => setProcBannerSub(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={procHeading}
                  onChange={(e) => setProcHeading(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Process Bio
                </label>
                <textarea
                  rows={3}
                  value={procBio}
                  onChange={(e) => setProcBio(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Confirmed Production Stack Tools (comma separated)
                </label>
                <input
                  type="text"
                  value={procToolsText}
                  onChange={(e) => setProcToolsText(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div className="border-t border-[#27272A] pt-5 space-y-3">
                <div className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
                  6-Stage Creative Process
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {creativeStages.map((stage, idx) => (
                    <div key={stage.index} className="rounded-xl border border-[#27272A] bg-[#09090B] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#F59E0B]">STAGE {stage.index}</span>
                        <input
                          type="text"
                          value={stage.lens}
                          onChange={(e) => {
                            const next = [...creativeStages];
                            next[idx] = { ...stage, lens: e.target.value };
                            setCreativeStages(next);
                          }}
                          className="w-36 rounded border border-[#27272A] bg-[#18181B] px-2 py-1 text-[11px] text-[#FAFAFA]"
                        />
                      </div>
                      <input
                        type="text"
                        value={stage.title}
                        onChange={(e) => {
                          const next = [...creativeStages];
                          next[idx] = { ...stage, title: e.target.value };
                          setCreativeStages(next);
                        }}
                        className="w-full rounded border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-xs font-medium text-[#FAFAFA]"
                      />
                      <textarea
                        rows={2}
                        value={stage.summary}
                        onChange={(e) => {
                          const next = [...creativeStages];
                          next[idx] = { ...stage, summary: e.target.value };
                          setCreativeStages(next);
                        }}
                        className="w-full rounded border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-xs text-[#A1A1AA]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#27272A] pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#F59E0B]">
                    Skills &amp; Creative Toolkit ({capabilities.length})
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSkillModal({ mode: 'add', name: '', note: '' })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Skill</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={toolkitHeading}
                    onChange={(e) => setToolkitHeading(e.target.value)}
                    placeholder="Toolkit Heading"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA]"
                  />
                  <input
                    type="text"
                    value={toolkitSubtitle}
                    onChange={(e) => setToolkitSubtitle(e.target.value)}
                    placeholder="Toolkit Subtitle"
                    className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {capabilities.map((cap, idx) => (
                    <div
                      key={`${cap.name}-${idx}`}
                      className="rounded-xl border border-[#27272A] bg-[#09090B] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-[#F59E0B]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSkillModal({
                                  mode: 'edit',
                                  index: idx,
                                  name: cap.name,
                                  note: cap.note,
                                })
                              }
                              aria-label={`Edit ${cap.name} description`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(idx)}
                              aria-label={`Remove ${cap.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#EF4444] hover:text-[#EF4444] transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-2 font-display text-base text-[#FAFAFA]">
                          {cap.name}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA] line-clamp-3">
                          {cap.note || 'No description added yet.'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Process &amp; Toolkit</span>
              </button>
            </form>
          </div>
        ) : (
          /* Inquiries, Contact & Alerts Tab */
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleSaveContactFooter}
              className="rounded-2xl border border-[#27272A] bg-[#18181B] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl text-[#FAFAFA]">
                Contact Section, Social Links &amp; Footer
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Closing Headline
                  </label>
                  <input
                    type="text"
                    value={contactHeadline}
                    onChange={(e) => setContactHeadline(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Footer Copyright Line
                  </label>
                  <input
                    type="text"
                    value={footerCopyright}
                    onChange={(e) => setFooterCopyright(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    LinkedIn URL
                  </label>
                  <input
                    type="text"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Instagram URL
                  </label>
                  <input
                    type="text"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Contact &amp; Footer</span>
              </button>
            </form>

            {/* Top Configuration Card: Email Enquiry Alerts */}
            <form
              onSubmit={handleSaveSettings}
              className="rounded-xl border border-[#27272A] bg-[#18181B] p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272A] pb-4">
                <div>
                  <h2 className="font-display text-2xl text-[#FAFAFA]">
                    Email Enquiry Alerts
                  </h2>
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    Configure automatic SMTP email alerts whenever a visitor submits a booking brief or direct inquiry.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs text-[#FAFAFA] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoNotify}
                    onChange={(e) => setAutoNotify(e.target.checked)}
                    className="h-4 w-4 accent-[#F59E0B] cursor-pointer"
                  />
                  <span>Auto-send email on new enquiry</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-6">
                  <label
                    htmlFor="owner-alert-email"
                    className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]"
                  >
                    Owner Email Address
                  </label>
                  <input
                    id="owner-alert-email"
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="studio@parthkulkarni.film"
                    className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div className="md:col-span-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={sendingTest}
                    onClick={handleSendTestEmail}
                    className="inline-flex items-center gap-2 rounded-md border border-[#27272A] bg-[#09090B] px-4 py-2.5 text-xs font-medium text-[#FAFAFA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{sendingTest ? 'Sending Test...' : 'Send Test Email'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-2 rounded-md bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#09090B] hover:bg-[#D97706] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingSettings ? 'Saving...' : 'Save Email Settings'}</span>
                  </button>
                </div>
              </div>

              {settingsFeedback && (
                <div
                  role="status"
                  className={`flex items-center gap-2 rounded-md border p-3 text-xs ${
                    settingsFeedback.type === 'success'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]'
                  }`}
                >
                  {settingsFeedback.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{settingsFeedback.text}</span>
                </div>
              )}
            </form>

            {/* Inquiry Inbox List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-[#FAFAFA]">
                  Inquiry Inbox ({inquiries.length})
                </h2>
                <span className="text-xs text-[#A1A1AA]">
                  {unreadCount} unread · newest first
                </span>
              </div>

              {inquiries.length === 0 ? (
                <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-10 text-center text-sm text-[#A1A1AA]">
                  No inquiries received yet. Submissions from the Contact Us modal or footer form will appear here.
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-[#27272A] bg-[#18181B] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="font-display text-xl text-[#FAFAFA]">
                              {inq.client_name}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                inq.status === 'new'
                                  ? 'bg-[#F59E0B] text-[#09090B]'
                                  : 'border border-[#27272A] bg-[#09090B] text-[#A1A1AA]'
                              }`}
                            >
                              {inq.status}
                            </span>
                            <span className="rounded-full border border-[#27272A] bg-[#09090B] px-2.5 py-0.5 font-mono text-[10px] text-[#A1A1AA]">
                              EMAIL · {inq.notification_status}
                            </span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1A1AA]">
                            <span>{inq.client_email}</span>
                            {inq.client_phone && <span>{inq.client_phone}</span>}
                            <span className="text-[#F59E0B]">{inq.project_type}</span>
                            {(inq.budget_range || inq.timeline) && (
                              <span>
                                {[inq.budget_range, inq.timeline].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="font-mono text-[11px] text-[#A1A1AA]">
                          {new Date(inq.created_at).toLocaleString()}
                        </span>
                      </div>

                      <pre className="overflow-x-auto rounded-lg border border-[#27272A] bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-[#FAFAFA] whitespace-pre-wrap">
                        {inq.formatted_message}
                      </pre>

                      {/* Card Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={inq.client_email_url || `mailto:${inq.client_email}`}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#D97706] transition-colors"
                          >
                            <span>Reply via Email</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleCopyDetails(inq)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] hover:border-[#F59E0B] transition-colors cursor-pointer"
                          >
                            {copiedId === inq.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                <span className="text-emerald-300">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy Details</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleInquiryStatus(inq)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#FAFAFA]/40 transition-colors cursor-pointer"
                          >
                            <span>{inq.status === 'new' ? 'Mark Contacted' : 'Reopen'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          aria-label={`Delete inquiry from ${inq.client_name}`}
                          className="inline-flex items-center gap-1 text-xs text-[#A1A1AA] hover:text-[#EF4444] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Skill Popup Modal */}
      {skillModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={skillModal.mode === 'add' ? 'Add Skill' : 'Edit Skill'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/90 backdrop-blur-md p-4"
        >
          <form
            onSubmit={handleSaveSkillModal}
            className="w-full max-w-md rounded-2xl border border-[#27272A] bg-[#18181B] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
              <h2 className="font-display text-2xl text-[#FAFAFA]">
                {skillModal.mode === 'add' ? 'Add Skill' : 'Edit Skill Description'}
              </h2>
              <button
                type="button"
                onClick={() => setSkillModal(null)}
                aria-label="Close skill modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Skill Name *
              </label>
              <input
                type="text"
                required
                value={skillModal.name}
                onChange={(e) => setSkillModal({ ...skillModal, name: e.target.value })}
                placeholder="e.g. Spatial Sound Design"
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={skillModal.note}
                onChange={(e) => setSkillModal({ ...skillModal, note: e.target.value })}
                placeholder="Describe how this discipline shapes the cinema pipeline..."
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#27272A] pt-4">
              <button
                type="button"
                onClick={() => setSkillModal(null)}
                className="rounded-full border border-[#27272A] bg-[#09090B] px-5 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{skillModal.mode === 'add' ? 'Add Skill' : 'Save Skill'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Film Project Popup Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Film Project"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/90 backdrop-blur-md p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveProject}
            className="relative my-8 w-full max-w-2xl rounded-2xl border border-[#27272A] bg-[#18181B] p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
              <h2 className="font-display text-2xl text-[#FAFAFA]">Add Film Project</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close add film modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Obsidian Dream"
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Category
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Year
                </label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Duration
                </label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Video URL or Upload *
                  </label>
                  <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingField === 'projectVideo' ? 'Uploading...' : 'Upload MP4'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], 'projectVideo')}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Thumbnail URL or Upload *
                  </label>
                  <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingField === 'projectThumb' ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], 'projectThumb')}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={form.thumbnailUrl}
                  onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            {(uploadingField === 'projectVideo' || uploadingField === 'projectThumb') && (
              <div
                role="progressbar"
                aria-valuenow={uploadProgress ?? 0}
                aria-valuemin={0}
                aria-valuemax={100}
                className="rounded-lg border border-[#27272A] bg-[#09090B] p-3"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] mb-1.5">
                  <span>{uploadStage}</span>
                  <span className="font-mono text-[#F59E0B]">{uploadProgress ?? 0}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]">
                  <div
                    className="h-full rounded-full bg-[#F59E0B] transition-all duration-150"
                    style={{ width: `${uploadProgress ?? 0}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  AI Tools (comma separated)
                </label>
                <input
                  type="text"
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Credit Role (optional)
                </label>
                <input
                  type="text"
                  value={form.role || ''}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="Creative Director & AI Filmmaker"
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Production Process Summary (optional)
              </label>
              <textarea
                rows={2}
                value={form.processSummary || ''}
                onChange={(e) => setForm({ ...form, processSummary: e.target.value })}
                placeholder="Describe lensing, neural pipeline, and color grade..."
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#27272A] pt-4">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-full border border-[#27272A] bg-[#09090B] px-5 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Film to Archive</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Film Project Popup Modal */}
      {editingId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Film Project"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/90 backdrop-blur-md p-4 overflow-y-auto"
        >
          <form
            onSubmit={handleSaveEditProject}
            className="relative my-8 w-full max-w-2xl rounded-2xl border border-[#27272A] bg-[#18181B] p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
              <h2 className="font-display text-2xl text-[#FAFAFA]">Edit Film Project</h2>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Close edit modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Title *
              </label>
              <input
                type="text"
                required
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Category
                </label>
                <input
                  type="text"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Year
                </label>
                <input
                  type="text"
                  value={editForm.year}
                  onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Duration
                </label>
                <input
                  type="text"
                  value={editForm.duration}
                  onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Video URL or Upload *
                  </label>
                  <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingField === 'editProjectVideo' ? 'Uploading...' : 'Upload MP4'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], 'editProjectVideo')}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={editForm.videoUrl}
                  onChange={(e) => setEditForm({ ...editForm, videoUrl: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Thumbnail URL or Upload *
                  </label>
                  <label className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#F59E0B] hover:underline cursor-pointer">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingField === 'editProjectThumb' ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], 'editProjectThumb')}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  required
                  value={editForm.thumbnailUrl}
                  onChange={(e) => setEditForm({ ...editForm, thumbnailUrl: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            {(uploadingField === 'editProjectVideo' || uploadingField === 'editProjectThumb') && (
              <div
                role="progressbar"
                aria-valuenow={uploadProgress ?? 0}
                aria-valuemin={0}
                aria-valuemax={100}
                className="rounded-lg border border-[#27272A] bg-[#09090B] p-3"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] mb-1.5">
                  <span>{uploadStage}</span>
                  <span className="font-mono text-[#F59E0B]">{uploadProgress ?? 0}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]">
                  <div
                    className="h-full rounded-full bg-[#F59E0B] transition-all duration-150"
                    style={{ width: `${uploadProgress ?? 0}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  AI Tools (comma separated)
                </label>
                <input
                  type="text"
                  value={editToolsText}
                  onChange={(e) => setEditToolsText(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  Credit Role
                </label>
                <input
                  type="text"
                  value={editForm.role || ''}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  placeholder="Creative Director & AI Filmmaker"
                  className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Production Process Summary
              </label>
              <textarea
                rows={2}
                value={editForm.processSummary || ''}
                onChange={(e) => setEditForm({ ...editForm, processSummary: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#27272A] pt-4">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full border border-[#27272A] bg-[#09090B] px-5 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#D97706] transition-colors cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
