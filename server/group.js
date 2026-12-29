const MODEL = "models/gemini-embedding-001";
const THRESHOLD = 0.85; // raise if unrelated stories merge, lower if duplicates stay apart
const vectors = new Map();

async function embed(articles) {
  const missing = articles.filter((a) => !vectors.has(a.url));
  if (!missing.length) return;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/${MODEL}:batchEmbedContents`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        requests: missing.map((a) => ({
          model: MODEL,
          taskType: "SEMANTIC_SIMILARITY",
          content: { parts: [{ text: `${a.title}. ${a.description}` }] },
        })),
      }),
    },
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? res.status);
  data.embeddings.forEach((e, i) => vectors.set(missing[i].url, e.values));
}

function similarity(a, b) {
  let dot = 0,
    x = 0,
    y = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    x += a[i] * a[i];
    y += b[i] * b[i];
  }
  return dot / Math.sqrt(x * y);
}

export async function group(articles) {
  if (!process.env.GEMINI_API_KEY || articles.length < 2) return articles;
  try {
    await embed(articles);
  } catch (error) {
    console.warn("Grouping skipped:", error.message);
    return articles;
  }
  const groups = [];
  for (const article of articles) {
    const match = groups.find(
      (g) =>
        g.source !== article.source &&
        similarity(vectors.get(g.url), vectors.get(article.url)) >= THRESHOLD,
    );
    if (match)
      match.also.push({
        source: article.source,
        title: article.title,
        url: article.url,
      });
    else groups.push({ ...article, also: [] });
  }
  return groups;
}

// Orders stories by how close they are to any headline the reader has opened
export async function rank(articles, reads) {
  if (!process.env.GEMINI_API_KEY) return articles;
  const history = reads.map((title) => ({
    url: `read:${title}`,
    title,
    description: "",
  }));
  const fresh = articles.filter((a) => !reads.includes(a.title));
  try {
    await embed([...fresh, ...history]);
  } catch (error) {
    console.warn("For you skipped:", error.message);
    return fresh;
  }
  const score = (a) =>
    Math.max(
      ...history.map((h) => similarity(vectors.get(a.url), vectors.get(h.url))),
    );
  return fresh.sort((a, b) => score(b) - score(a));
}
