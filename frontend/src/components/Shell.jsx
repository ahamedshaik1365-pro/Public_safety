import { Link, NavLink, useNavigate } from "react-router-dom";
import { Activity, Bot, ChartNoAxesCombined, LogOut, Map, Moon, Network, Search, Shield, ShieldCheck, SunMedium } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const nav = [
  ["Overview", "/dashboard", Activity],
  ["Modules", "/dashboard/modules", ShieldCheck],
  ["Analyze", "/dashboard/analyze", Shield],
  ["Map", "/dashboard/map", Map],
  ["Graph", "/dashboard/graph", Network],
  ["Analytics", "/dashboard/analytics", ChartNoAxesCombined],
  ["Chatbot", "/dashboard/chat", Bot],
  ["Search", "/dashboard/search", Search],
];

export default function Shell({ children }) {
  const { user, logout, toggleTheme } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-ink dark:bg-[#0f1216] dark:text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-black/10 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#14191f]/90 lg:block">
        <Link to="/dashboard" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-ink text-white dark:bg-saffron dark:text-ink"><Shield size={21} /></span>
          <span className="font-bold leading-tight">Public Safety<br />Intelligence</span>
        </Link>
        <nav className="mt-8 space-y-1">
          {nav.map(([label, to, Icon]) => (
            <NavLink key={to} end={to === "/dashboard"} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${isActive ? "bg-ink text-white dark:bg-saffron dark:text-ink" : "hover:bg-black/5 dark:hover:bg-white/10"}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-72">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-black/10 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#14191f]/80 lg:px-8">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{user?.role} command center</p>
            <h1 className="text-lg font-bold">{user?.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost h-10 w-10 p-0" onClick={toggleTheme} title="Toggle theme"><SunMedium className="hidden dark:block" size={18} /><Moon className="dark:hidden" size={18} /></button>
            <button className="btn-ghost" onClick={() => { logout(); navigate("/"); }}><LogOut size={17} /> Logout</button>
          </div>
        </header>
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
