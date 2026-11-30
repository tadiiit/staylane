import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "./AuthShell";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/normalize";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const change = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      const result = await register({ ...form, name: form.name.trim(), email: form.email.trim() });
      if (result?.accessToken || result?.token) navigate("/dashboard", { replace: true });
      else setMessage("Registration submitted. Please sign in if your account is active, or follow the verification instructions sent by the server.");
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return <AuthShell title="Create your account" description="Create your Staylane workspace and start managing your bookings.">
    <form onSubmit={submit} className="space-y-4">
      <label className="field-label">Your name<input className="field-input" required maxLength={100} value={form.name} onChange={change("name")} placeholder="Full name" /></label>
      <label className="field-label">Email address<input className="field-input" type="email" autoComplete="email" required maxLength={150} value={form.email} onChange={change("email")} placeholder="you@company.com" /></label>
      <label className="field-label">Password<input className="field-input" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={change("password")} placeholder="At least 8 characters" /><span className="mt-1 block text-xs text-slate-400">Use 8–72 characters.</span></label>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      <button className="btn-primary w-full justify-center" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-brand-700">Log in</Link></p>
    <p className="mt-4 text-xs leading-5 text-slate-500">The role assigned during registration is determined by your backend AuthService, not by this form.</p>
  </AuthShell>;
}
