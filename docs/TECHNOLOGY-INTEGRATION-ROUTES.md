# Technology and Service Integration Routes

**Snapshot:** 2026-12-02  
**Interactive view:** https://symbiotyc.github.io/company-history/integrations.html  
**Machine-readable graph:** ../data/company-map.json

| Route | Evidence status | Capability contributed | Source |
|---|---|---|---|
| CYIDE → Codex binary/local adapter → CY/Kilo gateway | README and source documented | VS Code coding-agent interface and API protocol translation | [CYIDE](https://github.com/SYMBIOTYC/CYIDE) |
| CY CLI → CY API Worker / gateway | CLI source and endpoint reference; live health not verified | Cross-platform terminal access to the CY agent | [CY CLI](https://github.com/SYMBIOTYC/cy-cli) |
| PLUGINS → AMPHETAMIN MCP host | Three read-only tools documented as live; writes gated | Common Plugin / Tool / Skill invocation and MCP ingress | [PLUGINS](https://github.com/SYMBIOTYC/PLUGINS) |
| AMPHETAMIN → GROUP Compute Control Plane | Private Service Binding documented; read-only operations | Authenticated compute health, capabilities and job reads | [GROUP](https://github.com/SYMBIOTYC/GROUP) |
| GROUP → Worker Registry / CPU / VPS classes | Architecture and schema present; enrollment and dispatch gated | Worker identity, policy, capacity and scheduling contracts | [GROUP](https://github.com/SYMBIOTYC/GROUP) |
| SpineAnimator → spine-scripts → public CI runner → export packages | Source and Wiki documented; per-pipeline E2E status varies | PSD/PSB preparation, Spine conversion and reproducible verification | [SA-Wiki](https://github.com/SpineAnimator/SA-wiki) |
| 2Spine / 3Spine → Spine-Link | Product relationship partial; compatibility and ownership gates remain | Desktop preparation to browser preview workflow | [Spine-Link](https://github.com/vladleopold/spine-link) |
| GracePlan → browser extension / desktop relay / Chromium | README and source tree documented | Web planning with browser and desktop execution | [GracePlan](https://github.com/ukraine-devs/GracePlan) |
| Ecosystem Registry → Company History | Snapshot import implemented; automatic sync not configured | Searchable assets, repositories, graph and timeline | [Ecosystem Registry](https://github.com/SYMBIOTYC/Ecosystem-Registry) |
| awesome-selfhosted-data → external candidates | External read-only discovery only | Open-source discovery for SearXNG, Meilisearch, OpenSearch, Ollama, Open WebUI and Forgejo | [Catalog data](https://github.com/awesome-selfhosted/awesome-selfhosted-data) |

## Evidence semantics

- **Documented** means the source tree, README, contract or architecture record explicitly describes the route.
- **Partial** means some components or interfaces exist, but runtime health, full workflow acceptance or production execution is not established.
- **Candidate** means a product/portfolio relationship is plausible or owner-declared but ownership or integration is not independently complete.
- **Planned** means an architecture target, not a deployed connection.
- **External** means a third-party catalogue or technology reference, not a partnership or group-owned product.

A configured workflow is not a healthy service. A private Service Binding does not imply public API exposure. A public CI runner is not a persistent compute server. A technical bridge is not evidence of a commercial partnership.
