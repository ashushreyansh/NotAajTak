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
    <details className="dock dock-left">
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
