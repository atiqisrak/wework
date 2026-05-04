<div align="center">

<img src="./public/logo.svg" alt="WeWork" width="320" />

# WeWork

**Human resource management workspace** · *WeWork by Chromatics AI LLC · 2026*

[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?style=flat-square&logo=chart.js&logoColor=white)](https://www.chartjs.org/)
[![Zod](https://img.shields.io/badge/Zod-4-3068B7?style=flat-square)](https://zod.dev/)
[![License](https://img.shields.io/badge/License-Private-lightgrey?style=flat-square)]()

</div>

---

## Overview

WeWork is a **demo-oriented HRM workspace** built with the Next.js App Router. It combines **role-based access** (HR vs employee), **attendance logging**, **workspace task management** with a **MoSCoW (impact × effort) board**, mock **HR analytics charts**, and **governance / product** pages. Data for attendance and tasks is stored in JSON files under `data/` for local development.

## Features

| Area | What you get |
|------|----------------|
| **Authentication** | Separate HR and employee login flows; session-backed access to the app shell. |
| **Dashboard** | Role-specific KPIs; Chart.js visualizations (hours trend, department hours, check-ins; HR extras: task status mix, hiring pipeline, overtime trend); **four-quadrant MoSCoW board** for visible workspace tasks; link to refine priorities on **Tasks**. |
| **Attendance** | Daily log (time in/out, day tasks, notes); **plans for the next day** are synced into **workspace tasks** (not duplicated long-term in attendance JSON). HR can filter by employee; **CSV / XLSX / JSON export**. |
| **Tasks** | Workspace backlog in `workspace-tasks.json` via `/api/tasks`; HR creates/edits/deletes; assignees (and HR on own tasks) set **status, effort, impact**; when HR assigns to **another** employee, **effort and impact** are left for the assignee to set. **MoSCoW grid** mirrors the dashboard. |
| **Product roadmap** | Dedicated page (`/product-roadmap`) with roadmap items, benchmark adjacency stance, and integration boundaries (curated copy from `src/lib/`). |
| **User management** | HR-only admin for workspace users (`/admin/users`). |
| **Legal & trust** | Trust hub, terms, privacy, security, subprocessors, guidelines, about; **changelog** reads `CHANGELOG.md`. |
| **Branding** | **WeWork by Chromatics AI LLC · 2026** in app footer, landing strip, sidebar, and site metadata. |
| **Layout** | Collapsible **offcanvas** sidebar; main content scrolls with **min-width** guards so tables and boards are not clipped on narrow viewports. |
| **Webhooks** | Optional webhook registration and delivery logs (see `data/` and server dispatcher). |

## Tech stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack dev server)
- **UI:** React 19, Tailwind CSS 4, shadcn-style components (`components/ui`), Lucide icons
- **Validation:** Zod 4
- **Charts:** Chart.js + react-chartjs-2 (client-only chart components)

## Getting started

**Requirements:** Node.js 20+ recommended.

```bash
npm install
npm run dev
```

The dev server defaults to **[http://localhost:3037](http://localhost:3037)** (see `package.json`).

```bash
npm run build   # production build
npm run start   # run production server (after build)
npm run lint    # ESLint
```

## Project layout (high level)

| Path | Role |
|------|------|
| `src/app/(app)/` | Authenticated shell: dashboard, attendance, tasks, product roadmap, admin |
| `src/app/api/` | REST-style routes: auth, attendance, tasks, users |
| `data/` | JSON persistence (`attendance.json`, `workspace-tasks.json`, users, webhooks, …) |
| `src/server/` | File-backed repositories, locks, HR meta, exports |
| `src/lib/` | Schemas, auth context, analytics mocks, MoSCoW helpers |

## Changelog

Release notes follow [Keep a Changelog](https://keepachangelog.com/). See **[CHANGELOG.md](./CHANGELOG.md)**. The in-app **Changelog** route renders the same file.

## Disclaimer

Legal copy on trust, privacy, and terms pages is **placeholder** material. Obtain counsel-approved text before any production use.

---

<div align="center">

**WeWork by Chromatics AI LLC** · 2026

</div>
