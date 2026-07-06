import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../../services/api";

export default function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/dashboard/analytics").then((r) => setData(r.data)); }, []);
  if (!data) return <p>Loading analytics...</p>;
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="glass rounded-lg p-5 shadow-soft">
        <h2 className="font-black">State Comparison</h2>
        <div className="mt-4 h-96"><ResponsiveContainer><BarChart data={data.state_comparison}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="state" /><YAxis /><Tooltip /><Bar dataKey="risk" fill="#00a7a7" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </section>
      <section className="glass rounded-lg p-5 shadow-soft">
        <h2 className="font-black">Threat Forecast</h2>
        <div className="mt-4 space-y-3">
          {["High risk phone numbers", "Scam campaigns", "Money mule accounts", "Counterfeit distribution", "Crime hotspots"].map((item, i) => <div key={item} className="rounded-md bg-white/70 p-4 dark:bg-white/10"><div className="flex justify-between text-sm font-bold"><span>{item}</span><span>{84 - i * 6}%</span></div><div className="mt-2 h-2 rounded-full bg-black/10 dark:bg-white/10"><div className="h-2 rounded-full bg-saffron" style={{ width: `${84 - i * 6}%` }} /></div></div>)}
        </div>
      </section>
    </div>
  );
}
