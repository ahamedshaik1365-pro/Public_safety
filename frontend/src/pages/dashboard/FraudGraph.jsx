import { useEffect, useState } from "react";
import { api } from "../../services/api";

// Color per node type
const TYPE_COLOR = {
  victim: "#00a7a7",
  phone: "#ff9f1c",
  upi: "#457b9d",
  account: "#e5484d",
  website: "#a855f7",
  ip: "#64748b",
};

const NODE_W = 130;
const NODE_H = 44;

export default function FraudGraph() {
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/graph")
      .then((r) => setGraph(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <section className="glass rounded-lg p-5 shadow-soft">
        <h2 className="text-xl font-black">Fraud Network Graph</h2>
        <p className="mt-4 animate-pulse text-slate-500">Building graph…</p>
      </section>
    );

  const nodeMap = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));

  return (
    <section className="glass rounded-lg p-5 shadow-soft">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black">Fraud Network Graph</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(TYPE_COLOR).map(([type, color]) => (
            <span key={type} className="flex items-center gap-1 rounded-md bg-black/5 px-2 py-1 dark:bg-white/10">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
              {type}
            </span>
          ))}
        </div>
      </div>
      <div className="overflow-auto rounded-lg bg-white dark:bg-[#11161c]">
        <svg
          viewBox="0 0 820 460"
          className="min-h-[460px] w-full min-w-[820px]"
        >
          {/* Edges */}
          {graph.edges.map((e) => {
            const src = nodeMap[e.source];
            const tgt = nodeMap[e.target];
            if (!src || !tgt) return null;
            const x1 = (src.x ?? 100) + NODE_W / 2;
            const y1 = (src.y ?? 100) + NODE_H / 2;
            const x2 = (tgt.x ?? 100) + NODE_W / 2;
            const y2 = (tgt.y ?? 100) + NODE_H / 2;
            return (
              <g key={`${e.source}-${e.target}`}>
                <line
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5,3"
                />
                <text
                  x={(x1 + x2) / 2}
                  y={(y1 + y2) / 2 - 5}
                  fontSize="10"
                  fill="#64748b"
                  textAnchor="middle"
                >
                  {e.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {graph.nodes.map((n) => {
            const x = n.x ?? 60;
            const y = n.y ?? 60;
            const color = TYPE_COLOR[n.type] ?? "#64748b";
            return (
              <g key={n.id}>
                <rect
                  x={x} y={y}
                  width={NODE_W} height={NODE_H}
                  rx="8"
                  fill={color}
                  opacity="0.92"
                />
                <text x={x + 8} y={y + 16} fontSize="9" fill="#fff" fontWeight="600" opacity="0.75">
                  {n.type?.toUpperCase()}
                </text>
                <text x={x + 8} y={y + 31} fontSize="11" fontWeight="700" fill="#fff">
                  {n.label?.length > 16 ? n.label.slice(0, 16) + "…" : n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {graph.nodes.length === 0 && (
        <p className="mt-4 text-center text-sm text-slate-500">
          No graph data yet. Submit cases to populate the fraud network.
        </p>
      )}
    </section>
  );
}
