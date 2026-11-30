import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, AlertCircle } from "lucide-react";
import { resourcesApi } from "../../api/resources.api";
import { toItems, getRecordId, getErrorMessage, prettyLabel } from "../../utils/normalize";

const labels = { stays: "Stay", services: "Service", addons: "Add-on" };

export default function ResourceDetails({ type }) {
  const { id } = useParams();
  const query = useQuery({ queryKey: ["admin-resource", type], queryFn: async()=>(await resourcesApi.list(type)).data });
  const record = toItems(query.data).find((item)=>String(getRecordId(item))===String(id));
  return <div className="mx-auto max-w-4xl space-y-6">
    <Link to={`/dashboard/${type}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-700"><ArrowLeft size={16}/> Back to {labels[type]}s</Link>
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="eyebrow">RECORD DETAILS</p><h2 className="mt-2 text-2xl font-bold text-slate-900">{labels[type]} details</h2></div>{record && <Link to={`/dashboard/${type}/${encodeURIComponent(id)}/edit`} className="btn-primary"><Pencil size={16}/> Edit record</Link>}</div>
    {query.isLoading && <div className="surface-card p-6 text-sm text-slate-500">Loading record…</div>}
    {query.isError && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="mb-2" size={18}/>{getErrorMessage(query.error)}</div>}
    {query.isSuccess && !record && <div className="surface-card p-8 text-center text-sm text-slate-500">Record not found in the backend list response. The backend may use a different identifier field or pagination contract.</div>}
    {record && <section className="surface-card divide-y divide-slate-100">{Object.entries(record).map(([key,value])=><div key={key} className="grid gap-1 px-5 py-4 sm:grid-cols-[180px_1fr] sm:gap-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{prettyLabel(key)}</p><pre className="whitespace-pre-wrap break-words font-sans text-sm text-slate-700">{typeof value==="object" ? JSON.stringify(value,null,2) : String(value ?? "—")}</pre></div>)}</section>}
  </div>;
}
