export default function StatCard({ label, value, tone = "signal" }) {
  const colors = {
    signal: "text-signal",
    danger: "text-danger",
    saffron: "text-saffron",
    ink: "text-ink dark:text-white",
  };
  return (
    <div className="glass rounded-lg p-5 shadow-soft">
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-black ${colors[tone]}`}>{value}</p>
    </div>
  );
}
