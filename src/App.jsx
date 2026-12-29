import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, parseCommand } from './commands.js';
import Page from './Pages.jsx';
import AiButtons from './AiButtons.jsx';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const HELP = 'Try: "latest AI news", "what\'s up with OpenAI", "news from BBC", "open article number 2", "read the headlines", "stop", "go back".';
const PAGES = [['news', 'News'], ['about', 'About us'], ['contact', 'Contact'], ['write', 'Write to us']];

export default function App() {
  const [articles, setArticles] = useState([]);
  const [message, setMessage] = useState(HELP);
  const [active, setActive] = useState(-1);
  const [listening, setListening] = useState(false);
  const [typed, setTyped] = useState('');
  const [page, setPage] = useState('news');
  const latest = useRef(0);
  const reading = useRef(0);
  const list = useRef([]);
  list.current = articles;

  function say(text) {
    setMessage(text);
    window.speechSynthesis?.cancel();
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(text));
  }

  function stop() {
    reading.current++;
    window.speechSynthesis?.cancel();
    setActive(-1);
  }

  async function load(query, speak) {
    const id = ++latest.current;
    stop();
    setPage('news');
    setArticles([]);
    setMessage('Loading…');
    try {
      const res = await fetch(`/api/news?${new URLSearchParams(query)}`);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      if (id !== latest.current) return;
      setArticles(data.articles);
      const text = data.articles.length ? `Found ${data.articles.length} stories.` : 'I found no stories for that.';
      speak ? say(text) : setMessage(text);
    } catch {
      if (id === latest.current) setMessage('Could not load the news. Check the terminal for the failed feed.');
    }
  }

  function read(i, run = ++reading.current) {
    const article = list.current[i];
    if (run !== reading.current) return;
    if (!article || !window.speechSynthesis) return setActive(-1);
    setActive(i);
    document.getElementById(`card-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const speech = new SpeechSynthesisUtterance(`${i + 1}. ${article.title}`);
    speech.onend = () => read(i + 1, run);
    window.speechSynthesis.speak(speech);
  }

  function run(input) {
    const cmd = parseCommand(input);
    if (cmd.type === 'news') return load(cmd.query, true);
    stop();
    if (cmd.type === 'read' || cmd.type === 'open') setPage('news');
    if (cmd.type === 'back') return load({ category: 'ai' }, true);
    if (cmd.type === 'help') return say(HELP);
    if (cmd.type === 'stop') return setMessage('Stopped.');
    if (cmd.type === 'read') return setTimeout(() => read(0), 100);
    if (cmd.type === 'open') {
      const article = list.current[cmd.number - 1];
      if (!article) return say('There is no article with that number.');
      const tab = window.open(article.url, '_blank');
      if (tab) tab.opener = null;
      setMessage(tab ? `Opening article ${cmd.number}.` : `Your browser blocked the new tab. Allow pop-ups, or click article ${cmd.number}.`);
      return;
    }
    say(`Sorry, I didn't understand "${input}". Say help for examples.`);
  }

  function listen() {
    stop();
    const rec = new Recognition();
    rec.lang = 'en-IN';
    rec.onresult = (e) => run(e.results[0][0].transcript);
    rec.onerror = (e) => setMessage(`Voice error: ${e.error}. You can type the command instead.`);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }

  useEffect(() => { load({ category: 'ai' }, false); }, []);

  return (
    <main>
      <header>
        <h1>NotAajTak</h1>
        {PAGES.map(([id, label]) => (
          <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => { stop(); setPage(id); }}>{label}</button>
        ))}
      </header>
      {page !== 'news' ? <Page name={page} /> : <>
        <nav>
          {CATEGORIES.map((c) => <button key={c} onClick={() => load({ category: c }, false)}>{c === 'ai' ? 'AI' : c}</button>)}
        </nav>
        <form onSubmit={(e) => { e.preventDefault(); if (typed.trim()) run(typed); setTyped(''); }}>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Type a command" aria-label="Command" />
          <button>Go</button>
          {Recognition && <button type="button" onClick={listen} disabled={listening}>{listening ? 'Listening…' : '🎤 Speak'}</button>}
        </form>
        <p role="status">{message}</p>
        <div className="grid">
          {articles.map((a, i) => (
            <article key={a.url} id={`card-${i}`} className={i === active ? 'active' : ''}>
              {a.image && <img src={a.image} alt="" />}
              <small>{i + 1} · {a.source}{a.date && ` · ${new Date(a.date).toDateString()}`}</small>
              <h2><a href={a.url} target="_blank" rel="noreferrer">{a.title}</a></h2>
              <p>{a.description}</p>
              <AiButtons url={a.url} />
            </article>
          ))}
        </div>
      </>}
    </main>
  );
}