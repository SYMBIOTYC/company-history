import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const map = JSON.parse(await readFile(new URL('../data/company-map.json', import.meta.url), 'utf8'));
const ecosystem = JSON.parse(await readFile(new URL('../data/ecosystem.json', import.meta.url), 'utf8'));
const locales = ['en','uk','ru','fr','it','es','zh','ko','ja','nl','pl','en-AU','vi','de'];

test('company map contains every requested language', () => {
  assert.deepEqual(Object.keys(map.i18n).sort(), [...locales].sort());
});

test('organization graph has a group root, six domains and resolvable edges', () => {
  assert.ok(map.graph.nodes.some(n => n.id === 'symbiotyc-group' && n.kind === 'root'));
  assert.ok(map.graph.nodes.filter(n => n.kind.startsWith('sector')).length >= 6);
  const ids = new Set(map.graph.nodes.map(n => n.id));
  assert.ok(map.graph.edges.length >= 12);
  for (const edge of map.graph.edges) {
    assert.ok(ids.has(edge.from), `missing source node: ${edge.from}`);
    assert.ok(ids.has(edge.to), `missing target node: ${edge.to}`);
  }
});

test('timeline distinguishes repository origin, strategic scope and legal transactions', () => {
  assert.ok(map.timeline.length >= 12);
  for (const event of map.timeline) {
    assert.match(event.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(event.title && event.effect && event.source);
    assert.ok(['repository-origin','commit','strategic-scope','integration','legal-transaction','documentation'].includes(event.date_type));
  }
  assert.ok(map.transactions.some(t => t.status === 'not-verified'));
});

test('service and technology routes are explicitly classified', () => {
  assert.ok(map.routes.length >= 8);
  for (const route of map.routes) {
    assert.ok(route.from && route.to && route.label && route.evidence_status);
  }
});

test('external links are absolute URLs and legal M&A is not invented', () => {
  for (const link of map.links) assert.match(link.url, /^https:\/\//);
  assert.equal(map.transactions.filter(t => t.status === 'completed').length, 0);
});

test('all 86 repository records reconcile to the canonical snapshot and retain creation-date provenance', () => {
  assert.equal(ecosystem.snapshot, '2026-12-09');
  assert.equal(ecosystem.repositories.length, 86);
  const ownerCounts = ecosystem.repositories.reduce((counts, repo) => {
    counts[repo.owner] = (counts[repo.owner] || 0) + 1;
    return counts;
  }, {});
  assert.deepEqual(ownerCounts, {
    SYMBIOTYC: 20,
    SpineAnimator: 18,
    vladleopold: 44,
    'ukraine-devs': 2,
    'awesome-selfhosted': 2
  });
  for (const repo of ecosystem.repositories) {
    assert.match(repo.created_at_utc, /^\d{4}-\d{2}-\d{2}T/);
    assert.match(repo.metadata_verified_utc, /^2026-12-0[29]$/);
  }
  const companyHistory = ecosystem.repositories.find(repo => repo.repository === 'SYMBIOTYC/company-history');
  assert.ok(companyHistory, 'newly reconciled SYMBIOTYC/company-history record must be present');
  assert.equal(companyHistory.created_at_utc, '2026-12-02T17:21:29Z');
  assert.equal(companyHistory.metadata_verified_utc, '2026-12-09');
  assert.equal(ecosystem.repositories.filter(repo => repo.metadata_verified_utc === '2026-12-02').length, 85);
  assert.equal(ecosystem.assets.length, 72);
});

test('all locale portfolio copy and evidence footers use the reconciled snapshot', async () => {
  assert.equal(map.snapshot, '2026-12-09');
  for (const locale of locales) {
    assert.ok(map.i18n[locale].portfolioText.includes('86'), locale + ' portfolio copy must show 86 repositories');
    assert.ok(map.i18n[locale].snapshotLine.includes('2026-12-09'), locale + ' snapshot footer must use 2026-12-09');
  }
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const portfolio = await readFile(new URL('../portfolio.html', import.meta.url), 'utf8');
  assert.ok(home.includes('<strong id="repoCount">86</strong>'));
  assert.ok(portfolio.includes('72 asset records and 86 repository records'));
  assert.ok(portfolio.includes('158 records'));
});

test('all five site surfaces exist, use the shared locale selector and correct themes', async () => {
  for (const [file, theme] of [['index.html','dark-page'],['structure.html','light-page'],['timeline.html','light-page'],['integrations.html','light-page'],['portfolio.html','light-page'],['sectors/ai.html','light-page'],['sectors/cloud.html','light-page'],['sectors/animation.html','light-page'],['sectors/work-platforms.html','light-page'],['sectors/creator-business.html','light-page'],['sectors/candidate-portfolio.html','light-page'],['sectors/open-ecosystem.html','light-page']]) {
    const html = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.ok(html.includes('data-lang-select'), file + ' missing language selector');
    assert.ok(html.includes(theme), file + ' has wrong theme');
    assert.ok(html.includes('assets/site.js'), file + ' missing app bundle');
    if (file.startsWith('sectors/')) { assert.ok(html.includes('data-base="../"')); assert.ok(html.includes('id="sectorDetail"')); }
  }
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(home.includes('id="groupGraph"'));
  assert.ok(home.includes('id="graphFilters"'));
});

test('browser application JavaScript parses successfully', () => {
  execFileSync(process.execPath, ['--check', new URL('../assets/site.js', import.meta.url).pathname]);
});

test('all locale dictionaries cover shared navigation and sector landing copy', () => {
  const required = ['home','map','timeline','integration','portfolio','docs','menu','heroTitle','mapTitle','timelineTitle','mnaTitle','routesTitle','portfolioTitle','capabilities','stack','candidateTitle','candidateDesc'];
  for (const locale of locales) {
    for (const key of required) assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
  }
});

test('each sector has a dedicated landing page and route metadata', () => {
  assert.equal(map.sectors.length, 7);
  for (const sector of map.sectors) {
    assert.ok(sector.page);
    assert.ok(Array.isArray(sector.route_ids));
    assert.ok(Array.isArray(sector.seo_keywords));
  }
});


test('homepage interface copy is translated and bound for every supported locale', async () => {
  const required = ["graphLiveLabel","graphAria","legendDocumented","legendStrategic","legendCandidate","legendExternal","domainAiLabel","domainCloudLabel","domainProductionLabel","domainWorkLabel","domainCreatorLabel","domainOpenLabel","legalBadge","legalContext","transactionRegister","evidenceSnapshot","evidencePolicyDetail","snapshotLine","mobileGroupSub","navOpen","navClose","navToggle","navPrimary"];
  const dynamicKeys = ['mobileGroupSub','navOpen','navClose','navToggle','navPrimary'];
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  for (const key of required) {
    assert.ok(home.includes('data-i18n="' + key + '"') || home.includes('data-i18n-aria="' + key + '"') || dynamicKeys.includes(key), 'homepage missing binding for ' + key);
  }
  for (const locale of locales) {
    for (const key of required) assert.ok(map.i18n[locale][key], locale + ' missing homepage translation ' + key);
  }
  assert.ok(app.includes("$$('[data-i18n-aria]')"), 'accessible labels must update on language change');
  assert.ok(app.includes("$$('[data-i18n-title]')"), 'navigation tooltips must update on language change');
  assert.ok(app.includes('meta[property="og:description"]'), 'Open Graph description must update with selected language');
});


test('all site footers, language controls and sector SEO descriptions are localized', async () => {
  const pages = ["index.html","integrations.html","portfolio.html","structure.html","timeline.html","sectors/ai.html","sectors/cloud.html","sectors/animation.html","sectors/work-platforms.html","sectors/creator-business.html","sectors/candidate-portfolio.html","sectors/open-ecosystem.html"];
  const keys = ["footerPortalLink","footerRegistryLink","footerCloudWikiLink","footerSourceLink","footerChronologyLink","footerMnaLink","footerRoutesLink","footerLlmLink","footerEvidenceDocsLink"];
  const urlToKey = {
    'https://symbiotyc.vercel.app':'footerPortalLink',
    'https://github.com/SYMBIOTYC/Ecosystem-Registry':'footerRegistryLink',
    'https://github.com/SYMBIOTYC/SYMBIOTYC-CLOUD-WIKI':'footerCloudWikiLink',
    'https://github.com/SYMBIOTYC/company-history':'footerSourceLink',
    'https://github.com/SYMBIOTYC/company-history/blob/main/CHRONOLOGY.md':'footerChronologyLink',
    'https://github.com/SYMBIOTYC/company-history/blob/main/docs/STRATEGIC-CONSOLIDATION-REGISTER.md':'footerMnaLink',
    'https://github.com/SYMBIOTYC/company-history/blob/main/docs/TECHNOLOGY-INTEGRATION-ROUTES.md':'footerRoutesLink',
    'https://symbiotyc.github.io/company-history/llms.txt':'footerLlmLink',
    'https://github.com/SYMBIOTYC/company-history/tree/main/docs':'footerEvidenceDocsLink'
  };
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  for (const page of pages) {
    const html = await readFile(new URL('../' + page, import.meta.url), 'utf8');
    assert.ok(html.includes('data-i18n-aria="language"'), page + ' language selector needs a localized accessible name');
    assert.ok(html.includes('data-i18n-aria="navPrimary"'), page + ' primary navigation needs a localized accessible name');
    for (const [url,key] of Object.entries(urlToKey)) {
      if (html.includes('href="' + url + '"')) assert.ok(html.includes('data-i18n="' + key + '"'), page + ' footer link missing ' + key);
    }
    if (/Snapshot: 2026-12-\d{2}/.test(html)) assert.ok(html.includes('data-i18n="snapshotLine"'), page + ' evidence snapshot is not localized');
  }
  for (const locale of locales) for (const key of keys) assert.ok(map.i18n[locale][key], locale + ' missing footer translation ' + key);
  assert.ok(app.includes("page==='sector'?sectorDescKey"), 'sector description metadata must use sector copy');
  assert.ok(app.includes("link[rel=\"canonical\"]"), 'canonical URL must follow the selected locale');
  assert.ok(app.includes('meta[property="og:url"]'), 'Open Graph URL must follow the selected locale');
});


test('internal section headings and inventory record count are localized in all 14 languages', async () => {
  const pageKeys = {"integrations.html":["routesEyebrow","linkNetworkEyebrow","linkNetworkHeading","linkNetworkLead"],"portfolio.html":["portfolioEyebrow"],"structure.html":["structureEyebrow","sectorMapEyebrow","surfaceEyebrow"],"timeline.html":["timelineEyebrow","mnaEyebrow","ledgerExplanation"],"sectors/ai.html":["sectorAiEyebrow","sectorProvenanceEyebrow"],"sectors/cloud.html":["sectorCloudEyebrow","sectorProvenanceEyebrow"],"sectors/animation.html":["sectorAnimationEyebrow","sectorProvenanceEyebrow"],"sectors/work-platforms.html":["sectorWorkEyebrow","sectorProvenanceEyebrow"],"sectors/creator-business.html":["sectorCreatorEyebrow","sectorProvenanceEyebrow"],"sectors/candidate-portfolio.html":["sectorPortfolioEyebrow","sectorProvenanceEyebrow"],"sectors/open-ecosystem.html":["sectorOpenEyebrow","sectorProvenanceEyebrow"]};
  const required = ["routesEyebrow","linkNetworkEyebrow","linkNetworkHeading","linkNetworkLead","portfolioEyebrow","records","structureEyebrow","sectorMapEyebrow","surfaceEyebrow","timelineEyebrow","mnaEyebrow","ledgerExplanation","sectorAiEyebrow","sectorCloudEyebrow","sectorAnimationEyebrow","sectorWorkEyebrow","sectorCreatorEyebrow","sectorPortfolioEyebrow","sectorOpenEyebrow","sectorProvenanceEyebrow"];
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  for (const [page,keys] of Object.entries(pageKeys)) {
    const html = await readFile(new URL('../' + page, import.meta.url), 'utf8');
    for (const key of keys) assert.ok(html.includes('data-i18n="' + key + '"'), page + ' missing ' + key);
  }
  for (const locale of locales) for (const key of required) assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
  assert.ok(app.includes("t('records')"), 'inventory result count must use translated record label');
});


test('homepage timeline event copy is localized for all 14 languages', () => {
  const expected = [{"id":"public-api-wiki-history","match":"Public Cloud API Wiki and Company History platform"},{"id":"cloud-compute-foundation","match":"Cloud compute classes, GROUP control plane, registries and plugin hub created"},{"id":"group-consolidation-charter","match":"Group consolidation charter records five strategic constituents"},{"id":"sa-wiki-cloud-control","match":"SA-Wiki and private SYMBIOTYC Cloud control repository created"},{"id":"spine-link-computer","match":"Spine-Link computer repository created"}];
  const latest = map.timeline.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0, expected.length);
  assert.deepEqual(latest.map(event => event.id), expected.map(event => event.id));
  for (const locale of locales) {
    for (const event of expected) {
      for (const field of ['title','scope','reason','effect']) {
        const key = 'event_' + event.id + '_' + field;
        assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
      }
    }
  }
});
test('timeline renderer reads localized fields and keeps evidence links intact', async () => {
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  assert.ok(app.includes("const eventText=(e,field)=>"), 'timeline translation helper is required');
  assert.ok(app.includes("eventText(e,'title')"), 'timeline title must be localized');
  assert.ok(app.includes("eventText(e,'scope')"), 'timeline scope must be localized');
  assert.ok(app.includes("eventText(e,'reason')"), 'timeline reason must be localized');
  assert.ok(app.includes("eventText(e,'effect')"), 'timeline effect must be localized');
});


test('all ten technology routes have localized labels, statuses, effects and evidence classes', () => {
  const kindKeys = {"documented":"routeKindDocumented","partial":"routeKindPartial","candidate":"routeKindCandidate","external":"routeKindExternal"};
  assert.equal(map.routes.length, 10);
  for (const locale of locales) {
    for (const key of Object.values(kindKeys)) assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
    for (const route of map.routes) {
      for (const field of ['label','evidence_status','effect']) {
        const key = 'route_' + route.id + '_' + field;
        assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
      }
    }
  }
});
test('technology route renderer uses translated metadata and preserves endpoint identities', async () => {
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  assert.ok(app.includes("const routeText=(r,field)=>"), 'route translation helper is required');
  assert.ok(app.includes("routeText(r,'label')"), 'route label must be localized');
  assert.ok(app.includes("routeText(r,'evidence_status')"), 'evidence status must be localized');
  assert.ok(app.includes("routeText(r,'effect')"), 'route effect must be localized');
  assert.ok(app.includes('const routeKindKeys='), 'route kind lookup must be declared in the runtime');
  assert.ok(app.includes('t(routeKindKeys[r.kind])'), 'route evidence class must use the runtime mapping');
});


test('inventory and graph machine labels have translations in all locales', async () => {
  const keys = ["assetRecord","repositoryRecord","statusUnverified","statusDevelopment","statusConfigured","nodeRoot","nodeSector","nodeSectorCandidate","nodeSectorExternal","nodeProduct","nodeService","nodeInfrastructure","nodeCandidate","nodeExternal"];
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  for (const locale of locales) for (const key of keys) assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
  for (const status of ['UNVERIFIED','DEVELOPMENT','CONFIGURED']) assert.ok(app.includes(status), 'missing inventory status ' + status);
  assert.ok(app.includes('nodeKindLabel(x.kind)'), 'mobile graph node kind must be localized');
  assert.ok(app.includes("t('assetRecord')"), 'inventory record type must be localized');
  assert.ok(app.includes('inventoryStatusLabel(x.status)'), 'inventory status must be localized');
});


test('inventory type, created-date and empty-result labels are translated', async () => {
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  for (const locale of locales) {
    assert.ok(map.i18n[locale].createdOn, locale + ' missing createdOn');
    assert.ok(map.i18n[locale].noMatchingRecords, locale + ' missing noMatchingRecords');
  }
  assert.ok(app.includes("t('assetRecord')"), 'asset records need translated type labels');
  assert.ok(app.includes("t('repositoryRecord')"), 'repository records need translated type labels');
  assert.ok(app.includes("t('createdOn')"), 'created date label must be translated');
  assert.ok(app.includes("t('noMatchingRecords')"), 'empty state must be translated');
});


test('inventory owner scope and evidence labels are localized for all supported locales', async () => {
  const ownerKeys = ["ownerIndividualUnknown","ownerGroupGovRepoOwner","ownerRelationshipUnverified","ownerSpineGovDocumented","ownerProjectScope","ownerPersonalGroupConfirm","ownerExternalPlatform","ownerPersonalOwnershipUnverified","ownerGroupGovPersonalRepo","ownerEcosystemConfirm","ownerPersonalNotVerified","ownerExternalProvider"];
  const evidenceKeys = ['evidenceVerified','evidenceUnverified','evidencePartial'];
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  for (const locale of locales) {
    for (const key of ownerKeys.concat(evidenceKeys)) assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
  }
  assert.ok(app.includes('inventoryOwnerLabel(x.owner)'), 'inventory owner scope must be localized');
  assert.ok(app.includes('inventoryEvidenceLabel(x.evidence)'), 'evidence and visibility labels must be localized');
});


test('capability lists for all seven sectors are localized in all 14 languages', () => {
  const sectorKeys = {"ai":["capAiAgents","capAiRouting","capAiIdeCli","capAiToolSkill","capAiAdapters"],"cloud":["capCloudIdentity","capCloudRegistry","capCloudScheduling","capCloudGateway","capCloudProvenance","capCloudAudit"],"animation":["capAnimationIngestion","capAnimationPipeline","capAnimationVisual","capAnimationAuthoring","capAnimationPreview"],"ukraine":["capWorkPlanning","capWorkBrowser","capWorkRelay","capWorkWorkflow","capWorkGuarantee"],"creator":["capCreatorServices","capCreatorBusiness"],"portfolio":["capPortfolioSpine","capPortfolioAds","capPortfolioRuntime","capPortfolioOther"],"external":["capExternalDiscovery","capExternalSearch","capExternalInference"]};
  for (const locale of locales) {
    for (const [sectorId,keys] of Object.entries(sectorKeys)) {
      const sector = map.sectors.find(item => item.id === sectorId);
      assert.ok(sector, 'missing sector ' + sectorId);
      assert.equal(sector.capabilities.length, keys.length, sectorId + ' capability list length changed');
      for (const key of keys) assert.ok(map.i18n[locale][key], locale + ' missing ' + key);
    }
  }
});
test('sector cards and detail pages use localized capability and route metadata', async () => {
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  assert.ok(app.includes('capabilityText(s,x,i)'), 'sector capability text must be localized');
  assert.ok(app.includes("t('stack')"), 'technology stack heading must be localized');
  assert.ok(app.includes("routeText(r,'evidence_status')"), 'sector route status must be localized');
  assert.ok(app.includes("routeText(r,'label')"), 'sector route label must be localized');
  assert.ok(app.includes("routeText(r,'effect')"), 'sector route effect must be localized');
  assert.ok(app.includes("t(routeKindKeys[r.kind])"), 'sector route class must be localized');
});


test('mobile navigation has keyboard focus management and accessible control relationships', async () => {
  const app = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../assets/site.css', import.meta.url), 'utf8');
  assert.ok(app.includes("button.setAttribute('aria-controls','mobileDrawer')"), 'menu button must reference its controlled drawer');
  assert.ok(app.includes("drawer.querySelector('nav').setAttribute('data-i18n-aria','navPrimary')"), 'drawer navigation must have a translated accessible name');
  assert.ok(app.includes("drawer.querySelector('.mobile-drawer-close').focus()"), 'opening the drawer must move focus inside');
  assert.ok(app.includes('if(e.key===\'Tab\')'), 'drawer must trap keyboard tab navigation');
  assert.ok(app.includes('close(true)'), 'Escape must restore focus to the menu toggle');
  assert.ok(css.includes(':focus-visible'), 'keyboard focus indicators must be visible');
  assert.ok(css.includes('min-height:calc(100vh - 66px);min-height:calc(100svh - 66px)'), 'mobile hero needs a legacy viewport fallback');
  assert.ok(css.includes('html,body{overflow-x:hidden}'), 'mobile layout must prevent horizontal page overflow');
});
