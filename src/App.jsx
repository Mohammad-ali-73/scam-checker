import { useState } from "react";
import { checkMessage } from "./detect";
import "./App.css";

const SAMPLES = {
  "🏦 Bank": "Your account will be blocked today. Share your OTP immediately",
  "💡 Electricity": "Your electricity power will be disconnected tonight. Call this number.",
  "📦 Parcel": "Your parcel is held. Pay a small fee to release it.",
  "✅ Safe": "Never share your OTP with anyone.",
};

const VERDICT = {
  High: { icon: "🚨", advice: "Don’t click, reply or pay. Contact the company through its official app or website." },
  Medium: { icon: "⚠️", advice: "Be careful. Verify the sender before doing anything." },
  Low: { icon: "🔍", advice: "No common warning signs found, but that doesn’t prove it’s safe." },
};

export default function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  function update(value) {
    setText(value);
    setResult(null);
  }

  function check() {
    const next = checkMessage(text);
    setResult(next);
    setHistory((old) => [{ id: Date.now(), text, level: next.level }, ...old].slice(0, 5));
  }

  return (
    <main>
      <header>
        <span className="logo">🛡️</span>
        <h1>Scam Shield</h1>
        <p>Paste a message and check it before you trust it.</p>
      </header>

      <div className="chips">
        {Object.entries(SAMPLES).map(([name, sample]) => (
          <button key={name} className="chip" onClick={() => update(sample)}>{name}</button>
        ))}
      </div>

      <textarea
        aria-label="Message to check"
        placeholder="Paste your message here…"
        rows={5}
        value={text}
        onChange={(e) => update(e.target.value)}
      />
      <div className="actions">
        <button className="primary" disabled={!text.trim()} onClick={check}>Check message</button>
        <button className="ghost" disabled={!text} onClick={() => update("")}>Clear</button>
      </div>

      {result && (
        <section className={`result ${result.level.toLowerCase()}`} aria-live="polite">
          <h2>{VERDICT[result.level].icon} {result.level} risk</h2>
          <div className="meter"><div style={{ width: `${result.score}%` }} /></div>
          <strong>{result.score}/100</strong>
          <p>{VERDICT[result.level].advice}</p>
          {result.reasons.length > 0 && (
            <>
              <ul>{result.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              <blockquote>
                {result.parts.map((p, i) => (p.flag ? <mark key={i}>{p.text}</mark> : p.text))}
              </blockquote>
            </>
          )}
        </section>
      )}

      {history.length > 0 && (
        <section className="history">
          <h3>Recent checks</h3>
          {history.map((h) => (
            <button key={h.id} className="item" onClick={() => update(h.text)}>
              <span className={`dot ${h.level.toLowerCase()}`}>{h.level}</span>
              {h.text}
            </button>
          ))}
          <button className="ghost" onClick={() => setHistory([])}>Clear history</button>
        </section>
      )}

      <footer>Lost money to a scam? In India, call <a href="tel:1930">1930</a> right away.</footer>
    </main>
  );
}
