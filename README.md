# Folyn

[![CI](https://github.com/jeremycayabyab/folyn/actions/workflows/ci.yml/badge.svg)](https://github.com/jeremycayabyab/folyn/actions/workflows/ci.yml)
[![Live App](https://img.shields.io/badge/Live%20App-folyn.vercel.app-2563eb)](https://folyn.vercel.app)

**Build, preview, and publish your developer portfolio and printable resume in minutes.**

Folyn gives developers and builders a simple way to create a personal portfolio site without coding one from scratch. Claim your `/u/username` link, manage your work from a private dashboard, switch themes anytime without re-entering your content, and publish when you're ready.

- **Live App:** https://folyn.vercel.app
- **Sample Portfolio:** https://folyn.vercel.app/u/alexrivera
- **Sample Printable Resume:** https://folyn.vercel.app/u/alexrivera/resume

---

## Features

- **4 Switchable Themes:** Choose between **Minimal**, **Bento**, **Terminal**, and **Split** layouts anytime—complete with light/dark mode, custom accent colors, and customizable section order.
- **Private Drafts & Live Preview:** Every portfolio starts private so you can edit and preview both your portfolio and resume before going live.
- **Complete Portfolio Editor:** Manage your profile, availability status, photo (or choose from 18 built-in avatars), projects, work experience, education, certifications, skills, and social links.
- **One-Click GitHub Import:** Pull in your public GitHub repositories directly into your projects section.
- **Printable & PDF Resume:** Upload your own PDF resume or share a clean, print-ready resume page generated automatically from your profile.
- **Share-Ready Link Previews:** Automatic social preview cards whenever you share your portfolio link.
- **Simple, Privacy-Friendly Stats:** See profile views, link clicks, and top referrers—no cookies or invasive tracking.

---

## Tech Stack

- **Next.js** & **TypeScript** — App Router web framework
- **Tailwind CSS** & **shadcn/ui** — Styling and UI components
- **Supabase** — Authentication, PostgreSQL database, and file storage
- **Drizzle ORM** & **Zod** — Database queries and form validation
- **Vercel** — Hosting and deployment

---

## Running Locally

### Prerequisites
- Node.js `22+` and `pnpm`
- A free [Supabase](https://supabase.com) project

### Setup

```bash
git clone https://github.com/jeremycayabyab/folyn.git
cd folyn
pnpm install
cp .env.example .env.local
```

Fill in `.env.local` with your Supabase project URL, publishable key, and database connection strings (see `.env.example` for the 5 variables), then run:

```bash
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000 in your browser.

### Common Commands

```bash
pnpm dev        # Start the local development server
pnpm test       # Run automated tests
pnpm build      # Build for production
```

---

## More Documentation

Looking for deeper technical notes? See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DATA_MODEL.md](docs/DATA_MODEL.md).
