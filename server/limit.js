const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
// Change these to fit your API quotas
const PER_VISITOR_PER_MINUTE = { news: 60, ai: 10 };
const PER_DAY_FOR_EVERYONE = {
  "/api/ai": 300,
  "/api/ask": 100,
  "/api/brief": 50,
  "/api/check": 10,
};

const counts = new Map();

function hit(key, max, period) {
  const now = Date.now();
  let entry = counts.get(key);
  if (!entry || now >= entry.until)
    counts.set(key, (entry = { count: 0, until: now + period }));
  return ++entry.count <= max;
}

export function allow(visitor, path) {
  const kind = path === "/api/news" ? "news" : "ai";
  if (!hit(`${visitor} ${kind}`, PER_VISITOR_PER_MINUTE[kind], MINUTE))
    return false;
  return kind === "news" || hit(path, PER_DAY_FOR_EVERYONE[path], DAY);
}
