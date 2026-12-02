import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const map = JSON.parse(await readFile(new URL('../data/company-map.json', import.meta.url), 'utf8'));
const locales = ['en','uk','ru','fr','it','es','zh','ko','ja','nl','pl','en-AU','vi','de'];

test('company map contains every requested language', () => {
  assert.deepEqual(Object.keys(map.i18n).sort(), [...locales].sort());
});

test('organization graph has a group root, six domains and resolvable edges', () => {
  assert.ok(map.graph.nodes.some(n => n.id === 'symbiotyc-group' && n.kind === 'root'));
  assert.ok(map.graph.nodes.filter(n => n.kind === 'sector').length >= 6);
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
