import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeItemFanTransform,
  computeWheelArcSlot,
  filterWinterItems,
  formatItemDimension,
  formatLetterLines,
  getPlanSummaryForRegion,
} from './mailClubLogic.ts';
import { sanitizeApiBaseUrl, sanitizeHttpsUrl } from '../config/siteConfig.ts';

test('computeItemFanTransform tucks items inside pocket when closed and fans 5 items when open', () => {
  for (let i = 0; i < 5; i++) {
    const closed = computeItemFanTransform(i, 5, 0, null, null);
    assert.ok(closed.z > 0.022 && closed.z < 0.08);
    assert.ok(closed.y >= 1.0 && closed.y <= 1.2);
    assert.ok(closed.scale <= 0.5);
  }

  const open = [0, 1, 2, 3, 4].map((i) => computeItemFanTransform(i, 5, 1, null, null));
  for (let i = 0; i < 5; i++) {
    assert.ok(open[i].y > 2.5);
    if (i > 0) assert.ok(open[i].x > open[i - 1].x);
  }

  const selected = computeItemFanTransform(2, 5, 1, 2, null);
  assert.ok(selected.z > open[2].z && selected.y > open[2].y && selected.scale > open[2].scale);
});

test('filterWinterItems filters both categories and permanent archive memories', () => {
  const sampleItems = [
    {
      id: 'current-1',
      index: 0,
      title: 'Winter Pond Duckling Print',
      shortLabel: 'Duckling',
      category: 'Art Print' as const,
      kind: 'print' as const,
      seasonSlug: 'winter-2026',
      archivedYear: 2026,
      isMemory: false,
      dimensions: { in: '4 × 6 in', mm: '102 × 152 mm', cm: '10.2 × 15.2 cm' },
      materialSpec: '300 GSM',
      imagePath: '/assets/aistudio/duck_a198017b.png',
      aspectRatio: 0.84,
      summary: 'Cozy winter pond duckling print.',
      story: 'Story',
      collectorNote: 'Note',
      paletteHex: ['#FFFFFF'],
      highlights: ['Highlight'],
    },
    {
      id: 'memory-1',
      index: 1,
      title: 'Past Hearthside Memory Bookmark',
      shortLabel: 'Memory Bookmark',
      category: 'Bookmark' as const,
      kind: 'bookmark' as const,
      seasonSlug: 'christmas-2025',
      archivedYear: 2025,
      isMemory: true,
      dimensions: { in: '2.9 × 4.1 in', mm: '74 × 105 mm', cm: '7.4 × 10.5 cm' },
      materialSpec: '300 GSM',
      imagePath: '/assets/aistudio/pixelbookmark_6ac645f3.png',
      aspectRatio: 0.34,
      summary: 'Archived Christmas keepsake.',
      story: 'Stored indefinitely',
      collectorNote: 'Note',
      paletteHex: ['#000000'],
      highlights: ['Archive memory'],
    },
  ];

  assert.equal(filterWinterItems(sampleItems, 'All', '', 'all').length, 2);
  assert.equal(filterWinterItems(sampleItems, 'All', '', 'current').length, 1);
  assert.equal(filterWinterItems(sampleItems, 'All', '', 'memories').length, 1);
  assert.equal(filterWinterItems(sampleItems, 'Bookmark', '', 'memories')[0]?.id, 'memory-1');
});

test('formatItemDimension and getPlanSummaryForRegion return region-accurate pricing and dimensions', () => {
  const dims = { in: '4 × 6 in', mm: '102 × 152 mm', cm: '10.2 × 15.2 cm' };
  assert.equal(formatItemDimension(dims, 'in'), '4 × 6 in');
  assert.equal(formatItemDimension(dims, 'mm'), '102 × 152 mm');
  assert.equal(formatItemDimension(dims, 'cm'), '10.2 × 15.2 cm');

  const intl = getPlanSummaryForRegion('international');
  const india = getPlanSummaryForRegion('india');
  assert.equal(intl.methods[0]?.id, 'patreon');
  assert.equal(india.methods[0]?.id, 'google_form');
});

test('formatLetterLines wraps text safely and computeWheelArcSlot stays symmetric', () => {
  const lines = formatLetterLines('Wishing you warm cocoa and bright stars this winter season.', 8);
  assert.equal(lines.length, 8);
  assert.ok(lines[0].length > 0 && lines[0].length <= 36);

  const slots = [0, 1, 2, 3, 4, 5, 6].map((i) => computeWheelArcSlot(i, 7, 13, 5));
  assert.equal(slots[3].yOffsetPx, 0);
  assert.equal(slots[0].yOffsetPx, slots[6].yOffsetPx);
  assert.equal(slots[0].rotateDeg, -slots[6].rotateDeg);
});

test('external URL sanitizers allow HTTPS links and reject unsafe javascript/http schemes', () => {
  assert.equal(
    sanitizeHttpsUrl('https://docs.google.com/forms/d/e/test-form/viewform'),
    'https://docs.google.com/forms/d/e/test-form/viewform'
  );
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpsUrl('http://insecure.example.com/form'), null);
  assert.equal(sanitizeHttpsUrl(''), null);

  assert.equal(sanitizeApiBaseUrl('https://api.thepixelpoint.club/v1'), 'https://api.thepixelpoint.club');
  assert.equal(sanitizeApiBaseUrl('http://localhost:4000/test'), 'http://localhost:4000');
  assert.equal(sanitizeApiBaseUrl('http://untrusted-host.example'), '');
});

test('frontend contains zero direct browser database writes, secrets, or forbidden alias names', () => {
  const srcRoot = path.resolve(import.meta.dirname, '..');
  const walkFiles = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return walkFiles(fullPath);
      return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') ? [fullPath] : [];
    });

  const forbiddenAlias = ['client', 'email'].join('_');
  const forbiddenSecret = ['SUPABASE', 'SERVICE', 'ROLE', 'KEY'].join('_');
  for (const filePath of walkFiles(srcRoot)) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(content.includes(forbiddenAlias), false, `Found forbidden identifier in ${filePath}`);
    assert.equal(content.includes(forbiddenSecret), false, `Secret leaked in frontend ${filePath}`);
    assert.equal(/supabase[A-Za-z0-9_]*\.from\(/.test(content), false, `Direct Supabase DB call found in ${filePath}`);
    assert.equal(/supabase[A-Za-z0-9_]*\.storage\./.test(content), false, `Direct Supabase Storage call found in ${filePath}`);
  }
});
