# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Creative directors, brand producers, and agencies evaluating Parth Kulkarni for AI-augmented commercial films, sci-fi shorts, and music videos, alongside film festivals, studios, and creative collaborators exploring his cinema craft.

## Product Purpose

Showcase Parth Kulkarni's AI filmmaking and visual storytelling through an interactive portfolio where visitors can experience his showreel, inspect individual film projects with full-screen cinema playback, understand his hybrid traditional + AI production pipeline, and submit project inquiries directly.

## Positioning

Hybrid cinema that starts with classical cinematography—anamorphic lensing, chiaroscuro lighting, 24fps blocking, and 35mm finishing—and accelerates execution with bespoke neural pipelines (Runway Gen-3, Kling, ComfyUI, DaVinci Resolve ACEScc), rather than generic prompt-generated clips.

## Operating Context

Visitors browse on desktop and mobile web to evaluate visual craft, motion control, and editorial pacing before commissioning a project or collaborating. A private Owner Dashboard (`/studio-access` or `studio` keyboard gate with passcode) allows Parth Kulkarni to manage portfolio projects, about/process copy, media uploads, and client inquiries.

## Capabilities and Constraints

- Existing React 19 + Vite + Tailwind CSS v4 + Express (`server.ts`) stack with Three.js, GSAP, Lenis, and Motion already installed.
- Public portfolio surface is the target for the full 3D DSLR/Camera UI/UX upgrade; the private Owner Dashboard (`/studio-access`) must remain clean, functional, and undisturbed.
- All existing film projects, showreel media, copy, and data structures in `src/data/portfolioStore.ts`, `data/portfolio.json`, and `server.ts` must be preserved.
- Client inquiry submission (`/api/inquiries`) and project detail cinema theater playback must remain fully operational.

## Brand Commitments

- Name: Parth Kulkarni — AI Filmmaker & Visual Storyteller.
- Base: Mumbai · Los Angeles · Worldwide.
- Contact: `studio@parthkulkarni.film`.
- Binding aesthetic direction from user request: Full 3D UI/UX with a DSLR / Camera theme on the public portfolio.

## Evidence on Hand

- Real showreel and project video/thumbnail assets in `public/videos/` and `public/assets/aistudio/`.
- Real project catalog (`Solaris Echoes`, `Nocturne in Chrome`, `Velvet Horizon`, `Kinetic Monolith`, etc.), process stages, and bio in `src/data/portfolioStore.ts` and `data/portfolio.json`.

## Product Principles

- Let the films and visual craft lead from the first viewport; interactive hardware/camera metaphors serve the cinema rather than obscuring it.
- Preserve all portfolio copy, film catalog data, and inquiry/CMS functionality without fabricating claims or metrics.
- Maintain responsive behavior and `prefers-reduced-motion` accessibility alongside 3D WebGL/camera interactions.
