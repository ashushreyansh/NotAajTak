import Parser from "rss-parser";
import { group, rank } from "./group.js";

const bbc = (path) => ({
  source: "BBC",
  url: `https://feeds.bbci.co.uk/${path}/rss.xml`,
});
// Add or change feeds here. Check each publisher's terms before going live.
export const FEEDS = {
  ai: [
    {
      source: "TechCrunch",
      url: "https://techcrunch.com/category/artificial-intelligence/feed/",
    },
    {
      source: "The Verge",
      url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
    },
  ],
  general: [bbc("news")],
  business: [bbc("news/business")],
  technology: [bbc("news/technology")],
  science: [bbc("news/science_and_environment")],
  health: [bbc("news/health")],
  entertainment: [bbc("news/entertainment_and_arts")],
  sports: [bbc("sport")],
};

const parser = new Parser({
  timeout: 8000,
  customFields: { item: [["media:thumbnail", "thumb"]] },
});
const cache = new Map();
export const articleText = new Map();

async function load({ source, url }) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.items;
  const feed = await parser.parseURL(url);
  const items = feed.items
    .filter((i) => /^https?:\/\//.test(i.link ?? ""))
    .map((i) => ({
      source,
      title: i.title ?? "Untitled",
      url: i.link,
      description: (i.contentSnippet ?? "").slice(0, 200),
      image: i.thumb?.$?.url ?? null,
      date: i.isoDate ?? null,
    }));
  for (const i of feed.items) {
    const raw = i["content:encoded"] || i.content || i.contentSnippet || "";
    const text = raw
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 6000);
    articleText.set(i.link, { title: i.title, text });
  }
  cache.set(url, { at: Date.now(), items });
  return items;
}

export async function newsHandler(req, res) {
  const params = new URL(req.url, "http://x").searchParams;
  const category = params.get("category");
  const source = params.get("source")?.toLowerCase();
  const q = params.get("q")?.toLowerCase().slice(0, 80);
  const reads = params
    .getAll("read")
    .slice(0, 10)
    .map((t) => t.slice(0, 200));

  let feeds = Object.hasOwn(FEEDS, category)
    ? FEEDS[category]
    : q || source
      ? Object.values(FEEDS).flat()
      : FEEDS.general;
  if (source)
    feeds = feeds.filter((f) =>
      f.source.toLowerCase().replace(/\s/g, "").includes(source),
    );
  if (reads.length) feeds = Object.values(FEEDS).flat();

  const results = await Promise.allSettled(feeds.map(load));
  results.forEach(
    (r, i) =>
      r.status === "rejected" &&
      console.warn("Feed failed:", feeds[i].url, r.reason.message),
  );

  const match = q
    ? new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
    : null;
  const seen = new Set();
  const articles = results
    .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
    .filter((a) => !match || match.test(`${a.title} ${a.description}`))
    .filter((a) => !seen.has(a.url) && seen.add(a.url))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, reads.length ? 50 : 20);

  const picked = reads.length
    ? (await rank(articles, reads)).slice(0, 20)
    : articles;
  const failed =
    feeds.length > 0 && results.every((r) => r.status === "rejected");
  res.statusCode = failed ? 502 : 200;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ articles: await group(picked) }));
}
