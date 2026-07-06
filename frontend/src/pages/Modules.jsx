import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { modules } from "../data/modules";

export default function Modules() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <section className="glass rounded-lg p-6 shadow-soft">
        <h2 className="text-2xl font-black">Module Browser</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Access every working section of the platform from one place. Your role is <strong>{user?.role}</strong>, and page access is protected by secure authentication.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => (
          <Link
            key={module.title}
            to={module.path}
            className="glass rounded-xl border border-black/10 p-5 transition hover:-translate-y-0.5 hover:border-saffron/30 hover:shadow-soft dark:border-white/10"
          >
            <div className="flex items-center gap-3 text-signal">
              <module.icon size={24} />
              <h3 className="text-lg font-semibold">{module.title}</h3>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{module.text}</p>
            <span className="mt-4 inline-flex rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              Open module
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
