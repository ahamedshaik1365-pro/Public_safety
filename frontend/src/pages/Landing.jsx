import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";
import { modules } from "../data/modules";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#f5f7fb] text-ink dark:bg-[#0f1216] dark:text-white">
      <header className="fixed inset-x-0 top-0 z-20 border-b border-white/20 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-[#11161c]/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-3 font-bold"><span className="grid h-9 w-9 place-items-center rounded-md bg-ink text-white dark:bg-saffron dark:text-ink"><Shield size={19} /></span> AI Public Safety</div>
          <nav className="hidden gap-6 text-sm md:flex">
            <a href="#features">Features</a><a href="#overview">Prevention</a><a href="#contact">Contact</a>
          </nav>
          <Link className="btn-primary" to="/login">Open Platform <ArrowRight size={17} /></Link>
        </div>
      </header>
      <section className="relative flex min-h-screen items-center overflow-hidden bg-[url('https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=2200&q=80')] bg-cover bg-center pt-20">
        <div className="absolute inset-0 bg-white/80 dark:bg-black/70" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1.08fr_.92fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="mb-4 inline-flex rounded-md bg-saffron px-3 py-1 text-sm font-bold text-ink">Predictive threat intelligence</p>
            <h1 className="max-w-4xl text-5xl font-black leading-tight md:text-7xl">AI Digital Public Safety Intelligence Platform</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700 dark:text-slate-200">A national-level command platform for detecting, investigating, predicting, and preventing digital fraud, counterfeit currency, phishing, fake QR codes, and organized cybercrime.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link className="btn-primary" to="/login">One-Click Demo Access</Link><Link className="btn-ghost" to="/register">Create Secure Account</Link></div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-lg p-5 shadow-soft">
            <div className="grid grid-cols-2 gap-3">
              {["18,420 cases", "INR 98.25Cr prevented", "431 alerts", "91.4% confidence"].map((item) => <div key={item} className="rounded-md bg-white/70 p-4 font-bold dark:bg-white/10">{item}</div>)}
            </div>
            <div className="mt-5 space-y-3">
              {["Digital arrest scam patterns detected before escalation", "Money mule and UPI identifiers linked across complaints", "Police, bank, citizen, and admin workflows in one platform"].map((item) => <p key={item} className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 text-signal" size={17} /> {item}</p>)}
            </div>
          </motion.div>
        </div>
      </section>
      <section id="features" className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="text-3xl font-black">Integrated Modules</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map(({ title, text, icon: Icon }) => <div key={title} className="glass rounded-lg p-5"><Icon className="text-signal" /><h3 className="mt-4 font-bold">{title}</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{text}</p></div>)}
        </div>
      </section>
      <section id="overview" className="border-y border-black/10 bg-white/60 px-5 py-16 dark:border-white/10 dark:bg-white/5">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-black">Crime Prevention Overview</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {["Report and preserve evidence", "AI agents classify risk", "Graph links organized networks", "Authorities act before losses spread"].map((step, i) => <div key={step} className="rounded-lg border border-black/10 p-5 dark:border-white/10"><span className="text-3xl font-black text-saffron">0{i + 1}</span><p className="mt-3 font-semibold">{step}</p></div>)}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="text-3xl font-black">Easy Access</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {["Open Login", "Choose Role", "Click Enter"].map((step, i) => <div key={step} className="glass rounded-lg p-5"><span className="text-3xl font-black text-signal">0{i + 1}</span><p className="mt-3 font-semibold">{step}</p></div>)}
        </div>
        <Link className="btn-primary mt-6" to="/login">Start Demo <ArrowRight size={17} /></Link>
      </section>
      <footer id="contact" className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-10 text-sm text-slate-600 dark:text-slate-300 md:flex-row md:items-center md:justify-between">
        <p>AI Digital Public Safety Intelligence Platform</p><p>Contact: command-center@publicsafety.ai</p>
      </footer>
    </div>
  );
}
