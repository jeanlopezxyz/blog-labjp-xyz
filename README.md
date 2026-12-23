# labjp.xyz Blog

Blog técnico sobre Kubernetes, OpenShift, DevOps y arquitecturas Cloud Native.

## Tech Stack

- **Framework**: [Astro 7](https://astro.build/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [GSAP](https://greensock.com/gsap/) + ScrollTrigger (reading progress, comments)
- **Backend**: [Cloudflare Pages](https://pages.cloudflare.com/) + [D1 Database](https://developers.cloudflare.com/d1/)
- **Icons**: [Astro Icon](https://github.com/natemoo-re/astro-icon)

---

## Features

### D1 Database Features

| Feature | Endpoint | Description |
|---------|----------|-------------|
| **Views Tracking** | `/api/views` | Track page views per article |
| **Likes System** | `/api/likes` | Like/unlike posts with visitor tracking |
| **Comments** | `/api/comments` | Comment system per article |
| **Stats** | `/api/stats` | Get likes + comments count for multiple posts |
| **Newsletter** | `/api/newsletter` | Email subscription management |
| **Contact Form** | `/api/contact` | Contact form submissions |

### Design

Visual rules, tokens and components are documented in [`DESIGN.md`](DESIGN.md).

---

## Article Frontmatter Schema

Each blog post requires the following frontmatter:

```yaml
---
title: "Article Title"                    # Required - Post title
description: "Brief description"          # Required - Meta description (SEO)
pubDate: 2026-01-20                       # Required - Publication date
tags: ["tag1", "tag2"]                    # Optional - Array of tags
categories: ["kubernetes"]                # Optional - One or more category IDs (see below)
featured: true                            # Optional - Show in featured section (default: false)
image: "https://example.com/image.jpg"   # Optional - Cover image URL
lang: es                                  # Optional - Language: es or en (default: es)
draft: false                              # Optional - Draft status (default: false)
updatedDate: 2026-01-21                   # Optional - Last update date
---
```

### Categories

Defined in `src/lib/categories.ts`: `kubernetes`, `openshift`, `cloud-native`,
`gitops`, `automation`, `ia`, `devops`, `comunidad`. Labels are translated in
`src/i18n/ui.ts` (`cat.<id>`).

### Example Post

```markdown
---
title: "Getting Started with Kubernetes"
description: "Learn the basics of Kubernetes and container orchestration."
pubDate: 2026-01-20
tags: ["kubernetes", "containers", "devops"]
categories: ["kubernetes"]
featured: true
image: "https://images.unsplash.com/photo-xxx"
lang: es
---

Your content here...

## Heading 2

Content...

### Heading 3

More content...
```

---

## Project Structure

```
src/
├── components/
│   ├── blog/       # Post rows, article header, table of contents, related posts
│   ├── effects/    # Reading progress, view tracker
│   ├── layout/     # Header, footer, topic navigation
│   ├── projects/   # Project cards
│   ├── ui/         # Comments, newsletter, archive tabs
│   └── views/      # Full pages shared by both languages
├── content/        # blog/es, blog/en and projects
├── i18n/           # Translations and URL helpers
├── layouts/
├── lib/            # Site configuration and helpers
├── pages/          # Routes: es/ and en/
├── scripts/        # Client-side code
└── styles/global.css
functions/          # Cloudflare Pages middleware and D1 API
scripts/            # Validation, smoke tests and image generation
```

Site configuration (name, URL, author, social links) lives in
`src/lib/constants.ts`.

---

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

`.github/workflows/deploy.yml` publishes every branch as a preview. `main` goes
to a `staging` preview first and reaches production only if
`scripts/check-deployment.sh` passes there; production is checked again after.

### D1 Database Setup

The D1 database tables are auto-created on first API call. Tables:

- `page_views` - View tracking
- `post_likes` - Like tracking
- `comments` - Comments storage
- `newsletter_subscribers` - Newsletter subscriptions
- `contact_submissions` - Contact form data

### CI: PR Review and Auto-Merge

Every pull request against `main` (including Dependabot updates) goes through
`.github/workflows/pr-review.yml`: a technical gate (build, lint, `astro
check`, dependency audit, article validation, dead-link check, browser smoke
test) runs first,
then Claude Code reviews the diff for real bugs, security issues, and
functional regressions. Only if both pass does the workflow approve and
squash-merge the PR automatically; any blocking finding leaves a comment and
fails the check instead.

The dependency audit only fails on high/critical advisories that the PR
introduces compared to `main` (`scripts/audit-new-advisories.mjs`), so a new
advisory in a transitive dependency does not block every open PR. The Node.js
version for local work and CI lives in `.nvmrc`.

The smoke test (`scripts/smoke-test.mjs`) serves the build with its Functions
and a local D1, then drives a real browser through the main pages on mobile and
desktop: JavaScript and CSP errors, overflow, theme, search, menu and API. To
run it locally:

```bash
npx wrangler d1 execute blog-analytics --local --file schema.sql
npx wrangler pages dev dist --port 8788
node scripts/smoke-test.mjs http://127.0.0.1:8788
```

Dependabot waits 7 days before proposing a new version (30 for npm majors);
security fixes do not wait.

Dependabot PRs cannot read the repository secrets, so they only run the gate
there; `dependabot-review.yml` then reviews and merges them from `main`. Both
paths share `claude-review.yml`, which merges with `PR_MERGE_PAT`: a fine-grained
token for this repository with read and write access to Contents, Pull requests
and Workflows.

---

## i18n (Internationalization)

The blog supports Spanish (default) and English:

- Spanish posts: `src/content/blog/es/*.md`
- English posts: `src/content/blog/en/*.md`

Automatic language detection based on visitor country (via Cloudflare `CF-IPCountry` header).

---

## License

MIT
