# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

(nothing yet)

## [0.2.0] - 2026-05-04

### Added

- **MoSCoW board (4-quadrant grid)** for workspace tasks: impact vs effort quadrants (Must / Should / Could / Won’t) on dashboard and tasks page; split thresholds documented in UI (`src/lib/moscow.ts`).
- **Dashboard** “Modify” control on the priority card linking to `/tasks` for deeper edits.
- **HR dashboard** mock charts: task status **doughnut**, **hiring pipeline** bar, **weekly overtime** line (alongside existing department hours and check-in charts).
- **`/product-roadmap`** page for all signed-in users: product roadmap list, benchmark adjacency stance, integration boundaries (content from `src/lib/product-roadmap.ts`, `product-adjacencies.ts`, `integration-boundaries.ts`).
- **Sidebar** entries: Product roadmap, Changelog (`/changelog`); **offcanvas** collapsible sidebar for full-width main content when collapsed.
- **Branding:** “WeWork by Chromatics AI LLC · 2026” in site footer, root metadata, landing strip, and app sidebar subtitle.
- **Attendance → workspace sync:** saving a daily log writes **next-day plans** into `workspace-tasks.json` (with `sourceAttendancePlanKey`); attendance persistence strips embedded plan arrays on write to keep attendance vs tasks separated.
- **Task API / UI:** non-HR users may **PUT** priority fields (`status`, `effortHours`, `impactScore`) on tasks they can see; HR retains full field control where allowed.
- **HR task form:** when creating or editing a task **assigned to another employee**, effort and impact fields are **hidden** and omitted from the payload so assignees set their own prioritization.

### Changed

- **App shell** scroll and overflow: `SidebarInset` and content wrappers use `min-w-0` and horizontal overflow handling so wide tables and the MoSCoW grid are not clipped behind the layout on small screens.
- **Top bar** includes `min-w-0` for safer shrinking with centered logo.
- **Dashboard:** long-form roadmap / benchmark / integration cards moved off the main HR dashboard into `/product-roadmap`, replaced by a compact CTA card with link.

### Removed

- Scatter-only MoSCoW chart component in favor of the shared **grid** board component.

### Fixed

- **Workspace tasks** visibility aligned with plan sync: plans from attendance appear in the task backlog and MoSCoW views after save.

## [0.1.0] - 2026-05-04

### Added

- Initial WeWork HRM workspace shell: HR and employee auth, dashboard (mock analytics), attendance with JSON persistence and export.
- Governance routes: trust hub, terms, privacy, guidelines, changelog, about, security, subprocessors.
- Product adjacency stance (`src/lib/product-adjacencies.ts`) and integration boundary notes (`src/lib/integration-boundaries.ts`).
- Site footer with legal and changelog links on landing, auth, and app shell.
