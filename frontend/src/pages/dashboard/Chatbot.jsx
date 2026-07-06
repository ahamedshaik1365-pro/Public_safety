import { useState } from "react";
import { Bot, Send, Loader2 } from "lucide-react";
import { api } from "../../services/api";

const languages = [
  "English", "Hindi", "Telugu", "Tamil", "Kannada",
  "Malayalam", "Marathi", "Bengali", "Gujarati", "Punjabi",
];

export default function Chatbot() {
  const [language, setLanguage] = useState("English");
  const [message, setMessage] = useState(
    "Someone is threatening digital arrest on a video call. What should I do?"
  );
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!message.trim()) return;
    const userMsg = message;
    setChat((prev) => [...prev, { from: "user", text: userMsg }]);
    setMessage("");
    setLoading(true);
    try {
      const { data } = await api.post("/intelligence/chat", { language, message: userMsg });
      setChat((prev) => [
        ...prev,
        { from: "ai", text: data.answer, sources: data.sources },
      ]);
    } catch {
      setChat((prev) => [
        ...prev,
        { from: "ai", text: "Service temporarily unavailable. Please call helpline 1930.", sources: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <section className="glass mx-auto max-w-4xl rounded-lg p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-black">
          <Bot className="text-signal" /> Gemini AI Safety Assistant
        </h2>
        <select
          className="field max-w-xs"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          {languages.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Powered by Gemini AI · Responds in your selected language · Helpline:{" "}
        <strong>1930</strong>
      </p>

      <div className="mt-4 min-h-96 space-y-3 rounded-lg bg-white/70 p-4 dark:bg-white/10 overflow-y-auto max-h-[480px]">
        {chat.length === 0 && (
          <p className="text-center text-sm text-slate-400 mt-10">
            Ask me anything about digital fraud, scams, or cybercrime safety.
          </p>
        )}
        {chat.map((m, i) => (
          <div key={i}>
            <div
              className={`max-w-[82%] rounded-lg p-3 text-sm ${
                m.from === "user"
                  ? "ml-auto bg-saffron text-ink"
                  : "bg-ink text-white dark:bg-white/10"
              }`}
            >
              {m.text}
            </div>
            {m.sources && m.sources.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1 pl-1">
                {m.sources.map((s, si) => (
                  <span
                    key={si}
                    className="rounded bg-black/5 px-2 py-0.5 text-xs text-slate-500 dark:bg-white/10"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 size={14} className="animate-spin" />
            Gemini is thinking…
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <input
          className="field flex-1"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Describe your situation or ask a safety question…"
        />
        <button className="btn-primary" onClick={send} disabled={loading}>
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
          Send
        </button>
      </div>
    </section>
  );
}
