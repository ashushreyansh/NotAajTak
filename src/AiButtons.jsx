import { useState } from "react";

const MODES = [
  ["summary", "Summarise"],
  ["simple", "Explain simply"],
  ["hindi", "हिंदी"],
];

export default function AiButtons({ url }) {
  const [result, setResult] = useState("");
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);

  async function request(path, params) {
    setBusy(true);
    setResult("Thinking…");
    setReport(null);
    try {
      const res = await fetch(`${path}?${new URLSearchParams(params)}`);
      const data = await res.json();
      if (data.claims) {
        setReport(data);
        setResult("");
      } else setResult(data.text ?? data.error);
    } catch {
      setResult("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <div>
      {MODES.map(([mode, label]) => (
        <button
          key={mode}
          disabled={busy}
          onClick={() => request("/api/ai", { url, mode })}
        >
          {label}
        </button>
      ))}
      <button disabled={busy} onClick={() => request("/api/check", { url })}>
        Source check
      </button>
      {result && (
        <p>
          <small>AI-generated, check the original:</small>
          <br />
          {result}
        </p>
      )}
      {report && (
        <div>
          <small>
            AI-assisted check, {new Date(report.checkedAt).toLocaleString()}.
            Read the sources before relying on it.
          </small>
          {!report.claims.length && <p>No checkable claims found.</p>}
          {report.claims.map((c) => (
            <div key={c.claim}>
              <p>
                <strong>{c.label}:</strong> {c.claim}
                <br />
                <small>{c.reason}</small>
              </p>
              {c.sources.map((s) => (
                <p key={s.url}>
                  <small>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title}
                    </a>
                  </small>
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
