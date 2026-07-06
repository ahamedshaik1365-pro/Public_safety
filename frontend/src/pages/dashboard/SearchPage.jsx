import { useState } from "react";
import { Search } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("safehelp@upi");
  const results = [
    { type: "UPI", value: "safehelp@upi", risk: 88, linked: "4 complaints, 2 accounts" },
    { type: "Phone", value: "+91 98****4481", risk: 91, linked: "Digital arrest campaign" },
    { type: "Website", value: "verify-cbi-login.xyz", risk: 82, linked: "Phishing host" },
  ].filter((r) => JSON.stringify(r).toLowerCase().includes(query.toLowerCase()) || query.length < 3);
  return (
    <section className="glass rounded-lg p-5 shadow-soft">
      <h2 className="flex items-center gap-2 text-xl font-black"><Search className="text-signal" /> Global Search</h2>
      <input className="field mt-5" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Phone, UPI, website, account, complaint ID, victim, scammer" />
      <div className="mt-5 overflow-hidden rounded-lg border border-black/10 dark:border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/5 dark:bg-white/10"><tr><th className="p-3">Type</th><th className="p-3">Value</th><th className="p-3">Risk</th><th className="p-3">Linked Intelligence</th></tr></thead>
          <tbody>{results.map((r) => <tr key={r.value} className="border-t border-black/10 dark:border-white/10"><td className="p-3 font-bold">{r.type}</td><td className="p-3">{r.value}</td><td className="p-3 text-danger">{r.risk}%</td><td className="p-3">{r.linked}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
