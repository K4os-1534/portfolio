# 0xismxil — Cybersecurity Portfolio

A personal cybersecurity portfolio built for an aspiring red teamer. Features a filterable progress timeline, Hall of Fame credentials, CTF writeups, a labs platform, and an admin panel.

## Tech Stack

- **Framework:** Next.js 16+ (App Router)
- **Styling:** Tailwind CSS v4 with custom dark theme
- **Blog:** MDX with `next-mdx-remote` and custom components
- **Database:** PostgreSQL with Prisma 7 ORM
- **Auth:** NextAuth.js v5 (credentials provider)
- **Package manager:** npm

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/yourusername/portfolio
cd portfolio/site
npm install
```

### 2. Environment setup

```bash
cp .env.example .env.local
# Edit .env.local with your values
```

Required variables:
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Random secret for NextAuth (generate: `openssl rand -base64 32`) |
| `ADMIN_EMAIL` | Login email for admin panel |
| `ADMIN_PASSWORD` | Login password for admin panel |

Optional variables (enable live stats):
| Variable | Description |
|---|---|
| `GITHUB_TOKEN` | GitHub personal access token |
| `HTB_API_KEY` | HackTheBox API key |

### 3. Database setup

> Requires PostgreSQL running locally or a connection to a remote DB.

```bash
# Generate Prisma client
npm run db:generate

# Push schema to DB (development)
npm run db:push

# Seed with placeholder data
npm run db:seed
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
site/
├── app/                  # Next.js App Router pages
│   ├── page.tsx          # Home
│   ├── timeline/         # Progress timeline
│   ├── hall-of-fame/     # Credentials showcase
│   ├── blog/             # Blog index + posts
│   ├── writeups/         # CTF writeup index + posts
│   ├── labs/             # Lab machines
│   ├── uses/             # Tools & setup
│   ├── about/            # About + contact
│   └── admin/            # Protected admin panel
├── components/           # Reusable components
├── content/              # MDX files
│   ├── blog/             # Blog posts (.mdx)
│   └── writeups/         # CTF writeups (.mdx)
├── lib/                  # Utilities (db, mdx, stats, auth)
├── prisma/               # Schema and seed
└── public/               # Static assets
    ├── certs/            # Cert images
    └── .well-known/      # security.txt
```

## Writing Blog Posts

Create `.mdx` files in `content/blog/` with this frontmatter:

```yaml
---
title: "Post Title"
date: "2026-07-14"
excerpt: "Short description"
tags: ["red-team", "ctf", "tool", "career", "learning"]
published: true
---
```

Available MDX components in posts:
- `<Callout type="warning|tip|danger|info">` — Callout blocks
- `<TerminalOutput>` — Styled terminal output
- `<MitreTechnique id="T1234" />` — MITRE ATT&CK badge
- `<Spoiler label="...">` — Collapsible spoiler

## Writing CTF Writeups

Create `.mdx` files in `content/writeups/` with this frontmatter:

```yaml
---
title: "HTB: Machine Name"
date: "2026-07-01"
event: "Hack The Box"
category: ["Web", "Privesc"]
difficulty: "Medium"
solved: true
tags: ["sqli", "suid", "linux"]
published: true
---
```

## Admin Panel

The admin panel is at `/admin` — protected by NextAuth credentials.

- **Login:** `/admin/login`
- Manage the "Currently Studying" widget
- Refresh external stats cache
- (Future) CRUD for timeline, certs, and lab machines via Prisma Studio

```bash
# Launch Prisma Studio for direct DB editing
npm run db:studio
```

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add all environment variables from `.env.local`
4. Deploy

### Self-hosted VPS

```bash
npm run build
npm start
```

Use nginx as a reverse proxy pointing to port 3000.

## Security Notes

- `/.well-known/security.txt` is included — update with your actual email and PGP key link
- Admin panel is protected by NextAuth JWT sessions
- Lab hints are served via API (not rendered in page source) to prevent cheating
- Flag validation uses SHA-256 hashing

---

Built with Next.js · Dark mode only · TypeScript strict mode
