# SymplecticLabs

**SymplecticLabs** is an independent multidisciplinary R&D lab, engineering portfolio, and embedded systems / RF consulting studio built with [Eleventy (11ty)](https://www.11ty.dev/) and deployed via GitHub Pages.

## Site Architecture

```text
SymplecticLabs/
├── .github/workflows/deploy.yml     # GitHub Pages CI/CD build & deploy
├── .eleventy.js                     # Eleventy v3 config (build-time KaTeX, Prism, drafts)
├── src/
│   ├── _data/site.json              # Central site metadata, links, domains, consulting config
│   ├── _includes/
│   │   ├── base.njk                 # Global HTML shell, nav, light/dark toggle, footer
│   │   ├── project.njk              # Shared layout for engineering & research hub pages
│   │   └── note.njk                 # Shared layout for Lab Notes
│   ├── assets/
│   │   ├── css/style.css            # Dark instrument + light theme & syntax styles
│   │   ├── js/
│   │   │   ├── theme-and-motif.js   # Theme toggle, project filters, conformal hero canvas
│   │   │   └── complex-grapher.js   # Interactive 3D local-fiber complex function grapher
│   │   ├── img/                     # Renders, schematics, plots, logos
│   │   └── docs/                    # Sanitized resume/CV PDFs & published paper PDFs
│   ├── projects/                    # Project write-ups & Research Program Hubs (*.md)
│   ├── notes/                       # Lab Notes, derivations, bench logs (*.md)
│   ├── index.njk                    # Landing page (/)
│   ├── projects.njk                 # Filterable projects catalog (/projects/)
│   ├── notes.njk                    # Lab Notes index (/notes/)
│   ├── consulting.njk               # Embedded systems & RF contracting (/consulting/)
│   └── about.njk                    # Bio, toolchain, test bench & CV links (/about/)
├── LICENSE                          # MIT License (site code, templates, CSS, scripts)
└── LICENSE-CONTENT                  # All Rights Reserved (writing, papers, art, branding)
```

## Local Development

```bash
npm install
npm run dev          # Local dev server at http://localhost:8080/ (shows draft: true pages)
npm run build:pages  # Production build with /SymplecticLabs/ pathPrefix (excludes drafts)
```

### Adding New Projects or Lab Notes
- **Projects:** Drop a `.md` file into `src/projects/` with YAML frontmatter (`title`, `domain`, `status`, `tags`, `summary`, `stack`, `year`, optional `repo`, `publications`, or `draft: true`).
- **Drafts:** Set `draft: true` in frontmatter to preview unfinished work locally with `npm run dev` while excluding it from production GitHub Pages builds.
- **Resumes / CVs & Papers:** Place sanitized PDFs in `src/assets/docs/` and update paths in `src/_data/site.json`.
- **Contact Form:** Update `consulting.formAction` in `src/_data/site.json` with your Formspree or Web3Forms endpoint to activate the static consulting intake form.

### Migrating to a Custom Domain
1. Add your domain to `src/CNAME` and passthrough-copy it in `.eleventy.js`.
2. Change `PATH_PREFIX` from `/SymplecticLabs/` to `/` in `.github/workflows/deploy.yml` and update `url` in `src/_data/site.json`.

## Licensing (Dual-License Model)

This repository uses a dual-license structure:

- **Site Code, Templates, CSS & Tooling — MIT License:** All Eleventy configuration (`.eleventy.js`), Nunjucks templates (`src/_includes/`, `src/*.njk`), stylesheets (`src/assets/css/`), and build/workflow files are licensed under the [MIT License](LICENSE).
- **Original Writing, Research, Diagrams, Renders & Branding — All Rights Reserved:** All original project write-ups, lab notes, research summaries, mathematical derivations, schematics, PCB/3D renders, plots, photography, and **SymplecticLabs** branding remain **Copyright © 2026 Padraic Heberlein. All Rights Reserved.** See [LICENSE-CONTENT](LICENSE-CONTENT) for details.
