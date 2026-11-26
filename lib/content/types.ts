/**
 * Content model. Every collection maps 1:1 to a Firestore collection and to a
 * JSON file in data/seed/ (used for seeding and for local development).
 *
 * Stored HTML is written against the canonical origin
 * (https://www.unitedconsulting.asia); the renderer rewrites it to SITE_URL on
 * output so staging/local links stay on their own host.
 *
 * Template tokens:  {{uc:name}}  are substituted at render time.
 *   {{uc:w:<widgetId>}}  -> dynamic Elementor widget (see Widget below)
 */

export type Status = 'publish' | 'draft' | 'private' | 'trash';

export interface SeoMeta {
  /** attr name: "name" or "property" */
  attr: 'name' | 'property';
  key: string;
  /** decoded value */
  content: string;
}

export interface Seo {
  title: string;
  description?: string;
  robots?: string;
  canonical?: string;
  /** og:*, article:*, twitter:* tags in output order (decoded values). */
  meta: SeoMeta[];
  /** Rank Math JSON-LD graph. */
  schema?: unknown;
  /** Editable source fields (Rank Math post meta). */
  focusKeyword?: string;
}

/** The captured document frame around a page's main Elementor document. */
export interface Shell {
  /** <!doctype html> ... <body class="{{uc:body-class}}"> (contains tokens) */
  top: string;
  /** body class attribute value (may contain tokens) */
  bodyClass: string;
  /** everything after the main document up to </html> (contains tokens) */
  bottom: string;
}

/**
 * A dynamic widget. `outer` widgets replace the whole widget element (so they
 * can disappear when empty, like Elementor does); others replace the inner HTML.
 */
export type Widget =
  | {
      type: 'loop-grid';
      query: 'recent' | 'related' | 'current_query';
      postType: 'post' | 'jobs';
      perPage: number;
      template: 'loop-399' | 'loop-477';
      /** markup before the first item / after the last item (inner of the widget) */
      before: string;
      after: string;
      separator: string;
      emptyHtml?: string;
      paginationParam?: string;
    }
  | { type: 'archives'; html: string }
  | { type: 'tag-cloud'; html: string }
  | { type: 'post-navigation'; html: string }
  /** Rendered only when the token `when` resolves to a non-empty string (Elementor hides empty widgets). */
  | { type: 'if'; when: string; outer: true; html: string };

export interface ElementorDoc {
  /** Main document HTML with {{uc:...}} tokens. */
  html: string;
  /** Widget descriptors referenced by {{uc:w:id}} tokens. */
  widgets: Record<string, Widget>;
}

export interface Page extends ElementorDoc {
  id: number;
  slug: string;
  /** URL path, e.g. "/our-services/ai-services/" */
  path: string;
  title: string;
  status: Status;
  parentId: number;
  menuOrder: number;
  authorId: number;
  publishedAt: string; // ISO with offset
  modifiedAt: string;
  excerpt: string;
  featuredMediaId: number;
  shell: Shell;
  seo: Seo;
  template: string;
  /** menu-item id -> exact class attribute captured from WordPress (current-menu-* state) */
  menuState?: Record<string, string>;
}

export interface TocSettings {
  enabled: boolean;
  headingLevels: number[];
  exclude?: string;
}

export interface Post {
  id: number;
  /** 'page' only appears transiently (search results) */
  type: 'post' | 'jobs' | 'page';
  /** Explicit permalink path (pages in search results); posts derive it from category + slug. */
  path?: string;
  slug: string;
  /** Title as stored by WordPress (HTML, may contain entities). */
  title: string;
  /** Post content without the auto-inserted table of contents. */
  contentHtml: string;
  /** Manual excerpt (raw post_excerpt as stored by WordPress), may be empty. */
  excerpt: string;
  status: Status;
  publishedAt: string;
  modifiedAt: string;
  authorId: number;
  categoryIds: number[];
  tagIds: number[];
  featuredMediaId: number;
  seo: Seo;
  toc: TocSettings;
  views: number;
  /** Old slugs (for 301s). */
  oldSlugs: string[];
  /**
   * Display overrides captured from the live site. When empty the renderer
   * computes them (see render/format.ts).
   */
  dateLabel?: string;
  cardExcerpt?: string;
  /** Jetpack/Elementor misc */
  format: string;
  commentStatus: 'open' | 'closed';
}

