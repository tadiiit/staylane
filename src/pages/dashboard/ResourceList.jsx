import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Plus, Search, RefreshCw, Eye, Pencil, Trash2, AlertCircle, LoaderCircle } from "lucide-react";
import { resourcesApi } from "../../api/resources.api";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import { toItems, getRecordId, getErrorMessage, prettyLabel } from "../../utils/normalize";

const config = {
  stays: { title: "Stays", singular: "stay", description: "Manage the accommodation and stay options available in your store." },
  services: { title: "Services", singular: "service", description: "Manage the services your customers can enquire about or book." },
  addons: { title: "Add-ons", singular: "add-on", description: "Manage optional extras associated with your booking offering." }
};

function displayValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ResourceList({ type }) {
  const meta = config[type];
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-resource", type],
    queryFn: async () => (await resourcesApi.list(type)).data
  });
  const items = useMemo(() => toItems(query.data).filter((item) =>
    JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
  ), [query.data, search]);

  const deleteMutation = useMutation({
    mutationFn: (id) => resourcesApi.remove(type, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-resource", type] });
      queryClient.invalidateQueries({ queryKey: ["overview", type] });
      setDeleting(null);
      setToast({ type: "success", message: `${meta.singular} deleted successfully.` });
    },
    onError: (error) => {
      setDeleting(null);
      setToast({ type: "error", message: getErrorMessage(error) });
    }
  });

  const columns = useMemo(() => {
    const first = toItems(query.data)[0];
    if (!first || typeof first !== "object") return [];
    return Object.keys(first).filter((key) => typeof first[key] !== "object").slice(0, 4);
  }, [query.data]);

  return <div className="space-y-6">
    <Toast toast={toast} onClose={()=>setToast(null)}/>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">MANAGE YOUR CATALOG</p><h2 className="mt-2 text-2xl font-bold text-slate-900">{meta.title}</h2><p className="mt-1 text-sm text-slate-500">{meta.description}</p></div><Link to={`/dashboard/${type}/create`} className="btn-primary"><Plus size={17}/> Add {meta.singular}</Link></div>
    <section className="surface-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="relative w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${meta.title.toLowerCase()}…`} className="field-input !mt-0 !pl-9"/></div><button onClick={()=>query.refetch()} className="btn-secondary" disabled={query.isFetching}><RefreshCw size={15} className={query.isFetching ? "animate-spin" : ""}/> Refresh</button></div>
      {query.isLoading ? <div className="space-y-3 p-5"><div className="skeleton h-8 w-1/3"/><div className="skeleton h-12 w-full"/><div className="skeleton h-12 w-full"/></div>
      : query.isError ? <div className="p-8 text-center"><AlertCircle className="mx-auto text-red-500"/><p className="mt-3 font-semibold text-slate-800">Unable to load {meta.title.toLowerCase()}</p><p className="mx-auto mt-1 max-w-xl text-sm text-slate-500">{getErrorMessage(query.error)}</p><button onClick={()=>query.refetch()} className="btn-secondary mt-4">Try again</button></div>
      : items.length === 0 ? <div className="p-10 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Plus/></div><p className="mt-4 font-semibold text-slate-900">{search ? "No matching records" : `No ${meta.title.toLowerCase()} yet`}</p><p className="mt-1 text-sm text-slate-500">{search ? "Try a different search term." : `Create your first ${meta.singular} to get started.`}</p>{!search && <Link to={`/dashboard/${type}/create`} className="btn-primary mt-5">Add {meta.singular}</Link>}</div>
      : <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{columns.map(key=><th key={key} className="px-5 py-3 font-semibold">{prettyLabel(key)}</th>)}<th className="px-5 py-3 text-right font-semibold">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{items.map((item,index)=>{const id=getRecordId(item);return <tr key={id ?? index} className="hover:bg-slate-50/70">{columns.map(key=><td key={key} className="max-w-[260px] truncate px-5 py-4 text-slate-700">{displayValue(item[key])}</td>)}<td className="px-5 py-3"><div className="flex justify-end gap-1"><Link title="View record" to={`/dashboard/${type}/${encodeURIComponent(id ?? index)}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-700"><Eye size={16}/></Link><Link title="Edit record" to={`/dashboard/${type}/${encodeURIComponent(id ?? index)}/edit`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-700"><Pencil size={16}/></Link><button title="Delete record" onClick={()=>setDeleting({id, label:displayValue(item.name ?? item.title ?? id ?? `record ${index+1}`)})} disabled={!id} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={16}/></button></div></td></tr>})}</tbody></table></div>}
      <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">{query.isSuccess ? `${items.length} record${items.length===1?"":"s"} shown` : "Waiting for backend response"} · No demo records are inserted.</div>
    </section>
    <ConfirmDialog open={Boolean(deleting)} title={`Delete ${meta.singular}?`} message={`This will send a delete request for “${deleting?.label ?? ""}” to your backend. This action may not be reversible.`} busy={deleteMutation.isPending} onCancel={()=>setDeleting(null)} onConfirm={()=>deleteMutation.mutate(deleting.id)}/>
  </div>;
}
