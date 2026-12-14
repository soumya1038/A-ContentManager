import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultModule,
  createNewProject,
  duplicateProject,
  filterAndSortProjects,
  parseAsinInput,
  reorderModules,
  validateProjectForSubmission,
} from './aplusLogic';
import { MODULE_CATALOG } from '../data/moduleCatalog';
import { SEED_PROJECTS } from '../data/seedData';

test('all 45 catalog modules (17 Basic, 9 Brand Story, 19 Premium A+) instantiate cleanly', () => {
  assert.equal(MODULE_CATALOG.length, 45);
  assert.equal(MODULE_CATALOG.filter((m) => m.contentType === 'Basic').length, 17);
  assert.equal(MODULE_CATALOG.filter((m) => m.contentType === 'Brand Story').length, 9);
  assert.equal(MODULE_CATALOG.filter((m) => m.contentType === 'Premium A+').length, 19);

  for (const def of MODULE_CATALOG) {
    const mod = createDefaultModule(def.type);
    assert.equal(mod.type, def.type);
    assert.ok(mod.id.startsWith('mod-'));
    assert.ok(mod.data !== undefined);
  }
});

test('reorderModules moves items immutably and handles out-of-bounds safely', () => {
  const m1 = createDefaultModule('standard_company_logo');
  const m2 = createDefaultModule('standard_text');
  const m3 = createDefaultModule('standard_tech_specs');
  const original = [m1, m2, m3];

  const movedDown = reorderModules(original, 0, 2);
  assert.deepEqual(
    movedDown.map((m) => m.id),
    [m2.id, m3.id, m1.id],
  );
  assert.deepEqual(
    original.map((m) => m.id),
    [m1.id, m2.id, m3.id],
  );
  assert.equal(reorderModules(original, -1, 2), original);
  assert.equal(reorderModules(original, 1, 1), original);
});

test('parseAsinInput normalizes uppercase, deduplicates, and separates invalid entries', () => {
  const res = parseAsinInput('b0d7k9x1m2, B0D7K9X1M2\nB0D8M4Q7L1; BAD-ASIN  12345');
  assert.deepEqual(res.valid, ['B0D7K9X1M2', 'B0D8M4Q7L1']);
  assert.deepEqual(res.invalid, ['BAD-ASIN', '12345']);
});

test('validateProjectForSubmission validates standard, video poster, regimen, and brand timeline modules', () => {
  const draft = createNewProject('Premium A+');
  draft.contentName = 'Premium Validation Test';

  const vidMod = createDefaultModule('premium_full_video');
  vidMod.data.video = {
    videoUrl: '',
    title: 'Our #1 best seller demo video',
    durationLabel: '0:45',
    poster: { url: '/poster.jpg', altText: '' },
  };
  const timelineMod = createDefaultModule('brand_story_heritage_timeline');
  timelineMod.data.milestones = [
    { id: 'ms1', year: '2026', title: 'Lifetime warranty', description: 'Visit www.example.com' },
  ];
  draft.modules = [vidMod, timelineMod];

  const issues = validateProjectForSubmission(draft);
  assert.ok(issues.some((i) => i.severity === 'error' && i.message.includes('Video preview poster')));
  assert.ok(issues.some((i) => i.severity === 'warning' && i.message.includes('ranking claim')));
  assert.ok(issues.some((i) => i.severity === 'warning' && i.message.includes('warranty')));
  assert.ok(issues.some((i) => i.severity === 'warning' && i.message.includes('external website URL')));
});

test('filterAndSortProjects searches by ASIN and filters by status/type', () => {
  const byAsin = filterAndSortProjects(SEED_PROJECTS, {
    query: 'B0D8M4Q7L1',
    contentType: 'All',
    language: 'All',
    status: 'All',
    sortBy: 'modified_desc',
  });
  assert.equal(byAsin.length, 2);

  const onlyApproved = filterAndSortProjects(SEED_PROJECTS, {
    query: '',
    contentType: 'Basic',
    language: 'All',
    status: 'Approved',
    sortBy: 'name_asc',
  });
  assert.equal(onlyApproved.length, 1);
  assert.equal(onlyApproved[0].id, 'proj-studio-pro-basic');
});

test('duplicateProject resets status to Draft and clears applied ASINs', () => {
  const dup = duplicateProject(SEED_PROJECTS[0]);
  assert.notEqual(dup.id, SEED_PROJECTS[0].id);
  assert.equal(dup.status, 'Draft');
  assert.equal(dup.appliedAsins.length, 0);
  assert.ok(dup.contentName.endsWith('(Copy)'));
  assert.equal(dup.modules.length, SEED_PROJECTS[0].modules.length);
  assert.notEqual(dup.modules[0].id, SEED_PROJECTS[0].modules[0].id);
});
