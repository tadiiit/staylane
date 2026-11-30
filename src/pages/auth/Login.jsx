import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "./AuthShell";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/normalize";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      await login({ email: email.trim(), password });
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return <AuthShell title="Welcome back" description="Sign in to access your booking workspace.">
    <form onSubmit={submit} className="space-y-4">
      <label className="field-label">Email address<input className="field-input" type="email" autoComplete="email" required maxLength={150} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com" /></label>
      <label className="field-label">Password<input className="field-input" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" /></label>
      <div className="text-right"><Link to="/forgot-password" className="text-sm font-medium text-brand-700">Forgot password?</Link></div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primary w-full justify-center" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-slate-500">New here? <Link to="/register" className="font-semibold text-brand-700">Create an account</Link></p>
  </AuthShell>;
}
