import {
  APlusModule,
  APlusProject,
  AssetItem,
  ContentStatus,
  ContentType,
  ImageSlotValue,
  MarketplaceLanguage,
  ModuleType,
  ValidationIssue,
  VideoSlotValue,
} from '../types/aplus';
import { getModuleDefinition, MAX_MODULES_BY_TYPE } from '../data/moduleCatalog';
import { SEED_ASSETS, SEED_PROJECTS } from '../data/seedData';

const PROJECTS_STORAGE_KEY = 'amazon_aplus_projects_v1';
const ASSETS_STORAGE_KEY = 'amazon_aplus_assets_v1';

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function emptyImageSlot(): ImageSlotValue {
  return { url: '', altText: '' };
}

export function emptyVideoSlot(): VideoSlotValue {
  return {
    videoUrl: '',
    title: '',
    durationLabel: '0:45',
    poster: emptyImageSlot(),
  };
}

export function createDefaultModule(type: ModuleType): APlusModule {
  const id = generateId('mod');

  switch (type) {
    case 'standard_company_logo':
      return {
        id,
        type,
        data: {
          primaryImage: emptyImageSlot(),
        },
      };

    case 'standard_comparison_chart':
      return {
        id,
        type,
        data: {
          headline: 'Compare Products',
          comparisonMetrics: [
            { id: generateId('row'), label: 'Feature 1', type: 'check' },
            { id: generateId('row'), label: 'Feature 2', type: 'text' },
            { id: generateId('row'), label: 'Feature 3', type: 'check' },
          ],
          comparisonProducts: [
            {
              id: generateId('col'),
              title: 'Product 1',
              asin: '',
              highlight: true,
              image: emptyImageSlot(),
              values: {},
            },
            {
              id: generateId('col'),
              title: 'Product 2',
              asin: '',
              highlight: false,
              image: emptyImageSlot(),
              values: {},
            },
            {
              id: generateId('col'),
              title: 'Product 3',
              asin: '',
              highlight: false,
              image: emptyImageSlot(),
              values: {},
            },
          ],
        },
      };

    case 'standard_four_image_text':
    case 'standard_four_image_quadrant':
    case 'premium_four_images_text':
      return {
        id,
        type,
        data: {
          headline: '',
          cards: [1, 2, 3, 4].map((n) => ({
            id: generateId(`card${n}`),
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'standard_image_dark_overlay':
    case 'standard_image_light_overlay':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          overlayPosition: 'left',
          primaryImage: emptyImageSlot(),
        },
      };

    case 'standard_image_header_text':
    case 'standard_single_left_image':
    case 'standard_single_right_image':
    case 'premium_single_left_image':
    case 'premium_single_right_image':
      return {
        id,
        type,
        data: {
          headline: '',
          subHeadline: '',
          body: '',
          primaryImage: emptyImageSlot(),
        },
      };

    case 'standard_multiple_image_a':
      return {
        id,
        type,
        data: {
          headline: '',
          multiTabs: [1, 2, 3, 4].map((n) => ({
            id: generateId(`tab${n}`),
            tabLabel: `Feature ${n}`,
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'standard_product_description_text':
    case 'standard_text':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
        },
      };

    case 'standard_single_image_highlights':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          primaryImage: emptyImageSlot(),
          sidebarHeadline: 'Key Highlights',
          bullets: ['', '', ''],
        },
      };

    case 'standard_single_image_sidebar':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          primaryImage: emptyImageSlot(),
          secondaryImage: emptyImageSlot(),
          sidebarHeadline: '',
          sidebarBody: '',
        },
      };

    case 'standard_single_image_specs_detail':
      return {
        id,
        type,
        data: {
          headline: '',
          subHeadline: '',
          body: '',
          secondaryBody: '',
          primaryImage: emptyImageSlot(),
          sidebarHeadline: 'Specifications',
          bullets: ['', '', '', ''],
        },
      };

    case 'standard_three_images_text':
      return {
        id,
        type,
        data: {
          headline: '',
          cards: [1, 2, 3].map((n) => ({
            id: generateId(`card${n}`),
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'standard_tech_specs':
      return {
        id,
        type,
        data: {
          headline: 'Technical Specifications',
          specRows: [
            { id: generateId('spec'), label: 'Dimensions', value: '' },
            { id: generateId('spec'), label: 'Weight', value: '' },
            { id: generateId('spec'), label: 'Materials', value: '' },
            { id: generateId('spec'), label: 'In the Box', value: '' },
          ],
        },
      };

    // =====================================================================
    // BRAND STORY MODULES (9)
    // =====================================================================
    case 'brand_story_background':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          primaryImage: emptyImageSlot(),
          mobileImage: emptyImageSlot(),
        },
      };

    case 'brand_story_asin_showcase':
      return {
        id,
        type,
        data: {
          headline: 'Explore Our Lineup',
          storeId: '',
          storeLinkLabel: 'Visit the Brand Store',
          cards: [1, 2, 3, 4].map((n) => ({
            id: generateId(`asinCard${n}`),
            image: emptyImageSlot(),
            headline: '',
            body: '',
            asin: '',
          })),
        },
      };

    case 'brand_story_focus_image':
      return {
        id,
        type,
        data: {
          headline: '',
          primaryImage: emptyImageSlot(),
        },
      };

    case 'brand_story_logo_description':
      return {
        id,
        type,
        data: {
          body: '',
          primaryImage: emptyImageSlot(),
        },
      };

    case 'brand_story_qa':
      return {
        id,
        type,
        data: {
          qaItems: [
            { id: generateId('qa'), question: 'How did we get our start?', answer: '' },
            { id: generateId('qa'), question: 'What makes our products unique?', answer: '' },
          ],
        },
      };

    case 'brand_story_single_asin_spotlight':
      return {
        id,
        type,
        data: {
          headline: 'Flagship Studio Release',
          body: '',
          asin: '',
          ctaLabel: 'Shop now',
          primaryImage: emptyImageSlot(),
        },
      };

    case 'brand_story_text_card':
      return {
        id,
        type,
        data: {
          headline: 'Our Design Ethos',
          body: '',
          storeLinkLabel: 'Visit the Brand Store',
        },
      };

    case 'brand_story_storefront_collection':
      return {
        id,
        type,
        data: {
          headline: 'Featured Collection',
          body: '',
          storeId: '',
          storeLinkLabel: 'Explore collection',
          cards: [1, 2].map((n) => ({
            id: generateId(`colCard${n}`),
            image: emptyImageSlot(),
            headline: '',
            body: '',
            asin: '',
          })),
        },
      };

    case 'brand_story_heritage_timeline':
      return {
        id,
        type,
        data: {
          headline: 'Our Craft Journey',
          milestones: [
            { id: generateId('ms'), year: '2019', title: 'Acoustic Lab Founded', description: '' },
            { id: generateId('ms'), year: '2022', title: 'First Beryllium Driver', description: '' },
            { id: generateId('ms'), year: '2026', title: 'Modular Repair Program', description: '' },
          ],
        },
      };

    // =====================================================================
    // PREMIUM A+ MODULES (19)
    // =====================================================================
    case 'premium_background_image_text':
      return {
        id,
        type,
        data: {
          headline: '',
          subHeadline: '',
          body: '',
          overlayPosition: 'left',
          theme: 'dark',
          primaryImage: emptyImageSlot(),
          mobileImage: emptyImageSlot(),
        },
      };

    case 'premium_full_image':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          primaryImage: emptyImageSlot(),
          mobileImage: emptyImageSlot(),
        },
      };

    case 'premium_full_video':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          video: emptyVideoSlot(),
        },
      };

    case 'premium_video_with_text':
      return {
        id,
        type,
        data: {
          headline: '',
          subHeadline: '',
          body: '',
          mediaPosition: 'left',
          video: emptyVideoSlot(),
        },
      };

    case 'premium_video_image_carousel':
      return {
        id,
        type,
        data: {
          headline: '',
          slides: [
            {
              id: generateId('vslide1'),
              navLabel: 'Product Film',
              mediaType: 'video',
              videoUrl: '',
              videoDuration: '0:42',
              image: emptyImageSlot(),
              headline: 'See Acoustic Engineering in Motion',
              body: '',
            },
            {
              id: generateId('vslide2'),
              navLabel: 'Studio Detail',
              mediaType: 'image',
              image: emptyImageSlot(),
              headline: 'CNC Aluminum Craftsmanship',
              body: '',
            },
            {
              id: generateId('vslide3'),
              navLabel: 'Daily Comfort',
              mediaType: 'image',
              image: emptyImageSlot(),
              headline: 'Engineered for Long Sessions',
              body: '',
            },
          ],
        },
      };

    case 'premium_navigation_carousel':
      return {
        id,
        type,
        data: {
          slides: [1, 2, 3].map((n) => ({
            id: generateId(`slide${n}`),
            navLabel: `Chapter ${n}`,
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'premium_regimen_carousel':
      return {
        id,
        type,
        data: {
          headline: 'How It Works — Step-by-Step Setup',
          slides: [1, 2, 3].map((n) => ({
            id: generateId(`step${n}`),
            stepNumber: `Step ${n}`,
            navLabel: `Step ${n}`,
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'premium_simple_image_carousel':
      return {
        id,
        type,
        data: {
          slides: [1, 2, 3].map((n) => ({
            id: generateId(`sim${n}`),
            navLabel: `Slide ${n}`,
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'premium_hotspot':
    case 'premium_hotspot_2':
      return {
        id,
        type,
        data: {
          headline: '',
          body: '',
          primaryImage: emptyImageSlot(),
          hotspots: [
            { id: generateId('hs'), x: 32, y: 45, headline: 'Feature Callout 1', body: '' },
            { id: generateId('hs'), x: 64, y: 55, headline: 'Feature Callout 2', body: '' },
          ],
        },
      };

    case 'premium_dual_images_text':
      return {
        id,
        type,
        data: {
          cards: [1, 2].map((n) => ({
            id: generateId(`pcard${n}`),
            image: emptyImageSlot(),
            headline: '',
            body: '',
          })),
        },
      };

    case 'premium_single_image_text':
      return {
        id,
        type,
        data: {
          headline: '',
          subHeadline: '',
          body: '',
          mediaPosition: 'left',
          primaryImage: emptyImageSlot(),
        },
      };

    case 'premium_comparison_table':
    case 'premium_comparison_table_2':
      return {
        id,
        type,
        data: {
          headline: type === 'premium_comparison_table_2' ? 'Find Your Ideal Model' : 'Compare Models',
          comparisonMetrics: [
            { id: generateId('pm'), label: 'Active Noise Cancellation', type: 'check' },
            { id: generateId('pm'), label: 'Battery Life', type: 'text' },
            { id: generateId('pm'), label: 'Wireless Charging', type: 'check' },
          ],
          comparisonProducts: [
            {
              id: generateId('pcol'),
              title: 'Model A',
              asin: '',
              price: '$299.00',
              rating: '4.8',
              variationLabel: 'Flagship Over-Ear',
              highlight: true,
              image: emptyImageSlot(),
              values: {},
            },
            {
              id: generateId('pcol'),
              title: 'Model B',
              asin: '',
              price: '$199.00',
              rating: '4.6',
              variationLabel: 'Compact Wireless',
              highlight: false,
              image: emptyImageSlot(),
              values: {},
            },
          ],
        },
      };

    case 'premium_qa':
      return {
        id,
        type,
        data: {
          headline: 'Frequently Asked Questions',
          qaItems: [
            { id: generateId('pqa'), question: '', answer: '' },
            { id: generateId('pqa'), question: '', answer: '' },
          ],
        },
      };

    case 'premium_text':
      return {
        id,
        type,
        data: {
          headline: '',
          subHeadline: '',
          body: '',
          theme: 'light',
          overlayPosition: 'center',
        },
      };
  }
}

export function createNewProject(
  contentType: ContentType,
  language: MarketplaceLanguage = 'English (United States)',
): APlusProject {
  const now = new Date().toISOString();
  const initialModules: APlusModule[] =
    contentType === 'Brand Story' ? [createDefaultModule('brand_story_background')] : [];

  return {
    id: generateId('proj'),
    contentName: '',
    contentType,
    language,
    status: 'Draft',
    modules: initialModules,
    appliedAsins: [],
    createdAt: now,
    lastModified: now,
  };
}

export function reorderModules(
  modules: APlusModule[],
  fromIndex: number,
  toIndex: number,
): APlusModule[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= modules.length ||
    toIndex >= modules.length ||
    fromIndex === toIndex
  ) {
    return modules;
  }
  const copy = [...modules];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function duplicateProject(project: APlusProject): APlusProject {
  const now = new Date().toISOString();
  const clonedModules: APlusModule[] = JSON.parse(JSON.stringify(project.modules)).map(
    (m: APlusModule) => ({
      ...m,
      id: generateId('mod'),
    }),
  );

  return {
    ...project,
    id: generateId('proj'),
    contentName: `${project.contentName} (Copy)`,
    status: 'Draft',
    appliedAsins: [],
    modules: clonedModules,
    createdAt: now,
    lastModified: now,
    submittedAt: undefined,
    moderationNote: undefined,
  };
}

// =========================================================================
// ASIN PARSER & VALIDATOR
// =========================================================================
export interface AsinParseResult {
  valid: string[];
  invalid: string[];
}

const ASIN_REGEX = /^[A-Z0-9]{10}$/;

export function parseAsinInput(raw: string): AsinParseResult {
  const tokens = raw
    .split(/[\s,;|\n\r]+/)
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  const validSet = new Set<string>();
  const invalidSet = new Set<string>();

  for (const token of tokens) {
    if (ASIN_REGEX.test(token)) {
      validSet.add(token);
    } else {
      invalidSet.add(token);
    }
  }

  return {
    valid: Array.from(validSet),
    invalid: Array.from(invalidSet),
  };
}

// =========================================================================
// AMAZON A+ POLICY & COMPLETENESS VALIDATOR
// =========================================================================
const PROHIBITED_PATTERNS: Array<{ regex: RegExp; label: string }> = [
  { regex: /\b(#1|number\s*one|best\s*seller|top[\s-]*rated)\b/i, label: 'unsubstantiated ranking claim ("#1" / "best seller")' },
  { regex: /\b(lifetime\s+warranty|money[\s-]*back\s+guarantee|100%\s+guarantee|warranty)\b/i, label: 'warranty or guarantee reference' },
  { regex: /\b(free\s+shipping|buy\s+now|limited\s+time\s+offer|discount|promo\s+code)\b/i, label: 'promotional or pricing language' },
  { regex: /(https?:\/\/|www\.[a-z0-9-]+\.[a-z]{2,})/i, label: 'external website URL' },
];

function collectImageSlots(mod: APlusModule): Array<{ label: string; slot: ImageSlotValue }> {
  const slots: Array<{ label: string; slot: ImageSlotValue }> = [];
  const d = mod.data;
  if (d.primaryImage) slots.push({ label: 'Primary image', slot: d.primaryImage });
  if (d.mobileImage) slots.push({ label: 'Mobile image', slot: d.mobileImage });
  if (d.secondaryImage) slots.push({ label: 'Sidebar image', slot: d.secondaryImage });
  if (d.video?.poster) slots.push({ label: 'Video preview poster', slot: d.video.poster });
  d.cards?.forEach((c, idx) => slots.push({ label: `Card ${idx + 1} image`, slot: c.image }));
  d.multiTabs?.forEach((t, idx) => slots.push({ label: `Tab ${idx + 1} image`, slot: t.image }));
  d.slides?.forEach((s, idx) => slots.push({ label: `Slide ${idx + 1} image`, slot: s.image }));
  d.comparisonProducts?.forEach((p, idx) =>
    slots.push({ label: `Product ${idx + 1} image`, slot: p.image }),
  );
  return slots;
}

function collectTextBlocks(mod: APlusModule): string[] {
  const texts: string[] = [];
  const d = mod.data;
  if (d.headline) texts.push(d.headline);
  if (d.subHeadline) texts.push(d.subHeadline);
  if (d.body) texts.push(d.body);
  if (d.secondaryBody) texts.push(d.secondaryBody);
  if (d.sidebarHeadline) texts.push(d.sidebarHeadline);
  if (d.sidebarBody) texts.push(d.sidebarBody);
  if (d.video?.title) texts.push(d.video.title);
  d.bullets?.forEach((b) => texts.push(b));
  d.cards?.forEach((c) => {
    texts.push(c.headline, c.body);
  });
  d.multiTabs?.forEach((t) => {
    texts.push(t.tabLabel, t.headline, t.body);
  });
  d.hotspots?.forEach((h) => {
    texts.push(h.headline, h.body);
  });
  d.slides?.forEach((s) => {
    texts.push(s.navLabel, s.headline, s.body);
  });
  d.qaItems?.forEach((q) => {
    texts.push(q.question, q.answer);
  });
  d.milestones?.forEach((m) => {
    texts.push(m.year, m.title, m.description);
  });
  d.specRows?.forEach((r) => {
    texts.push(r.label, r.value);
  });
  return texts.filter(Boolean);
}

export function validateProjectForSubmission(project: APlusProject): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!project.contentName.trim()) {
    issues.push({
      id: 'err-content-name',
      severity: 'error',
      field: 'Content name',
      message: 'Enter a Content name before submitting for approval.',
    });
  }

  const maxAllowed = MAX_MODULES_BY_TYPE[project.contentType];
  if (project.modules.length === 0) {
    issues.push({
      id: 'err-no-modules',
      severity: 'error',
      message: 'Add at least 1 A+ content module before submitting.',
    });
  } else if (project.modules.length > maxAllowed) {
    issues.push({
      id: 'err-max-modules',
      severity: 'error',
      message: `${project.contentType} content supports up to ${maxAllowed} modules (currently ${project.modules.length}).`,
    });
  }

  project.modules.forEach((mod, index) => {
    const def = getModuleDefinition(mod.type);
    const modLabel = `Module ${index + 1}: ${def.name}`;

    // Check image keywords (Alt Text) rules
    const imageSlots = collectImageSlots(mod);
    imageSlots.forEach(({ label, slot }, sIdx) => {
      if (slot.url && !slot.altText.trim()) {
        issues.push({
          id: `err-alt-${mod.id}-${sIdx}`,
          severity: 'error',
          moduleId: mod.id,
          moduleTitle: modLabel,
          field: `${label} keywords`,
          message: `${label} is missing Image Keywords (Alt Text). Amazon requires descriptive keywords for accessibility.`,
        });
      } else if (slot.altText.length > 100) {
        issues.push({
          id: `err-alt-len-${mod.id}-${sIdx}`,
          severity: 'error',
          moduleId: mod.id,
          moduleTitle: modLabel,
          field: `${label} keywords`,
          message: `${label} Image Keywords exceed Amazon's 100-character limit (${slot.altText.length}/100).`,
        });
      }
    });

    // Check prohibited claims in copy
    const combinedText = collectTextBlocks(mod).join(' ');
    for (const pattern of PROHIBITED_PATTERNS) {
      if (pattern.regex.test(combinedText)) {
        issues.push({
          id: `warn-policy-${mod.id}-${pattern.label}`,
          severity: 'warning',
          moduleId: mod.id,
          moduleTitle: modLabel,
          message: `Possible A+ policy rejection trigger: detected ${pattern.label}. Remove before submission to avoid moderation rejection.`,
        });
      }
    }
  });

  if (project.appliedAsins.length === 0) {
    issues.push({
      id: 'warn-no-asins',
      severity: 'warning',
      field: 'Applied ASINs',
      message: 'No ASINs are currently applied. You can submit now and apply ASINs later, or return to Step 2 to link products.',
    });
  }

  return issues;
}

// =========================================================================
// FILTER & SORT ENGINE FOR A+ CONTENT MANAGER TABLE
// =========================================================================
export interface DashboardFilterOptions {
  query: string;
  contentType: ContentType | 'All';
  language: MarketplaceLanguage | 'All';
  status: ContentStatus | 'All';
  sortBy: 'modified_desc' | 'modified_asc' | 'name_asc';
}

export function filterAndSortProjects(
  projects: APlusProject[],
  filters: DashboardFilterOptions,
): APlusProject[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = projects.filter((p) => {
    if (filters.contentType !== 'All' && p.contentType !== filters.contentType) {
      return false;
    }
    if (filters.language !== 'All' && p.language !== filters.language) {
      return false;
    }
    if (filters.status !== 'All' && p.status !== filters.status) {
      return false;
    }
    if (q) {
      const nameMatch = p.contentName.toLowerCase().includes(q);
      const asinMatch = p.appliedAsins.some((a) => a.toLowerCase().includes(q));
      if (!nameMatch && !asinMatch) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (filters.sortBy === 'name_asc') {
      return a.contentName.localeCompare(b.contentName);
    }
    const ta = new Date(a.lastModified).getTime();
    const tb = new Date(b.lastModified).getTime();
    return filters.sortBy === 'modified_asc' ? ta - tb : tb - ta;
  });
}

// =========================================================================
// PERSISTENCE (localStorage with safe fallback)
// =========================================================================
export function loadProjectsFromStorage(): APlusProject[] {
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return SEED_PROJECTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return SEED_PROJECTS;
  } catch {
    return SEED_PROJECTS;
  }
}

export function saveProjectsToStorage(projects: APlusProject[]): void {
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadAssetsFromStorage(): AssetItem[] {
  try {
    const raw = window.localStorage.getItem(ASSETS_STORAGE_KEY);
    if (!raw) return SEED_ASSETS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return SEED_ASSETS;
  } catch {
    return SEED_ASSETS;
  }
}

export function saveAssetsToStorage(assets: AssetItem[]): void {
  try {
    window.localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(assets));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatSellerDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  } catch {
    return isoString;
  }
}
