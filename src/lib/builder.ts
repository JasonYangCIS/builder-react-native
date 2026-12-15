import 'react-native-url-polyfill/auto';
import 'regenerator-runtime/runtime';

import {
  fetchEntries,
  fetchOneEntry,
  getBuilderSearchParams,
  type BuilderContent,
} from '@builder.io/sdk-react-native';
import { Platform } from 'react-native';

import type { OverlayPosition } from '@/components/ImageOverlay';

// Builder public API key: safe to commit (it only allows reading published content and is
// shipped in every client bundle anyway). Override with EXPO_PUBLIC_BUILDER_API_KEY if needed.
export const BUILDER_API_KEY =
  process.env.EXPO_PUBLIC_BUILDER_API_KEY || '12340ae46aea49f4a97ac5c66d466897';
export const BUILDER_MODEL = process.env.EXPO_PUBLIC_BUILDER_MODEL ?? 'page';

// Builder's tracking pixel block carries DOM-style string props (`aria-hidden: "true"`),
// which React Native's native View rejects ("expected boolean, but had type string").
function normalizePixelBlocks(entry: BuilderContent | null): BuilderContent | null {
  const blocks = entry?.data?.blocks;
  if (!entry || !blocks) return entry;
  return {
    ...entry,
    data: {
      ...entry.data,
      blocks: blocks.map((block: any) =>
        block.id?.startsWith('builder-pixel-') && block.properties
          ? { ...block, properties: { ...block.properties, 'aria-hidden': true } }
          : block
      ),
    },
  };
}

export async function fetchPage(urlPath: string) {
  const entry = await fetchOneEntry({
    model: BUILDER_MODEL,
    apiKey: BUILDER_API_KEY,
    userAttributes: { urlPath },
  });
  return normalizePixelBlocks(entry);
}

export interface NavPage {
  title: string;
  url: string;
}

// Published `page` entries, used to build the header menu so pages created in Builder
// show up without a code change.
export async function fetchNavPages(): Promise<NavPage[]> {
  const entries = await fetchEntries({
    model: BUILDER_MODEL,
    apiKey: BUILDER_API_KEY,
    limit: 50,
    fields: 'name,data.url,data.title',
    options: { noTargeting: true },
  });
  return (entries ?? [])
    .map((e: any) => ({ title: e.data?.title || e.name, url: e.data?.url as string }))
    .filter((p) => typeof p.url === 'string' && p.url.startsWith('/'))
    .sort((a, b) => a.url.length - b.url.length);
}

// ---------------------------------------------------------------------------
// `blog-article` data model (https://www.builder.io/c/docs/previewing-data-models)
// ---------------------------------------------------------------------------

export const ARTICLE_MODEL = 'blog-article';

export interface BlogHero {
  image?: string;
  alt?: string;
  textPosition?: OverlayPosition;
  // 'auto' = 4:3 on phones, 16:9 on wider screens.
  aspectRatio?: 'auto' | '4:3' | '16:9' | '9:16';
}

export interface BlogArticle {
  id: string;
  title: string;
  handle: string;
  author?: string;
  publishedDate?: number;
  summary?: string;
  hero?: BlogHero;
  body?: string;
}

export function toArticle(entry: any): BlogArticle | null {
  if (!entry?.data) return null;
  return { ...entry.data, id: entry.id };
}

// While the Visual Editor previews a data entry, it loads our preview URL with
// `builder.preview` / `builder.overrides.*` query params. Forwarding them makes the Content
// API return the entry being edited (even unpublished) instead of the published one.
function previewOptions() {
  return Platform.OS === 'web'
    ? getBuilderSearchParams(new URLSearchParams(window.location.search))
    : undefined;
}

export async function fetchArticle(handle: string): Promise<BlogArticle | null> {
  const entry = await fetchOneEntry({
    model: ARTICLE_MODEL,
    apiKey: BUILDER_API_KEY,
    query: { 'data.handle': handle },
    options: previewOptions(),
  });
  return toArticle(entry);
}

export async function fetchArticleById(id: string): Promise<BlogArticle | null> {
  const entry = await fetchOneEntry({
    model: ARTICLE_MODEL,
    apiKey: BUILDER_API_KEY,
    query: { id },
    options: previewOptions(),
  });
  return toArticle(entry);
}

export async function fetchArticles(limit = 20): Promise<BlogArticle[]> {
  const entries = await fetchEntries({
    model: ARTICLE_MODEL,
    apiKey: BUILDER_API_KEY,
    limit,
    sort: { 'data.publishedDate': -1 },
    options: { noTargeting: true },
  });
  return (entries ?? []).map(toArticle).filter((a): a is BlogArticle => !!a);
}
