---
name: Luxury Film Studio — AI Filmmaker Portfolio
description: Dark, dramatic, minimal editorial visual system for an AI Filmmaker portfolio.
colors:
  bg-primary: "#09090B"
  surface-elevated: "#18181B"
  border-subtle: "#27272A"
  text-primary: "#FAFAFA"
  text-muted: "#A1A1AA"
  accent-amber: "#F59E0B"
  accent-amber-hover: "#D97706"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "5.5rem"
    fontWeight: 500
    lineHeight: 0.96
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.14em"
rounded:
  none: "0px"
  sm: "4px"
  md: "8px"
  full: "9999px"
spacing:
  section-y: "128px"
  container-x: "64px"
---

# DESIGN.md — Luxury Film Studio

## Visual System
- **Theme:** Dark, cinematic, editorial.
- **Background:** `#09090B` (`zinc-950`).
- **Surface:** `#18181B` (`zinc-900`) with subtle borders `#27272A` (`zinc-800`).
- **Text:** Primary `#FAFAFA`, Muted `#A1A1AA`.
- **Accent:** Warm cinematic Amber `#F59E0B` used sparingly for primary CTAs, active states, and timecode/lens markers.
- **Typography:** Expressive display serif (`Playfair Display`) for headlines paired with clean geometric sans-serif (`Inter`) for body and UI.
- **Layout:** Generous negative space, full-bleed looping video, asymmetric grid-based project showcases.

## Motion & Interaction System
- **Smooth Scroll:** Lenis inertial smooth scrolling synchronized with GSAP ScrollTrigger.
- **Preloader:** Brief 0–100% editorial count-up and filmmaker wordmark stagger before revealing the hero stage.
- **Curtain Transitions:** Full-viewport `#09090B` curtain mask slides up/away between route/view transitions, paired with shared-element (`layoutId`) thumbnail expansion into Project Detail.
- **Scroll Reveals:** Character-by-character / line-by-line staggered reveals (`SplitText`-style span masking) for headlines and paragraphs; `clip-path` + subtle scale reveals for imagery.
- **Micro-interactions:** Custom trailing circle cursor that scales on links/media; magnetic buttons pulling toward the pointer.
- **Accessibility:** `prefers-reduced-motion: reduce` disables continuous parallax/cursor/scroll-jacking and falls back to crisp opacity transitions.
