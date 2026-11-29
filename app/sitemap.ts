import type { MetadataRoute } from "next";
import { isValidSlug } from "@/lib/journal";
import { getJournalEntries } from "@/lib/mdx";
import { SITE_URL } from "@/lib/site";

/**
 * The home page, the entry list and every entry, so new entries reach search without a hand-edited XML file.
 * Only slugs the entry page can open are listed, and no lastmod: an entry's date is when it was written,
 * not when the page last changed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getJournalEntries();
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/journal` },
    ...entries.filter((entry) => isValidSlug(entry.slug)).map((entry) => ({ url: `${SITE_URL}/journal/${entry.slug}` })),
  ];
}
