import { useState } from "react";

export default function Briefing() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  // One utterance per sentence, because some browsers cut off long speech
  function play(script) {
    window.speechSynthesis?.cancel();
    for (const sentence of script.split(/(?<=[.!?])\s+/)) {
      window.speechSynthesis?.speak(new SpeechSynthesisUtterance(sentence));
    }
  }

  async function create() {
    setBusy(true);
    setText("");
    try {
      const res = await fetch("/api/brief");
      const data = await res.json();
      setText(data.text ?? data.error);
      if (data.text) play(data.text);
    } catch {
      setText("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <details
      style={{
        position: "fixed",
        left: 16,
        bottom: 16,
        maxWidth: "min(360px, calc(100vw - 56px))",
        maxHeight: "70vh",
        overflow: "auto",
        background: "#fff",
        border: "1px solid #888",
        borderRadius: 10,
        padding: 12,
      }}
    >
      <summary>Audio briefing</summary>
      <button onClick={create} disabled={busy}>
        {busy ? "Preparing…" : "Play briefing"}
      </button>
      <button onClick={() => window.speechSynthesis?.cancel()}>Stop</button>
      {text && <p>{text}</p>}
      {text && <small>AI-generated, check the original stories.</small>}
    </details>
  );
}
