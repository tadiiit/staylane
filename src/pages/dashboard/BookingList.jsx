import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AlertCircle, CalendarDays, Plus, RefreshCw, Search, ClipboardList } from "lucide-react";
import { bookingsApi } from "../../api/bookings.api";
import { getErrorMessage, getRecordId, toItems } from "../../utils/normalize";
import { formatDate } from "../../utils/dates";

const pick = (item, keys) => keys.map((key) => item?.[key]).find((value) => value !== undefined && value !== null && value !== "");
const money = (amount, currency = "") => amount == null ? "—" : `${currency ? `${currency} ` : ""}${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BookingList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const query = useQuery({ queryKey: ["admin-bookings"], queryFn: async () => (await bookingsApi.list()).data });
  const items = toItems(query.data);
  const statuses = [...new Set(items.map((item) => pick(item, ["status", "bookingStatus"])).filter(Boolean).map(String))];
  const filtered = useMemo(() => items.filter((item) => {
    const matches = JSON.stringify(item).toLowerCase().includes(search.toLowerCase());
    const current = String(pick(item, ["status", "bookingStatus"]) || "");
    const checkIn = String(pick(item, ["checkIn", "startDate"]) || "").slice(0, 10);
    return matches && (status === "all" || current.toLowerCase() === status.toLowerCase()) && (!fromDate || checkIn >= fromDate) && (!toDate || checkIn <= toDate);
  }), [items, search, status, fromDate, toDate]);

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">RESERVATION MANAGEMENT</p><h2 className="mt-2 text-2xl font-bold text-slate-900">Bookings</h2><p className="mt-1 text-sm text-slate-500">Review reservations, track status and create bookings for customers.</p></div><div className="flex gap-2"><button className="btn-secondary" onClick={() => query.refetch()} disabled={query.isFetching}><RefreshCw size={15} className={query.isFetching ? "animate-spin" : ""}/> Refresh</button><Link className="btn-primary" to="/dashboard/bookings/create"><Plus size={16}/> New booking</Link></div></div>
    <section className="surface-card overflow-hidden"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field-input !mt-0 !pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reference, customer, email, stay…"/></div><select className="field-input !mt-0 sm:w-44" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select><input aria-label="Check-in from" className="field-input !mt-0 sm:w-40" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} title="Check-in from"/><input aria-label="Check-in to" className="field-input !mt-0 sm:w-40" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} title="Check-in to"/></div>
      {query.isLoading ? <div className="space-y-3 p-5"><div className="skeleton h-9 w-1/3"/><div className="skeleton h-14 w-full"/><div className="skeleton h-14 w-full"/></div>
      : query.isError ? <div className="p-9 text-center"><AlertCircle className="mx-auto text-red-500"/><p className="mt-3 font-semibold text-slate-800">Unable to load bookings</p><p className="mt-1 text-sm text-slate-500">{getErrorMessage(query.error)}</p><button className="btn-secondary mt-4" onClick={() => query.refetch()}>Try again</button></div>
      : filtered.length === 0 ? <div className="p-12 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><ClipboardList/></span><p className="mt-4 font-semibold text-slate-900">{items.length ? "No matching bookings" : "No bookings yet"}</p><p className="mt-1 text-sm text-slate-500">{items.length ? "Try changing your search or status filter." : "Bookings created online or manually will appear here."}</p><Link className="btn-primary mt-5" to="/dashboard/bookings/create"><Plus size={16}/> Create first booking</Link></div>
      : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Booking</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Stay & dates</th><th className="px-5 py-3">Guests</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Details</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((item, index) => { const id = getRecordId(item); const reference = pick(item, ["bookingReference", "reference", "bookingCode"]) || (id != null ? `#${id}` : `Booking ${index + 1}`); const customer = pick(item, ["customerName", "guestName", "name"]) || "Guest"; const stay = pick(item, ["stayName", "stay?.name"]) || item.stay?.name || "—"; const statusValue = pick(item, ["status", "bookingStatus"]) || "—"; const currency = pick(item, ["currency"]) || ""; const total = pick(item, ["totalAmount", "total", "amount"]); return <tr key={id ?? index} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-semibold text-slate-800">{reference}</td><td className="px-5 py-4"><p className="font-semibold text-slate-800">{customer}</p><p className="mt-0.5 text-xs text-slate-400">{pick(item, ["customerEmail", "guestEmail", "email"]) || "—"}</p></td><td className="px-5 py-4"><p className="font-medium text-slate-700">{stay}</p><p className="mt-0.5 text-xs text-slate-400">{formatDate(pick(item, ["checkIn", "startDate"]))} – {formatDate(pick(item, ["checkOut", "endDate"]))}</p></td><td className="px-5 py-4 text-slate-600">{pick(item, ["guests", "guestCount"]) ?? "—"}</td><td className="px-5 py-4 font-semibold text-slate-800">{money(total, currency)}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{String(statusValue).replaceAll("_", " ")}</span></td><td className="px-5 py-4 text-right">{id != null ? <Link className="font-semibold text-brand-700 hover:text-brand-900" to={`/dashboard/bookings/${encodeURIComponent(id)}`}>View details</Link> : <span className="text-xs text-slate-400">No ID</span>}</td></tr>; })}</tbody></table></div>}
      <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">{query.isSuccess ? `${filtered.length} of ${items.length} bookings` : "Booking data is loaded from the admin API."} · GET /api/admin/bookings</div>
    </section>
  </div>;
}
