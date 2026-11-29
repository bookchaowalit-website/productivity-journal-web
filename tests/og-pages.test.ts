import { describe, expect, it, vi } from "vitest";
import { OG_IMAGE } from "../lib/social-card";
import sitemap from "../app/sitemap";
import { metadata as listMetadata } from "../app/journal/page";
import { generateMetadata } from "../app/journal/[slug]/page";

describe("journal page social cards", () => {
  it("the entry list shares its own URL with the card", () => {
    expect(listMetadata.openGraph).toMatchObject({ url: "/journal", title: "All entries | Journal", images: [OG_IMAGE] });
  });

  it("an entry shares its own title and URL with the card", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: "challenging-day" }) });
    expect(meta.title).toBe("Challenging Day | Journal");
    expect(meta.openGraph).toMatchObject({ type: "article", url: "/journal/challenging-day", images: [OG_IMAGE] });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("an unknown entry adds no metadata", async () => {
    expect(await generateMetadata({ params: Promise.resolve({ slug: "no-such-entry" }) })).toEqual({});
  });

  it("the sitemap lists the home page, the list and every entry on the production origin", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls.slice(0, 2)).toEqual(["https://journal.bookchaowalit.com", "https://journal.bookchaowalit.com/journal"]);
    expect(urls).toContain("https://journal.bookchaowalit.com/journal/challenging-day");
  });

  it("leaves out an entry file whose name the entry page would refuse", async () => {
    const mdx = await import("../lib/mdx");
    const spy = vi.spyOn(mdx, "getJournalEntries").mockResolvedValue([
      { slug: "fine-day", title: "Fine", date: "2026-01-01", mood: "calm", tags: [], content: "" },
      { slug: "work&life", title: "Bad name", date: "2026-01-02", mood: "calm", tags: [], content: "" },
    ]);
    const urls = (await sitemap()).map((entry) => entry.url);
    spy.mockRestore();
    expect(urls).toContain("https://journal.bookchaowalit.com/journal/fine-day");
    expect(urls.some((url) => url.includes("work&life"))).toBe(false);
  });
});
