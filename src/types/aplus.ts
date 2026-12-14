export type ContentType = 'Basic' | 'Brand Story' | 'Premium A+';

export type ContentStatus =
  | 'Draft'
  | 'In Review'
  | 'Approved'
  | 'Not Approved'
  | 'Suspended';

export type MarketplaceLanguage =
  | 'English (United States)'
  | 'Spanish (United States)'
  | 'English (United Kingdom)'
  | 'German (Germany)'
  | 'French (France)'
  | 'Japanese (Japan)';

export type StandardModuleType =
  | 'standard_company_logo'
  | 'standard_comparison_chart'
  | 'standard_four_image_text'
  | 'standard_four_image_quadrant'
  | 'standard_image_dark_overlay'
  | 'standard_image_light_overlay'
  | 'standard_image_header_text'
  | 'standard_multiple_image_a'
  | 'standard_product_description_text'
  | 'standard_single_image_highlights'
  | 'standard_single_image_sidebar'
  | 'standard_single_image_specs_detail'
  | 'standard_single_left_image'
  | 'standard_single_right_image'
  | 'standard_text'
  | 'standard_three_images_text'
  | 'standard_tech_specs';

export type BrandStoryModuleType =
  | 'brand_story_background'
  | 'brand_story_asin_showcase'
  | 'brand_story_focus_image'
  | 'brand_story_logo_description'
  | 'brand_story_qa'
  | 'brand_story_single_asin_spotlight'
  | 'brand_story_text_card'
  | 'brand_story_storefront_collection'
  | 'brand_story_heritage_timeline';

export type PremiumModuleType =
  | 'premium_background_image_text'
  | 'premium_full_image'
  | 'premium_full_video'
  | 'premium_video_with_text'
  | 'premium_video_image_carousel'
  | 'premium_navigation_carousel'
  | 'premium_regimen_carousel'
  | 'premium_simple_image_carousel'
  | 'premium_hotspot'
  | 'premium_hotspot_2'
  | 'premium_dual_images_text'
  | 'premium_four_images_text'
  | 'premium_single_image_text'
  | 'premium_single_left_image'
  | 'premium_single_right_image'
  | 'premium_comparison_table'
  | 'premium_comparison_table_2'
  | 'premium_qa'
  | 'premium_text';

export type ModuleType =
  | StandardModuleType
  | BrandStoryModuleType
  | PremiumModuleType;

export interface ImageSlotValue {
  assetId?: string;
  url: string;
  altText: string; // Amazon "Image Keywords" (max 100 chars)
  width?: number;
  height?: number;
  fileName?: string;
}

export interface VideoSlotValue {
  videoUrl: string;
  fileName?: string;
  title: string;
  durationLabel?: string;
  poster: ImageSlotValue;
}

export interface AssetItem {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
  sizeLabel: string;
  tags: string[];
  defaultAltText: string;
  uploadedAt: string;
  userUploaded?: boolean;
}

export interface ComparisonProductCol {
  id: string;
  image: ImageSlotValue;
  title: string;
  asin: string;
  highlight: boolean;
  price?: string;
  rating?: string;
  variationLabel?: string;
  values: Record<string, string>; // metricRowId -> 'check' | 'none' | text
}

export interface ComparisonMetricRow {
  id: string;
  label: string;
  type: 'check' | 'text';
}

export interface SpecRow {
  id: string;
  label: string;
  value: string;
}

export interface MultiImageTab {
  id: string;
  tabLabel: string;
  image: ImageSlotValue;
  headline: string;
  body: string;
}

export interface HotspotPoint {
  id: string;
  x: number; // 0-100%
  y: number; // 0-100%
  headline: string;
  body: string;
}

export interface CarouselSlide {
  id: string;
  navLabel: string;
  stepNumber?: string;
  mediaType?: 'image' | 'video';
  image: ImageSlotValue;
  mobileImage?: ImageSlotValue;
  videoUrl?: string;
  videoDuration?: string;
  headline: string;
  body: string;
}

export interface QAItem {
  id: string;
  question: string;
  answer: string;
}

export interface TimelineMilestone {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface CardSlot {
  id: string;
  image: ImageSlotValue;
  headline: string;
  body: string;
  asin?: string;
}

export interface APlusModule {
  id: string;
  type: ModuleType;
  collapsed?: boolean;
  data: {
    headline?: string;
    subHeadline?: string;
    body?: string;
    secondaryBody?: string;
    overlayPosition?: 'left' | 'center' | 'right';
    theme?: 'light' | 'dark';
    mediaPosition?: 'left' | 'right';
    primaryImage?: ImageSlotValue;
    mobileImage?: ImageSlotValue;
    secondaryImage?: ImageSlotValue;
    video?: VideoSlotValue;
    sidebarHeadline?: string;
    sidebarSubHeadline?: string;
    sidebarBody?: string;
    bullets?: string[];
    cards?: CardSlot[];
    comparisonProducts?: ComparisonProductCol[];
    comparisonMetrics?: ComparisonMetricRow[];
    specRows?: SpecRow[];
    multiTabs?: MultiImageTab[];
    hotspots?: HotspotPoint[];
    slides?: CarouselSlide[];
    qaItems?: QAItem[];
    milestones?: TimelineMilestone[];
    asin?: string;
    ctaLabel?: string;
    storeId?: string;
    storeLinkLabel?: string;
  };
}

export interface CatalogAsin {
  asin: string;
  sku: string;
  title: string;
  parentAsin: string;
  variation: string;
  price: string;
  imageUrl: string;
  brand: string;
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  moduleId?: string;
  moduleTitle?: string;
  field?: string;
  message: string;
}

export interface ModerationNote {
  reviewedAt: string;
  decision: 'Approved' | 'Not Approved';
  reason: string;
  policyCode?: string;
}

export interface APlusProject {
  id: string;
  contentName: string;
  contentType: ContentType;
  language: MarketplaceLanguage;
  status: ContentStatus;
  modules: APlusModule[];
  appliedAsins: string[];
  createdAt: string;
  lastModified: string;
  submittedAt?: string;
  moderationNote?: ModerationNote;
}

export type ModuleCategory =
  | 'Hero & Banners'
  | 'Video'
  | 'Carousels'
  | 'Image Grids'
  | 'Comparison & Interactive'
  | 'Text & Specs'
  | 'Brand Story';

export interface ModuleDefinition {
  type: ModuleType;
  name: string;
  contentType: ContentType;
  category: ModuleCategory;
  description: string;
  dimensionsLabel: string;
  requiredByDefault?: boolean;
  singleton?: boolean;
}
