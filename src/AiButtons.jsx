import { useState } from 'react';

const MODES = [['summary', 'Summarise'], ['simple', 'Explain simply'], ['hindi', 'हिंदी']];

export default function AiButtons({ url }) {
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);

  async function ask(mode) {
    setBusy(true);
    setResult('Thinking…');
    try {
      const res = await fetch(`/api/ai?${new URLSearchParams({ url, mode })}`);
      const data = await res.json();
      setResult(data.text ?? data.error);
    } catch {
      setResult('Could not reach the server.');
    }
    setBusy(false);
  }

  return (
    <div>
      {MODES.map(([mode, label]) => (
        <button key={mode} disabled={busy} onClick={() => ask(mode)}>{label}</button>
      ))}
      {result && <p><small>AI-generated, check the original:</small><br />{result}</p>}
    </div>
  );
}