export interface Term {
  id: number;
  taxonomy: 'category' | 'post_tag';
  slug: string;
  name: string;
  description: string;
  parentId: number;
  count: number;
}

export interface Author {
  id: number;
  slug: string;
  name: string;
  description: string;
  avatar: string;
}

export interface MediaSize {
  file: string;
  width: number;
  height: number;
  mime: string;
  url: string;
}

export interface Media {
  id: number;
  url: string;
  /** Path below /wp-content/uploads/ */
  file: string;
  mime: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
  date: string;
  sizes: Record<string, MediaSize>;
  /** a .webp twin exists for every file of this attachment */
  webp?: boolean;
}

/** Layout parts shared across pages (header, footer, popups...). */
export interface Part {
  key: string;
  html: string;
}

/** Templates for dynamic routes (single post, archive, search...). */
export interface Template extends ElementorDoc {
  key: TemplateKey;
  shell: Shell;
}

export type TemplateKey = 'single-post' | 'single-jobs' | 'archive' | 'search' | '404' | 'loop-399' | 'loop-477';

export interface FormField {
  id: string;
  type: string;
  label: string;
  required: boolean;
  options?: string[];
  fileTypes?: string;
  fileSizeMb?: number;
}

export interface FormDefinition {
  /** `${postId}:${elementId}` – matches the hidden post_id/form_id inputs */
  key: string;
  postId: number;
  elementId: string;
  name: string;
  fields: FormField[];
  emailTo: string[];
  emailSubject: string;
  emailFrom: string;
  emailFromName: string;
  emailReplyToField?: string;
  webhooks: string[];
  successMessage: string;
  errorMessage: string;
  serverMessage: string;
  invalidMessage: string;
  requiredMessage: string;
  redirectTo?: string;
  recaptcha: boolean;
  metadata: string[];
}

export interface Submission {
  id: string;
  wpId?: number;
  formKey: string;
  formName: string;
  postId: number;
  elementId: string;
  referer: string;
  refererTitle: string;
  values: Record<string, string>;
  labels: Record<string, string>;
  files: { field: string; name: string; path: string; url: string }[];
  userIp: string;
  userAgent: string;
  status: 'new' | 'read' | 'trash';
  actions: { name: string; status: 'success' | 'failed' | 'skipped'; log?: string; at: string }[];
  createdAt: string;
}

export interface Redirect {
  from: string;
  to: string;
  status: 301 | 302 | 308;
}

export interface Comment {
  id: number;
  postId: number;
  author: string;
  authorEmail: string;
  authorUrl: string;
  authorIp: string;
  date: string;
  content: string;
  approved: string;
  type: string;
  parentId: number;
  userId: number;
  agent: string;
}

export interface SiteSettings {
  name: string;
  tagline: string;
  origin: string;
  language: string;
  timezoneOffsetHours: number;
  dateFormat: string;
  postsPerPage: number;
  frontPageId: number;
  adminEmail: string;
  googleSiteVerification?: string;
  tracking: {
    gtmId?: string;
    metaPixelId?: string;
    posthog?: { key: string; uiHost: string; persistence: string };
    jetpackBlogId?: string;
    /** LinkedIn Insight Tag partner ID (Campaign Manager) – loads after "advertisement" consent. */
    linkedinPartnerId?: string;
    /** Microsoft Clarity project ID – loads after "analytics" consent. */
    clarityProjectId?: string;
    /** Dealfront/Leadfeeder tracker ID (company identification) – loads after "analytics" consent. */
    leadfeederTrackerId?: string;
  };
  /** Raw head code (GTM + Meta Pixel), from Elementor custom code. */
  headCode: string;
  /** var _ckyConfig = {...}  (CookieYes banner configuration) */
  ckyConfig: unknown;
  /** exact JSON as printed by WordPress (JSON_HEX_TAG etc.) – preferred over ckyConfig when present */
  ckyConfigJson?: string;
  ckyTemplate: string;
  /** elementorFrontendConfig without the per-page "post" entry */
  elementorFrontendConfig: Record<string, unknown>;
  elementorProFrontendConfig: Record<string, unknown>;
  recaptchaSiteKey?: string;
  /** Rank Math organisation schema pieces reused for new content. */
  schemaDefaults: { organization: unknown; website: unknown };
  /** Raw text files */
  robotsTxt: string;
  llmsTxtHeader: string;
}
