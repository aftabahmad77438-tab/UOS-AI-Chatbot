import { useEffect, useRef, useState } from "react";
import "./App.css";
import logo from "./assets/logo.jpg";
import me from "./assets/me.jpg"; // your photo

// const API_URL = "http://localhost:5000/api/chat";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/chat";

const SUGGESTIONS = ["Weather in islamabad", "5 * 12?", "Hello"];

// ===== Your contact details: edit these =====
const CONTACTS = {
  name: "Aftab Ahmad",
  role: "Full-Stack Developer & AI Agent developer",
  linkedin: "https://www.linkedin.com/in/aftab-ahmad-9a4aa1412?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
  github: "https://github.com/aftabahmad77438-tab",
  email: "aftabahmad77438@gmail.com",
  phone: "+92 3434587797",
};

const icons = {
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.05c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.6 4.75 6V21h-4v-4.9c0-1.2 0-2.7-1.65-2.7s-1.9 1.3-1.9 2.6V21h-4V9.75Z",
  github: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.1-1.47-1.1-1.47-.9-.62.07-.6.07-.6 1 .07 1.52 1.03 1.52 1.03.9 1.52 2.34 1.08 2.9.83.09-.64.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.9-1.29 2.74-1.02 2.74-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z",
  email: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.5 7v.1L12 12.4 19.5 7.1V7L12 12.2Z",
  phone: "M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z",
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={icons[name]} fill="currentColor" />
    </svg>
  );
}

function DeveloperBadge() {
  const links = [
    { key: "linkedin", label: "LinkedIn", href: CONTACTS.linkedin, text: "View profile" },
    { key: "github", label: "GitHub", href: CONTACTS.github, text: "View projects" },
    { key: "email", label: "Gmail", href: `mailto:${CONTACTS.email}`, text: CONTACTS.email },
    { key: "phone", label: "Phone", href: `tel:${CONTACTS.phone.replace(/\s/g, "")}`, text: CONTACTS.phone },
  ];

  return (
    <div className="dev" tabIndex={0} aria-label="Developer contact">
      <img className="dev-photo" src={me} alt={CONTACTS.name} />

      <div className="dev-card">
        <p className="dev-name">{CONTACTS.name}</p>
        <p className="dev-role">{CONTACTS.role}</p>
        {links.map((l) => (
          <a key={l.key} className="dev-link" href={l.href} target="_blank" rel="noopener noreferrer">
            <span className={`dev-icon ${l.key}`}><Icon name={l.key} /></span>
            <span className="dev-text">
              <b>{l.label}</b>
              <small>{l.text}</small>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([
    { id: 0, sender: "bot", text: "Hi! Ask me about the university of swat or weather or a calculation." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const nextId = useRef(1);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const addMessage = (sender, text) => {
    const id = nextId.current++;
    setMessages((prev) => [...prev, { id, sender, text }]);
  };

  const sendMessage = async (text) => {
    const message = text.trim();
    if (!message || loading) return;

    addMessage("user", message);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      addMessage("bot", String(data.reply ?? "No reply received."));
    } catch (err) {
      console.error(err);
      addMessage("error", "Couldn't get a reply. Check that the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="page">
      <DeveloperBadge />

      <div className="chat">
        <header className="header">
          <div className="avatar">
            <img src={logo} alt="Logo" />
          </div>
          <div>
            <h1>UOS AI CHATBOT</h1>
            <p>{loading ? "Typing..." : "University of Swat, Weather, and Calculator"}</p>
          </div>
        </header>

        <main className="messages" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={`bubble ${m.sender}`}>{m.text}</div>
          ))}
          {loading && (
            <div className="bubble bot typing" aria-label="Typing">
              <span /><span /><span />
            </div>
          )}
          <div ref={bottomRef} />
        </main>

        <div className="chips">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => sendMessage(s)} disabled={loading}>
              {s}
            </button>
          ))}
        </div>

        <form className="input-area" onSubmit={handleSubmit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            aria-label="Message"
          />
          <button type="submit" disabled={loading || !input.trim()}>Send</button>
        </form>
      </div>
    </div>
  );
}
