import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "Password123", role: "citizen", department: "", phone: "" });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    await register(form);
    navigate("/dashboard");
  }
  return (
    <div className="grid min-h-screen place-items-center bg-[#f5f7fb] p-5 dark:bg-[#0f1216]">
      <form onSubmit={submit} className="glass w-full max-w-lg rounded-lg p-6 shadow-soft">
        <h1 className="text-2xl font-black">Create Account</h1>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <input className="field" placeholder="Full name" value={form.name} onChange={set("name")} required />
          <input className="field" placeholder="Email" type="email" value={form.email} onChange={set("email")} required />
          <input className="field" placeholder="Password" type="password" value={form.password} onChange={set("password")} required />
          <select className="field" value={form.role} onChange={set("role")}><option value="citizen">Citizen</option><option value="police">Police Officer</option><option value="bank">Bank Officer</option><option value="admin">Administrator</option></select>
          <input className="field" placeholder="Department" value={form.department} onChange={set("department")} />
          <input className="field" placeholder="Phone" value={form.phone} onChange={set("phone")} />
        </div>
        <button className="btn-primary mt-5 w-full">Register</button>
      </form>
    </div>
  );
}
