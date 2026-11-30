import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, Check, CheckCircle2, CircleAlert, Cloud, Copy, Eye, EyeOff, KeyRound, Link2, Plus, RefreshCw, ShieldCheck, Trash2, Unplug, Wifi, X } from "lucide-react";
import { useApiConfig } from "../../../context/ApiConfigContext";
import { apiManagementApi } from "../../../api/apiManagement.api";
import { normalizeBaseUrl, readWebsiteApiKey, writeWebsiteApiKey } from "../../../utils/apiConfig";

const emptyForm = { name: "", baseUrl: "", environment: "development" };

function StatusPill({ status }) {
  const styles = status === "connected" ? "bg-emerald-50 text-emerald-700" : status === "error" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}><span className={`h-1.5 w-1.5 rounded-full ${status === "connected" ? "bg-emerald-500" : status === "error" ? "bg-red-500" : "bg-slate-400"}`}/>{status === "connected" ? "Connected" : status === "error" ? "Connection issue" : "Not tested"}</span>;
}

export default function ApiConfiguration() {
  const { configs, activeConfig, activeConfigId, setActiveConfigId, saveConfig, removeConfig } = useApiConfig();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [testState, setTestState] = useState({});
  const [busyId, setBusyId] = useState("");
  const [apiKey, setApiKey] = useState(readWebsiteApiKey());
  const [showKey, setShowKey] = useState(false);
  const [keySaved, setKeySaved] = useState(Boolean(readWebsiteApiKey()));
  const [notice, setNotice] = useState("");

  const activeStatus = testState[activeConfig?.id]?.status || "idle";
  const maskedKey = useMemo(() => apiKey ? `${"•".repeat(Math.max(8, apiKey.length - 4))}${apiKey.slice(-4)}` : "No website API key stored in this tab", [apiKey]);

  function openCreate() { setEditingId(null); setForm(emptyForm); setShowForm(true); setNotice(""); }
  function openEdit(item) { setEditingId(item.id); setForm({ name: item.name, baseUrl: item.baseUrl, environment: item.environment }); setShowForm(true); setNotice(""); }

  function handleSave(event) {
    event.preventDefault();
    try {
      const baseUrl = normalizeBaseUrl(form.baseUrl);
      const id = editingId || (globalThis.crypto?.randomUUID?.() || `api-${Date.now()}`);
      saveConfig({ id, name: form.name.trim() || (form.environment === "production" ? "Production backend" : "Development backend"), baseUrl, environment: form.environment, updatedAt: new Date().toISOString() });
      setActiveConfigId(id);
      setShowForm(false);
      setNotice("Backend configuration saved and selected.");
    } catch (error) { setNotice(error.message); }
  }

  async function testConnection(item) {
    setBusyId(item.id);
    setTestState((current) => ({ ...current, [item.id]: { status: "testing", message: "Checking authenticated backend connection…" } }));
    try {
      await apiManagementApi.testConnection(item.baseUrl);
      setTestState((current) => ({ ...current, [item.id]: { status: "connected", message: "The backend responded successfully to the authenticated profile check.", testedAt: new Date().toISOString() } }));
    } catch (error) {
      const message = error.response?.status === 401 ? "The backend is reachable, but the current login token was rejected." : error.response?.status === 403 ? "The backend is reachable, but this account is not authorized for the profile endpoint." : error.response?.data?.message || error.message || "Unable to reach the backend.";
      setTestState((current) => ({ ...current, [item.id]: { status: "error", message, testedAt: new Date().toISOString() } }));
    } finally { setBusyId(""); }
  }

  function disconnect(item) {
    if (configs.length < 2) { setNotice("Add another backend configuration before disconnecting the only saved configuration."); return; }
    removeConfig(item.id);
    setTestState((current) => { const next = { ...current }; delete next[item.id]; return next; });
    setNotice("Configuration removed from this browser.");
  }

  function saveKey(event) {
    event.preventDefault();
    writeWebsiteApiKey(apiKey.trim());
    setApiKey(apiKey.trim());
    setKeySaved(Boolean(apiKey.trim()));
    setNotice(apiKey.trim() ? "Website API key saved for this browser tab session only." : "Website API key cleared from this tab session.");
  }

  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setNotice("Copied to clipboard."); }
    catch { setNotice("Clipboard access was blocked by the browser."); }
  }

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">DEVELOPER WORKSPACE</p><h2 className="mt-2 text-2xl font-bold text-slate-900">API configuration</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Connect this workspace to your Spring Boot backend, switch environments, and check the authenticated connection.</p></div><div className="flex flex-wrap gap-2"><Link className="btn-secondary" to="/dashboard/api-management/documentation">View API documentation</Link><button className="btn-primary" onClick={openCreate}><Plus size={17}/> Add configuration</button></div></div>
    {notice && <div role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

    <div className="grid gap-4 md:grid-cols-3">
      <div className="surface-card p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Saved configurations</span><Cloud className="text-emerald-700" size={19}/></div><p className="mt-3 text-3xl font-bold text-slate-900">{configs.length}</p><p className="mt-1 text-xs text-slate-400">Stored in this browser</p></div>
      <div className="surface-card p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Active environment</span><Activity className="text-emerald-700" size={19}/></div><p className="mt-3 text-2xl font-bold capitalize text-slate-900">{activeConfig?.environment || "—"}</p><p className="mt-1 truncate text-xs text-slate-400">{activeConfig?.name || "No configuration selected"}</p></div>
      <div className="surface-card p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Connection status</span><Wifi className="text-emerald-700" size={19}/></div><div className="mt-3"><StatusPill status={activeStatus}/></div><p className="mt-2 text-xs text-slate-400">Run a test to refresh this status</p></div>
    </div>

    <section className="surface-card overflow-hidden"><div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center"><div><h3 className="font-bold text-slate-900">Backend connections</h3><p className="mt-1 text-xs text-slate-500">Choose which backend the centralized Axios client uses.</p></div><span className="text-xs text-slate-400">Active configuration is marked</span></div>
      <div className="divide-y divide-slate-100">{configs.map((item) => { const state = testState[item.id]?.status || "idle"; return <div key={item.id} className={`p-5 ${activeConfigId === item.id ? "bg-emerald-50/40" : "bg-white"}`}><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex min-w-0 items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><Cloud size={19}/></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold text-slate-900">{item.name}</h4><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">{item.environment}</span>{activeConfigId === item.id && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">Active</span>}</div><p className="mt-1 break-all text-sm text-slate-500">{item.baseUrl}</p><div className="mt-2"><StatusPill status={state}/>{testState[item.id]?.message && <p className="mt-2 max-w-2xl text-xs text-slate-500">{testState[item.id].message}</p>}</div></div></div><div className="flex flex-wrap items-center gap-2"><button className="btn-secondary !px-3 !py-2 text-xs" onClick={() => setActiveConfigId(item.id)} disabled={activeConfigId === item.id}>{activeConfigId === item.id ? <Check size={14}/> : <Link2 size={14}/>} {activeConfigId === item.id ? "Selected" : "Use this backend"}</button><button className="btn-secondary !px-3 !py-2 text-xs" onClick={() => testConnection(item)} disabled={busyId === item.id}>{busyId === item.id ? <RefreshCw className="animate-spin" size={14}/> : <Activity size={14}/>} Test</button><button className="btn-secondary !px-3 !py-2 text-xs" onClick={() => openEdit(item)}>Edit</button><button className="btn-quiet !px-2 !py-2 text-xs text-red-600" onClick={() => disconnect(item)} aria-label={`Disconnect ${item.name}`}><Unplug size={15}/></button></div></div></div>; })}</div>
    </section>

    <section className="surface-card p-5 sm:p-6"><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><KeyRound size={20}/></div><div><h3 className="font-bold text-slate-900">Website API key</h3><p className="mt-1 text-sm leading-6 text-slate-500">A website-scoped key can be held temporarily for public quote requests that require the <code className="rounded bg-slate-100 px-1">X-API-KEY</code> header.</p></div></div>
      <form onSubmit={saveKey} className="mt-5 space-y-3"><label className="field-label">API key <span className="font-normal text-slate-400">(session only)</span><div className="relative mt-2"><input className="field-input !mt-0 pr-24 font-mono" type={showKey ? "text" : "password"} autoComplete="off" value={apiKey} onChange={(e) => { setApiKey(e.target.value); setKeySaved(false); }} placeholder="Paste the website-scoped API key"/><button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500" onClick={() => setShowKey((value) => !value)}>{showKey ? <span className="inline-flex items-center gap-1"><EyeOff size={14}/> Hide</span> : <span className="inline-flex items-center gap-1"><Eye size={14}/> Show</span>}</button></div></label><div className="flex flex-wrap items-center gap-3"><button type="submit" className="btn-primary">Save for this session</button><button type="button" className="btn-secondary" onClick={() => { setApiKey(""); writeWebsiteApiKey(""); setKeySaved(false); }}>Clear key</button>{keySaved && <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle2 size={14}/> Saved in session storage</span>}</div><p className="text-xs leading-5 text-slate-400">The key is not written to localStorage or the source bundle. It is still accessible to browser JavaScript; never paste a privileged server secret here.</p><p className="break-all text-xs text-slate-400">Current key: {apiKey ? maskedKey : "None"}</p></form>
      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4"><div className="flex gap-2"><CircleAlert className="mt-0.5 shrink-0 text-amber-700" size={17}/><div><p className="text-sm font-semibold text-amber-900">API key request endpoint not yet connected</p><p className="mt-1 text-xs leading-5 text-amber-800">The supplied backend information does not include an API-key request controller, endpoint, or request DTO. This page intentionally does not invent one or generate keys in React. Once you share the Spring Boot API-key controller/contract, the request button and status refresh can be connected safely.</p></div></div><button type="button" disabled className="mt-3 cursor-not-allowed rounded-lg border border-amber-300 bg-white/70 px-3 py-2 text-xs font-semibold text-amber-800 opacity-70">Request API key · awaiting backend contract</button></div>
    </section>

    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><ShieldCheck className="mt-0.5 shrink-0 text-slate-500" size={18}/><p className="text-xs leading-5 text-slate-600">Connection test calls <code>/api/auth/store-admin/me</code> on the selected backend using the current Bearer token. A 403 means the backend is reachable but the signed-in user is not authorized; it is not reported as a successful connection.</p></div>

    {showForm && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/40 p-4" role="presentation"><div role="dialog" aria-modal="true" aria-labelledby="config-dialog-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><div><p className="eyebrow">BACKEND SETUP</p><h3 id="config-dialog-title" className="mt-1 text-xl font-bold text-slate-900">{editingId ? "Edit configuration" : "Add configuration"}</h3></div><button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" onClick={() => setShowForm(false)} aria-label="Close"><X size={19}/></button></div><form onSubmit={handleSave} className="mt-5 space-y-4"><label className="field-label">Connection name<input className="field-input" value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} placeholder="e.g. Local Spring Boot"/></label><label className="field-label">Backend base URL<input className="field-input" value={form.baseUrl} onChange={(e) => setForm((v) => ({ ...v, baseUrl: e.target.value }))} placeholder="http://localhost:8080" required/><span className="mt-1 block text-xs font-normal text-slate-400">Enter only the origin/base path, not an API endpoint.</span></label><label className="field-label">Environment<select className="field-input" value={form.environment} onChange={(e) => setForm((v) => ({ ...v, environment: e.target.value }))}><option value="development">Development</option><option value="production">Production</option></select></label><div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="btn-primary">Save configuration</button></div></form></div></div>}
  </div>;
}
