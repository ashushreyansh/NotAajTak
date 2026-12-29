// Retries busy Gemini calls, then tries a backup model
const realFetch = globalThis.fetch;
const BUSY = [429, 500, 503];
const WAITS = [1500, 4000];

globalThis.fetch = async (input, options) => {
  let url = String(input);
  if (!url.startsWith("https://generativelanguage.googleapis.com/"))
    return realFetch(input, options);

  for (let attempt = 0; ; attempt++) {
    const res = await realFetch(url, {
      ...options,
      signal: AbortSignal.timeout(20000),
    });
    if (!BUSY.includes(res.status) || attempt === WAITS.length) return res;
    console.warn(`Gemini busy (${res.status}), retrying…`);
    await new Promise((done) => setTimeout(done, WAITS[attempt]));
    if (attempt === WAITS.length - 1)
      url = url.replace("gemini-3.5-flash-lite:", "gemini-3.5-flash:");
  }
};
