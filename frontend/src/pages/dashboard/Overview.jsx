import { useEffect, useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { AlertTriangle, FileText, Landmark, ShieldCheck } from "lucide-react";
import StatCard from "../../components/StatCard";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

const colors = ["#00a7a7", "#ff9f1c", "#e5484d", "#457b9d", "#2a9d8f"];

export default function Overview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [series, setSeries] = useState(null);
  const [roleData, setRoleData] = useState(null);

  useEffect(() => {
    Promise.all([api.get("/dashboard/stats"), api.get("/dashboard/analytics")]).then(([s, a]) => {
      setStats(s.data);
      setSeries(a.data);
    });
    const rolePath = user.role === "police" ? "/dashboard/police" : user.role === "bank" ? "/dashboard/bank" : "/dashboard/citizen";
    api.get(rolePath).then((r) => setRoleData(r.data)).catch(() => setRoleData({ note: "Role specific data requires elevated access." }));
  }, [user.role]);

  if (!stats || !series) return <p>Loading command center...</p>;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Cases" value={stats.total_cases.toLocaleString()} />
        <StatCard label="Fraud Prevented" value={`₹${Math.round(stats.fraud_prevented_inr / 10000000)}Cr`} tone="saffron" />
        <StatCard label="High Risk Alerts" value={stats.high_risk_alerts} tone="danger" />
        <StatCard label="Model Confidence" value={`${stats.model_confidence}%`} tone="ink" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
        <section className="glass rounded-lg p-5 shadow-soft">
          <h2 className="font-black">Predictive Trend</h2>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%"><AreaChart data={series.daily_fraud}><XAxis dataKey="day" /><YAxis /><Tooltip /><Area type="monotone" dataKey="cases" stroke="#00a7a7" fill="#00a7a733" /><Area type="monotone" dataKey="prevented" stroke="#ff9f1c" fill="#ff9f1c33" /></AreaChart></ResponsiveContainer>
          </div>
        </section>
        <section className="glass rounded-lg p-5 shadow-soft">
          <h2 className="font-black">Scam Mix</h2>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={series.scam_types} dataKey="value" nameKey="name" outerRadius={105} label>{series.scam_types.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
          </div>
        </section>
      </div>
      <section className="glass rounded-lg p-5 shadow-soft">
        <h2 className="font-black capitalize">{user.role} Workflow</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-md bg-white/70 p-4 dark:bg-white/10"><AlertTriangle className="text-danger" /><p className="mt-2 text-sm">Live alerts, evidence queues, and prioritization.</p></div>
          <div className="rounded-md bg-white/70 p-4 dark:bg-white/10"><Landmark className="text-signal" /><p className="mt-2 text-sm">Bank, police, and citizen actions remain role-gated.</p></div>
          <div className="rounded-md bg-white/70 p-4 dark:bg-white/10"><FileText className="text-saffron" /><p className="mt-2 text-sm">Automated reports include timeline, evidence, graph, and recommendations.</p></div>
        </div>
        <pre className="mt-4 overflow-auto rounded-md bg-ink p-4 text-xs text-white">{JSON.stringify(roleData, null, 2)}</pre>
      </section>
    </div>
  );
}
