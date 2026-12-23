import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { CATEGORIES, SITE } from "./constants";
import { locales, defaultLang, type Lang } from "@/i18n/ui";
import { getLocalizedPath, normalizeSlug } from "@/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date, lang: Lang = defaultLang): string {
  return new Intl.DateTimeFormat(locales[lang], {
    year: "numeric",
    month: "long",
    day: "numeric",
    // pubDate es medianoche UTC: sin esto, compilar en Lima resta un día.
    timeZone: "UTC",
  }).format(date);
}

export function calculateReadingTime(content: string): number {
  const WORDS_PER_MINUTE = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.ceil(wordCount / WORDS_PER_MINUTE);
}

const DEFAULT_CATEGORY = {
  color: "#22c55e",
  icon: "mdi:file-document-outline",
} as const;

export function getCategoryInfo(categoryId?: string) {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  return {
    color: category?.color ?? DEFAULT_CATEGORY.color,
    icon: category?.icon ?? DEFAULT_CATEGORY.icon,
  };
}

export function getCategoryGradient(color: string, intensity = 25) {
  return `linear-gradient(145deg, ${color}${intensity}, ${color}${Math.floor(intensity / 2.5)})`;
}

/** Fecha compacta para listados. Absoluta: en un sitio estático, "hace 3 días" se congela. */
export function formatShortDate(date: Date, lang: Lang = defaultLang): string {
  return new Intl.DateTimeFormat(locales[lang], {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// Social sharing URL utilities
export function getTwitterShareUrl(title: string, url: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
}

export function getLinkedInShareUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

// Blog URL utilities

/**
 * Get the relative URL for a blog post
 */
export function getBlogPostUrl(slug: string, lang: Lang = defaultLang): string {
  return getLocalizedPath(`/blog/${normalizeSlug(slug)}`, lang);
}

/**
 * Get the full URL (with domain) for a blog post
 */
export function getFullBlogPostUrl(slug: string, lang: Lang = defaultLang): string {
  return `${SITE.url}${getBlogPostUrl(slug, lang)}`;
}
