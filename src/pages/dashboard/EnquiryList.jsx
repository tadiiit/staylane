import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Eye, MessageSquareText, RefreshCw, Search, AlertCircle, ArrowUpRight } from "lucide-react";
import { enquiriesApi } from "../../api/enquiries.api";
import { getErrorMessage, getRecordId, toItems } from "../../utils/normalize";

const statusKeys = ["status", "enquiryStatus", "state"];
const dateKeys = ["createdAt", "createdDate", "submittedAt", "enquiryDate", "date"];
const nameKeys = ["customerName", "name", "fullName", "contactName"];
const emailKeys = ["email", "customerEmail", "emailAddress"];
const subjectKeys = ["subject", "title", "message", "description", "serviceName", "stayName"];
function field(record, keys) { for (const key of keys) if (record?.[key] !== undefined && record?.[key] !== null && record?.[key] !== "") return record[key]; return undefined; }
function text(value) { if (value === undefined || value === null || value === "") return "—"; return typeof value === "object" ? JSON.stringify(value) : String(value); }
function dateText(value) { if (!value) return "—"; const date = new Date(value); return Number.isNaN(date.getTime()) ? text(value) : date.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}); }

export default function EnquiryList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const query = useQuery({ queryKey: ["admin-enquiries"], queryFn: async () => (await enquiriesApi.list()).data });
  const all = toItems(query.data);
  const statuses = [...new Set(all.map((item) => field(item,statusKeys)).filter(Boolean).map(String))];
  const filtered = useMemo(() => all.filter((item) => {
    const matchesSearch = JSON.stringify(item).toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === "all" || String(field(item,statusKeys) ?? "").toLowerCase() === status.toLowerCase();
    return matchesSearch && matchesStatus;
  }), [all, search, status]);
  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">CUSTOMER COMMUNICATION</p><h2 className="mt-2 text-2xl font-bold text-slate-900">Enquiries</h2><p className="mt-1 text-sm text-slate-500">Review customer messages and follow up from one place.</p></div><button className="btn-secondary" onClick={()=>query.refetch()} disabled={query.isFetching}><RefreshCw size={15} className={query.isFetching?"animate-spin":""}/> Refresh</button></div>
    <section className="surface-card overflow-hidden"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field-input !mt-0 !pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, email, message…"/></div><select className="field-input !mt-0 sm:w-52" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{statuses.map(value=><option key={value} value={value}>{value}</option>)}</select></div>
      {query.isLoading ? <div className="space-y-3 p-5"><div className="skeleton h-9 w-1/3"/><div className="skeleton h-14 w-full"/><div className="skeleton h-14 w-full"/></div>
      : query.isError ? <div className="p-9 text-center"><AlertCircle className="mx-auto text-red-500"/><p className="mt-3 font-semibold text-slate-800">Unable to load enquiries</p><p className="mt-1 text-sm text-slate-500">{getErrorMessage(query.error)}</p><button className="btn-secondary mt-4" onClick={()=>query.refetch()}>Try again</button></div>
      : filtered.length === 0 ? <div className="p-12 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><MessageSquareText/></span><p className="mt-4 font-semibold text-slate-900">{all.length ? "No matching enquiries" : "No enquiries yet"}</p><p className="mt-1 text-sm text-slate-500">{all.length ? "Adjust your search or status filter." : "New customer enquiries will appear here when received by your backend."}</p></div>
      : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Enquiry / stay</th><th className="px-5 py-3">Stay dates</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">View</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((item,index)=>{const id=getRecordId(item);const currentStatus=field(item,statusKeys);return <tr key={id??index} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-semibold text-slate-800">{text(field(item,nameKeys))}</p><p className="mt-0.5 text-xs text-slate-400">{text(field(item,emailKeys))}</p></td><td className="max-w-[300px] px-5 py-4"><p className="truncate text-slate-700">{text(field(item,subjectKeys))}</p><p className="mt-0.5 text-xs text-slate-400">{text(item.stayName)} · {item.numberOfGuests ? `${item.numberOfGuests} guest(s)` : "Guest count unavailable"}</p><p className="mt-0.5 text-[11px] text-slate-400">{id !== undefined ? `ID: ${id}` : "Record ID not present in response"}</p></td><td className="px-5 py-4 text-slate-500"><p>{dateText(item.checkIn)}</p><p className="mt-0.5 text-xs text-slate-400">to {dateText(item.checkOut)}</p><p className="mt-1 text-[11px] text-slate-400">Received {dateText(field(item,dateKeys))}</p></td><td className="px-5 py-4">{currentStatus ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{String(currentStatus)}</span> : <span className="text-xs text-slate-400">Not provided</span>}</td><td className="px-5 py-4 text-right">{id !== undefined ? <Link className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-900" to={`/dashboard/enquiries/${encodeURIComponent(id)}`}>Details <ArrowUpRight size={15}/></Link> : <span className="text-xs text-slate-400">Unavailable</span>}</td></tr>})}</tbody></table></div>}
      <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">{query.isSuccess ? `${filtered.length} of ${all.length} enquiries` : "Waiting for backend response"} · Data is loaded from GET /api/admin/enquiries.</div>
    </section>
  </div>;
}
