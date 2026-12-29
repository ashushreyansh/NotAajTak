export const CATEGORIES = [
  "ai",
  "general",
  "business",
  "technology",
  "science",
  "health",
  "entertainment",
  "sports",
];
const SOURCES = ["bbc", "techcrunch", "verge"];
const NUMBERS = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];
// Words speech recognition often returns in place of a number
const SOUNDALIKE = { to: 2, too: 2, for: 4, ate: 8 };

export function parseCommand(input) {
  const text = input
    .toLowerCase()
    .replace(/a\.i\./g, "ai")
    .replace(/tech crunch/g, "techcrunch")
    .trim()
    .replace(/[?!.,]+$/, "");

  const open = text.match(/^open (?:the )?(?:article )?(?:number )?(\w+)/);
  if (open) {
    const w = open[1];
    const n = parseInt(w, 10) || NUMBERS.indexOf(w) + 1 || SOUNDALIKE[w];
    return n ? { type: "open", number: n } : { type: "unknown" };
  }
  if (/^stop\b/.test(text)) return { type: "stop" };
  if (/^((go )?back|home)$/.test(text)) return { type: "back" };
  if (/^help\b|instructions/.test(text)) return { type: "help" };
  if (/^read\b/.test(text)) return { type: "read" };

  const source = SOURCES.find((s) =>
    new RegExp(`\\b(from|by) (the )?${s}\\b`).test(text),
  );
  if (source) return { type: "news", query: { source } };

  const topic = text.match(
    /(?:what's up with|news (?:about|on)|search(?: for)?) (.+)/,
  );
  if (topic) return { type: "news", query: { q: topic[1] } };

  const category = CATEGORIES.find((c) =>
    new RegExp(`\\b${c === "sports" ? "sports?" : c}\\b`).test(text),
  );
  if (category) return { type: "news", query: { category } };

  if (/news|headlines/.test(text))
    return { type: "news", query: { category: "general" } };
  return { type: "unknown" };
}
