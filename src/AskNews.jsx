import { useState } from "react";

export default function AskNews() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [busy, setBusy] = useState(false);

  async function ask(event) {
    event.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setAnswer(null);
    try {
      const res = await fetch(
        `/api/ask?${new URLSearchParams({ q: question })}`,
      );
      setAnswer(await res.json());
    } catch {
      setAnswer({ error: "Could not reach the server." });
    }
    setBusy(false);
  }

  return (
    <details
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        width: "min(360px, calc(100vw - 56px))",
        maxHeight: "70vh",
        overflow: "auto",
        background: "#fff",
        border: "1px solid #888",
        borderRadius: 10,
        padding: 12,
      }}
    >
      <summary>Ask the news</summary>
      <form onSubmit={ask}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What happened with OpenAI?"
          aria-label="Question"
        />
        <button disabled={busy}>{busy ? "Thinking…" : "Ask"}</button>
      </form>
      {answer && (
        <>
          <p>{answer.text ?? answer.error}</p>
          {answer.sources?.map((s) => (
            <p key={s.url}>
              <small>
                [{s.number}]{" "}
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              </small>
            </p>
          ))}
          {answer.text && <small>AI-generated, check the sources.</small>}
        </>
      )}
    </details>
  );
}
