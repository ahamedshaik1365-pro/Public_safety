import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const demoAccounts = [
  { role: "Citizen", email: "citizen@demo.in", description: "Report fraud and check safety tools" },
  { role: "Police", email: "police@demo.in", description: "Cases, evidence, graph, reports" },
  { role: "Bank", email: "bank@demo.in", description: "Fraud alerts and account risk" },
  { role: "Admin", email: "admin@demo.in", description: "Users, system, logs, AI controls" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("police@demo.in");
  const [password, setPassword] = useState("Password123");
  const [error, setError] = useState("");
  const [loadingRole, setLoadingRole] = useState("");

  async function signIn(nextEmail = email, nextPassword = password, role = "manual") {
    setError("");
    setLoadingRole(role);
    try {
      await login(nextEmail, nextPassword);
      navigate("/dashboard");
    } catch {
      setError("Login failed. Try a demo account with Password123.");
    } finally {
      setLoadingRole("");
    }
  }

  function submit(e) {
    e.preventDefault();
    signIn();
  }

  function quickLogin(account) {
    setEmail(account.email);
    setPassword("Password123");
    signIn(account.email, "Password123", account.role);
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f5f7fb] p-5 dark:bg-[#0f1216]">
      <div className="grid w-full max-w-5xl gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <section className="glass rounded-lg p-6 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-ink text-white dark:bg-saffron dark:text-ink"><Shield /></span>
            <div>
              <h1 className="text-2xl font-black">Simple Access</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Open a demo dashboard in one click.</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {demoAccounts.map((account) => (
              <button
                type="button"
                key={account.email}
                onClick={() => quickLogin(account)}
                className="rounded-lg border border-black/10 bg-white/75 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-soft dark:border-white/10 dark:bg-white/10"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-black">{account.role}</span>
                  {loadingRole === account.role ? <Loader2 className="animate-spin text-signal" size={18} /> : <span className="rounded-md bg-signal/10 px-2 py-1 text-xs font-bold text-signal">Enter</span>}
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{account.description}</p>
                <p className="mt-3 text-xs font-semibold text-slate-500">{account.email}</p>
              </button>
            ))}
          </div>
          <div className="mt-6 rounded-lg bg-black/5 p-4 text-sm dark:bg-white/10">
            <p className="font-bold">Login steps</p>
            <p className="mt-2">1. Choose a role. 2. Click Enter. 3. Start using the dashboard.</p>
          </div>
        </section>

        <form onSubmit={submit} className="glass rounded-lg p-6 shadow-soft">
          <h2 className="text-xl font-black">Manual Login</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Use this for registered users or custom accounts.</p>
          <label className="mt-5 block text-sm font-semibold">Email</label><input className="field mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="mt-4 block text-sm font-semibold">Password</label><input className="field mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
          <button className="btn-primary mt-5 w-full" disabled={loadingRole === "manual"}>{loadingRole === "manual" && <Loader2 className="animate-spin" size={16} />} Login</button>
          <p className="mt-5 text-center text-sm">No account? <Link className="font-bold text-signal" to="/register">Register</Link></p>
          <Link className="mt-3 block text-center text-sm font-bold text-signal" to="/">Back to home</Link>
        </form>
      </div>
    </div>
  );
}
