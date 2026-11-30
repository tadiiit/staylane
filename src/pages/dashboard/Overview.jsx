import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, House, BriefcaseBusiness, Puzzle, RefreshCw, Database } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import { toItems, getErrorMessage } from "../../utils/normalize";

const resources = [
  { key: "stays", label: "Total stays", path: "/api/admin/stays", icon: House, link: "/dashboard/stays" },
  { key: "services", label: "Total services", path: "/api/admin/services", icon: BriefcaseBusiness, link: "/dashboard/services" },
  { key: "addons", label: "Total add-ons", path: "/api/admin/addons", icon: Puzzle, link: "/dashboard/addons" }
];

function Metric({ item }) {
  const query = useQuery({ queryKey: ["overview", item.key], queryFn: async()=> (await api.get(item.path)).data });
  const Icon = item.icon;
  const count = query.isSuccess ? toItems(query.data).length : "—";
  return <div className="surface-card p-5"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={19}/></span><Link to={item.link} className="text-slate-400 hover:text-brand-700"><ArrowUpRight size={18}/></Link></div><p className="mt-5 text-sm text-slate-500">{item.label}</p><p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{query.isLoading ? "…" : count}</p>{query.isError && <p className="mt-2 text-xs text-red-600">{getErrorMessage(query.error)}</p>}</div>;
}

export default function Overview() {
  return <div className="space-y-7">
    <div><p className="eyebrow">YOUR BUSINESS AT A GLANCE</p><h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Welcome to your workspace</h2><p className="mt-2 text-sm text-slate-500">Live counts are requested from your configured Spring Boot backend.</p></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{resources.map(item=><Metric key={item.key} item={item}/>)}</div>
    <section className="surface-card p-6 sm:p-7"><div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600"><Database size={20}/></span><div><h3 className="font-semibold text-slate-900">Backend integration status</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">The dashboard is configured to call the admin list endpoints for stays, services and add-ons. If a request fails, check the backend is running, the API base URL is correct, CORS allows the frontend origin, and authentication is supplied using the backend's required mechanism.</p></div></div><div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-3"><div><p className="text-slate-400">Stays</p><p className="mt-1 font-medium text-slate-800">GET /api/admin/stays</p></div><div><p className="text-slate-400">Services</p><p className="mt-1 font-medium text-slate-800">GET /api/admin/services</p></div><div><p className="text-slate-400">Add-ons</p><p className="mt-1 font-medium text-slate-800">GET /api/admin/addons</p></div></div></section>
  </div>;
}
