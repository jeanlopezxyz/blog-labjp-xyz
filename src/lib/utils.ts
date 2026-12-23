import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { SITE } from "./constants";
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

/** Evita que un titular parta una fecha ISO ("2026-07-28") en dos líneas. */
export function keepDatesTogether(text: string): string {
  return text.replace(/(?<=\d)-(?=\d)/g, "\u2060-\u2060");
}

export function calculateReadingTime(content: string): number {
  const WORDS_PER_MINUTE = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.ceil(wordCount / WORDS_PER_MINUTE);
}

/** Fecha compacta para listados: "4 sept 2026". */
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
