import { useMemo, useState } from "react";
import { BookOpen, Check, Copy, FileCode2, Search, ShieldCheck } from "lucide-react";
import { apiDocumentation } from "../../../api/examples/apiDocumentation";
import { useApiConfig } from "../../../context/ApiConfigContext";

const methodTone = (method) => method.includes("POST") ? "bg-emerald-50 text-emerald-700" : method.includes("PUT") || method.includes("PATCH") ? "bg-amber-50 text-amber-700" : method.includes("DELETE") ? "bg-red-50 text-red-700" : method === "—" ? "bg-slate-100 text-slate-500" : "bg-sky-50 text-sky-700";

function CodePanel({ title, value }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { setCopied(false); }
  }
  return <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#101b17]"><div className="flex items-center justify-between border-b border-white/10 px-3 py-2"><span className="text-[10px] font-bold uppercase tracking-wider text-white/50">{title}</span><button onClick={copy} className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/65 hover:text-white">{copied ? <Check size={13}/> : <Copy size={13}/>} {copied ? "Copied" : "Copy"}</button></div><pre className="max-h-64 overflow-auto p-3 text-xs leading-6 text-emerald-100"><code>{value}</code></pre></div>;
}

export default function ApiDocumentation() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All APIs");
  const { activeConfig } = useApiConfig();
  const categories = ["All APIs", ...apiDocumentation.map((item) => item.category)];
  const filtered = useMemo(() => apiDocumentation.map((group) => ({ ...group, endpoints: group.endpoints.filter((endpoint) => {
    const matchesCategory = activeCategory === "All APIs" || activeCategory === group.category;
    const haystack = `${endpoint.method} ${endpoint.path} ${endpoint.title} ${endpoint.auth} ${endpoint.note}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  }) })).filter((group) => group.endpoints.length), [query, activeCategory]);
  const endpointCount = apiDocumentation.reduce((total, group) => total + group.endpoints.length, 0);

  return <div className="space-y-6">
    <div><p className="eyebrow">DEVELOPER REFERENCE</p><h2 className="mt-2 text-2xl font-bold text-slate-900">API documentation</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">A single reference for the endpoints currently used by this frontend. Contract status is shown on every endpoint so proposed or unverified routes are not mistaken for confirmed backend APIs.</p></div>
    <div className="grid gap-4 md:grid-cols-3"><div className="surface-card p-5"><div className="flex items-center gap-2 text-slate-500"><BookOpen size={17}/><span className="text-xs font-semibold">Documented entries</span></div><p className="mt-2 text-3xl font-bold text-slate-900">{endpointCount}</p></div><div className="surface-card p-5"><div className="flex items-center gap-2 text-slate-500"><FileCode2 size={17}/><span className="text-xs font-semibold">API groups</span></div><p className="mt-2 text-3xl font-bold text-slate-900">{apiDocumentation.length}</p></div><div className="surface-card p-5"><div className="flex items-center gap-2 text-slate-500"><ShieldCheck size={17}/><span className="text-xs font-semibold">Active base URL</span></div><p className="mt-2 break-all text-sm font-bold text-slate-900">{activeConfig?.baseUrl || "Not configured"}</p></div></div>
    <div className="surface-card p-4 sm:p-5"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input className="field-input !mt-0 !pl-10" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search endpoint, method, or authentication…"/></div><div className="mt-4 flex gap-2 overflow-x-auto pb-1">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition ${activeCategory === category ? "bg-[#14251d] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{category}</button>)}</div></div>
    <div className="space-y-5">{filtered.map((group) => <section key={group.category} className="space-y-3"><div><h3 className="text-lg font-bold text-slate-900">{group.category}</h3><p className="mt-1 text-xs text-slate-500">{group.description}</p></div>{group.endpoints.map((endpoint) => <article key={`${group.category}-${endpoint.title}`} className="surface-card overflow-hidden"><div className="border-b border-slate-100 p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-md px-2 py-1 text-[10px] font-extrabold tracking-wide ${methodTone(endpoint.method)}`}>{endpoint.method}</span><code className="break-all text-sm font-semibold text-slate-800">{endpoint.path}</code></div><h4 className="mt-2 font-bold text-slate-900">{endpoint.title}</h4><p className="mt-1 text-xs text-slate-500">Authentication: {endpoint.auth}</p></div><span className={`max-w-full rounded-full px-2.5 py-1 text-[10px] font-bold leading-4 ${endpoint.status.includes("Confirmed") || endpoint.status.includes("supplied") ? "bg-emerald-50 text-emerald-700" : endpoint.status.includes("Proposed") ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{endpoint.status}</span></div><p className="mt-3 text-xs leading-5 text-slate-500">{endpoint.note}</p></div><div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5"><CodePanel title="Request" value={endpoint.request}/><CodePanel title="Response" value={endpoint.response}/></div></article>)}</section>)}{!filtered.length && <div className="surface-card p-10 text-center"><Search className="mx-auto text-slate-300" size={28}/><p className="mt-3 font-semibold text-slate-700">No matching endpoints</p><p className="mt-1 text-sm text-slate-400">Try another search term or category.</p></div>}</div>
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-600">Documentation accuracy</p><p className="mt-1 text-xs leading-5 text-slate-500">Only the public quote controller/DTO and authentication route mappings previously supplied are identified as supplied/confirmed. Other entries are marked as frontend-wired, proposed, or awaiting backend confirmation. Replace illustrative examples with the exact Spring Boot DTOs before publishing this documentation to external developers.</p></div>
  </div>;
}
