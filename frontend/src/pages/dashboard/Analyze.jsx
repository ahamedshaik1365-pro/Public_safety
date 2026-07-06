import { useState } from "react";
import { FileDown, Loader2, ShieldCheck } from "lucide-react";
import { api } from "../../services/api";

function Result({ data }) {
  if (!data) return null;
  return (
    <div className="glass rounded-lg p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-black">{data.label || data.classification}</h3>
        <span className="rounded-md bg-danger/10 px-3 py-1 text-sm font-bold text-danger">{data.risk_score || data.overall_risk}% risk</span>
      </div>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{data.reason || data.executive_summary}</p>
      <p className="mt-2 text-sm font-semibold">Action: {data.suggested_action || data.recommendations?.join(" | ")}</p>
      {data.indicators && <div className="mt-3 flex flex-wrap gap-2">{data.indicators.map((i) => <span key={i} className="rounded-md bg-black/5 px-2 py-1 text-xs dark:bg-white/10">{i}</span>)}</div>}
    </div>
  );
}

export default function Analyze() {
  const [text, setText] = useState("You are under digital arrest. Join video call and transfer money to clear CBI case.");
  const [url, setUrl] = useState("http://verify-cbi-login.xyz/pay");
  const [subject, setSubject] = useState("+91 98****4481 digital arrest complaint");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState("");

  async function run(type) {
    setLoading(type);
    try {
      let response;
      if (type === "message") response = await api.post("/intelligence/message", { channel: "whatsapp", content: text, phone_number: "+919812345678" });
      if (type === "url") response = await api.post("/intelligence/url", { url });
      if (type === "agent") response = await api.post("/intelligence/investigate", { subject, evidence: { message: text, url, phone: "+919812345678", transcript: text, denomination: "500" } });
      setResult(response.data);
    } finally {
      setLoading("");
    }
  }

  async function upload(endpoint, field = "file", extra = {}) {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = async () => {
      const form = new FormData();
      form.append(field, input.files[0]);
      Object.entries(extra).forEach(([k, v]) => form.append(k, v));
      setLoading(endpoint);
      const { data } = await api.post(`/intelligence/${endpoint}`, form);
      setResult(data);
      setLoading("");
    };
    input.click();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[.95fr_1.05fr]">
      <section className="glass rounded-lg p-5 shadow-soft">
        <h2 className="flex items-center gap-2 text-xl font-black"><ShieldCheck className="text-signal" /> AI Investigation Console</h2>
        <label className="mt-5 block text-sm font-semibold">Message / transcript / email</label>
        <textarea className="field mt-1 min-h-32" value={text} onChange={(e) => setText(e.target.value)} />
        <label className="mt-4 block text-sm font-semibold">URL</label>
        <input className="field mt-1" value={url} onChange={(e) => setUrl(e.target.value)} />
        <label className="mt-4 block text-sm font-semibold">Investigation subject</label>
        <input className="field mt-1" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button className="btn-primary" onClick={() => run("message")}>{loading === "message" && <Loader2 className="animate-spin" size={16} />} Message AI</button>
          <button className="btn-primary" onClick={() => run("url")}>URL AI</button>
          <button className="btn-ghost" onClick={() => upload("voice", "file", { transcript: text })}>Upload Voice</button>
          <button className="btn-ghost" onClick={() => upload("currency", "file", { denomination: "500" })}>Scan Currency</button>
          <button className="btn-ghost" onClick={() => upload("qr")}>Scan QR</button>
          <button className="btn-primary" onClick={() => run("agent")}>Agentic Report</button>
        </div>
      </section>
      <div className="space-y-5">
        <Result data={result} />
        {result?.agent_outputs && <div className="glass rounded-lg p-5 shadow-soft"><h3 className="font-black">Agent Outputs</h3><pre className="mt-3 max-h-[520px] overflow-auto rounded-md bg-ink p-4 text-xs text-white">{JSON.stringify(result.agent_outputs, null, 2)}</pre></div>}
        <button className="btn-ghost" onClick={() => api.post("/reports/PSI-2026-1001/pdf", { subject, evidence: {} }, { responseType: "blob" }).then((r) => {
          const href = URL.createObjectURL(r.data); const a = document.createElement("a"); a.href = href; a.download = "PSI-2026-1001.pdf"; a.click();
        })}><FileDown size={17} /> Generate PDF Report</button>
      </div>
    </div>
  );
}
