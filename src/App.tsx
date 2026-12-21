import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  fetchStudioConfig,
  loadStudioConfig,
  normalizeStudioConfig,
  saveStudioConfig,
  STUDIO_UPDATES_CHANNEL,
} from './data/portfolioStore';
import { FilmProject, StudioConfig } from './types/portfolio';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { InteractiveStatement } from './components/InteractiveStatement';
import { ShowreelSection } from './components/ShowreelSection';
import { SelectedWorks } from './components/SelectedWorks';
import { WorkFolderCta } from './components/WorkFolderCta';
import { ProcessSection } from './components/ProcessSection';
import { ToolkitSection } from './components/ToolkitSection';
import { ContactFooter } from './components/ContactFooter';
import { ThreeCinemaStage } from './components/ThreeCinemaStage';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { OwnerGateModal } from './components/OwnerGateModal';
import { OwnerDashboard } from './components/OwnerDashboard';

gsap.registerPlugin(ScrollTrigger);

const STUDIO_SESSION_KEY = 'pk_studio_session';

export default function App() {
  const shouldReduceMotion = useReducedMotion();
  const [config, setConfig] = useState<StudioConfig>(() => loadStudioConfig());
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [isShowreelOpen, setIsShowreelOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<FilmProject | null>(null);
  const [showOwnerGate, setShowOwnerGate] = useState(false);
  const [isOwnerMode, setIsOwnerMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname === '/studio-access') return true;
    try {
      return sessionStorage.getItem(STUDIO_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [curtainActive, setCurtainActive] = useState(false);

  const keyBufferRef = useRef('');
  const lastLocalMutationRef = useRef<number>(0);

  // Sync portfolio config from backend API, BroadcastChannel & storage events
  useEffect(() => {
    let active = true;
    const sync = () => {
      const startedAt = Date.now();
      fetchStudioConfig().then((data) => {
        if (!active) return;
        if (startedAt < lastLocalMutationRef.current) return;
        setConfig(data);
      });
    };
    const syncLocalImmediate = () => {
      if (active) setConfig(loadStudioConfig());
    };
    sync();

    const onFocus = () => {
      if (!isOwnerMode) sync();
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', syncLocalImmediate);
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(STUDIO_UPDATES_CHANNEL);
        channel.onmessage = () => {
          syncLocalImmediate();
        };
      }
    } catch {}

    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', syncLocalImmediate);
      channel?.close();
    };
  }, [isOwnerMode]);

  // Smooth inertial scrolling via Lenis synced to GSAP ScrollTrigger
  useEffect(() => {
    if (shouldReduceMotion || isOwnerMode) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [shouldReduceMotion, isOwnerMode]);

  // Hidden keyboard shortcut ("studio") to open the private Owner Login modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key.length === 1) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-6);
        if (keyBufferRef.current === 'studio') {
          e.preventDefault();
          keyBufferRef.current = '';
          setShowOwnerGate(true);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleUpdateConfig = (next: StudioConfig) => {
    lastLocalMutationRef.current = Date.now();
    const normalized = normalizeStudioConfig(next);
    setConfig(normalized);
    saveStudioConfig(normalized);
  };

  const transitionToOwnerMode = (enter: boolean) => {
    try {
      if (enter) {
        sessionStorage.setItem(STUDIO_SESSION_KEY, '1');
      } else {
        sessionStorage.removeItem(STUDIO_SESSION_KEY);
      }
    } catch {}

    if (shouldReduceMotion) {
      setIsOwnerMode(enter);
      setShowOwnerGate(false);
      return;
    }
    setCurtainActive(true);
    window.setTimeout(() => {
      setIsOwnerMode(enter);
      setShowOwnerGate(false);
      window.scrollTo(0, 0);
      window.setTimeout(() => setCurtainActive(false), 450);
    }, 450);
  };

  return (
    <LayoutGroup>
      <div className="relative min-h-screen bg-[#09090B] text-[#FAFAFA]">
        {/* Atmospheric Perimeter Edge Halo & Film Grain */}
        <div
          aria-hidden="true"
          className="cinema-edge-halo pointer-events-none fixed inset-0 z-30"
        />
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-30"
        />

        {!isOwnerMode && <ThreeCinemaStage />}

        <CustomCursor />

        <Preloader
          filmmakerName={config.filmmakerName}
          onComplete={() => setPreloaderDone(true)}
        />

        {/* Page Curtain Transition Mask */}
        <AnimatePresence>
          {curtainActive && (
            <motion.div
              key="route-curtain"
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.45, ease: [0.77, 0, 0.175, 1] }}
              className="fixed inset-0 z-[95] bg-[#09090B]"
            />
          )}
        </AnimatePresence>

        {isOwnerMode ? (
          <OwnerDashboard
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onExit={() => transitionToOwnerMode(false)}
          />
        ) : (
          <>
            <Navbar filmmakerName={config.filmmakerName} sections={config.sections} />

            <main>
              {config.sections.hero && (
                <HeroSection
                  heroVideoUrl={config.heroVideoUrl}
                  hero={config.hero}
                  filmmakerName={config.filmmakerName}
                  projects={config.projects}
                  onSelectProject={(proj) => setSelectedProject(proj)}
                  onOpenShowreel={() => setIsShowreelOpen(true)}
                  ready={preloaderDone}
                />
              )}

              {config.sections.about && (
                <AboutSection
                  filmmakerName={config.filmmakerName}
                  about={config.about}
                />
              )}

              {config.sections.statement && (
                <InteractiveStatement statement={config.statement} />
              )}

              {config.sections.showreel && (
                <ShowreelSection
                  showreelTitle={config.showreelTitle}
                  showreelSubtitle={config.showreelSubtitle}
                  showreelUrl={config.showreelUrl}
                  isOpen={isShowreelOpen}
                  onOpen={() => setIsShowreelOpen(true)}
                  onClose={() => setIsShowreelOpen(false)}
                />
              )}

              {config.sections.works && (
                <SelectedWorks
                  title={config.worksTitle}
                  subtitle={config.worksSubtitle}
                  projects={config.projects}
                  onSelectProject={(proj) => setSelectedProject(proj)}
                />
              )}

              {config.sections.archiveCta && (
                <WorkFolderCta
                  projects={config.projects}
                  onOpenProject={(proj) => setSelectedProject(proj)}
                />
              )}

              {config.sections.process && <ProcessSection process={config.process} />}

              {config.sections.toolkit && (
                <ToolkitSection toolkit={config.toolkit} tools={config.process.tools} />
              )}
            </main>

            {config.sections.contact && (
              <ContactFooter
                filmmakerName={config.filmmakerName}
                contactEmail={config.contactEmail}
                contact={config.contact}
                onOpenShowreel={() => setIsShowreelOpen(true)}
              />
            )}
          </>
        )}

        <AnimatePresence>
          {selectedProject && (
            <ProjectDetailModal
              key={selectedProject.id}
              project={selectedProject}
              projects={config.projects}
              onClose={() => setSelectedProject(null)}
              onSelectProject={(proj) => setSelectedProject(proj)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showOwnerGate && (
            <OwnerGateModal
              onSuccess={() => transitionToOwnerMode(true)}
              onClose={() => setShowOwnerGate(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
