# SYMBIOTYC Group — Company History & Interactive Ecosystem Map

Multilingual corporate-history, sector map, service-route and evidence register for the SYMBIOTYC ecosystem.

## Public surfaces
- Main SYMBIOTYC portal: https://symbiotyc.vercel.app/
- Company History (dark interactive homepage): https://symbiotyc.github.io/company-history/
- Group structure and capability map: https://symbiotyc.github.io/company-history/structure.html
- Timeline and strategic consolidation / M&A ledger: https://symbiotyc.github.io/company-history/timeline.html
- Technology and service integration routes: https://symbiotyc.github.io/company-history/integrations.html
- Searchable asset and repository portfolio: https://symbiotyc.github.io/company-history/portfolio.html
- Seven sector landing pages: `sectors/ai.html`, `cloud.html`, `animation.html`, `work-platforms.html`, `creator-business.html`, `candidate-portfolio.html`, `open-ecosystem.html`.

## Languages
English, Ukrainian, Russian, French, Italian, Spanish, Simplified Chinese, Korean, Japanese, Dutch, Polish, Australian English, Vietnamese and German. The selector is shared across all pages. Russian is the default locale.

## Site architecture
- `index.html` — dark homepage with animated interactive SVG organization graph, node inspection, branch filters, group domains and timeline summary.
- `structure.html` — light sector/capability page.
- `timeline.html` — light source-backed chronology and strategic-scope / M&A ledger.
- `integrations.html` — light product, library, API, agent and compute service routes.
- `portfolio.html` — light searchable inventory of all 72 asset and 86 repository records.
- `data/company-map.json` — graph nodes/edges, routes, dated milestones, strategic-scope register, 14 locale dictionaries, seven dedicated sector landing pages and link network.
- `data/ecosystem.json` — registry snapshot with GitHub repository creation dates for all 86 records; the 85 pre-existing records were audited on 2026-12-02 and SYMBIOTYC/company-history metadata was checked on 2026-12-09.
- `CHRONOLOGY.md` — detailed evidence chronology and governance/transaction policy.
- `llms.txt`, `sitemap.xml`, `robots.txt` — machine-readable discovery and crawl entry points.
- `assets/marks/` — custom visual wordmarks used for product nodes; GitHub avatars are used only as source-owner identity markers.
- `.github/workflows/pages.yml` — validates the data contract with Node's built-in test runner. GitHub's repository Pages workflow builds and deploys the main branch.

## Evidence rules
Repository origin, product launch, strategic inclusion, technical integration, production readiness, legal ownership and IP transfer are separate evidence classes. The 2026-11-27 group charter establishes a strategic consolidation scope; it is not evidence of a completed legal merger or acquisition. Legal completion dates remain unknown until primary corporate evidence is added.

The 86 repository records are split into 20 SYMBIOTYC, 18 SpineAnimator, 44 personal-owner vladleopold, 2 ukraine-devs and 2 external catalog repositories. Personal-owner and external repositories are not automatically treated as group-owned. The 72 asset records are not a count of companies or production services.

## Development and verification
Node.js 22 is sufficient; no third-party package dependencies are required.

```bash
npm test
node --check assets/site.js
```

The data-contract test suite runs on each main-branch push. GitHub Pages uses the repository's configured automatic Pages build/deployment workflow. The tests validate locale coverage, graph edge integrity, event provenance fields, integration routes, transaction-state safeguards, repository date coverage and sector landing pages.

## SYMBIOTYC Cloud — Documentation & Integration

### Canonical Documentation
- [Public API Wiki](https://github.com/SYMBIOTYC/CLOUD)
- [Public Site](https://symbiotyc.github.io/CLOUD/)

### Component Documentation
- Company History / organization-sector Wiki mapping: **UNMAPPED** — no authoritative company-history sector page was verified in the public API Wiki or private Wiki tree.
- Remediation owner: SYMBIOTYC Documentation Governance
- Remediation: identify or publish the canonical organization-history sector page before marking this repository compliant.

### Ownership
- Corporate history and public ecosystem-map source: this repository
- Public platform contracts and component catalog: SYMBIOTYC/CLOUD
- Cross-project inventory: SYMBIOTYC/Ecosystem-Registry
