import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, parseISO, startOfMonth, startOfWeek, subMonths, eachDayOfInterval } from "date-fns";
import { AlertCircle, CalendarDays, ChevronLeft, ChevronRight, LockKeyhole, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { calendarApi } from "../../api/calendar.api";
import { resourcesApi } from "../../api/resources.api";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import { getErrorMessage, getRecordId, toItems } from "../../utils/normalize";

const dateKeys = ["date", "calendarDate", "blockedDate", "startDate", "startDateTime", "dateFrom", "start", "fromDate", "checkInDate", "checkIn", "bookingDate", "availableDate"];
const statusKeys = ["status", "availabilityStatus", "bookingStatus", "availability", "type", "state"];
const idKeys = ["id", "blockId", "calendarBlockId", "uuid"];
const labelKeys = ["name", "title", "customerName", "bookingReference", "reference"];

function pick(obj, keys) { for (const key of keys) if (obj?.[key] !== undefined && obj?.[key] !== null && obj?.[key] !== "") return obj[key]; return undefined; }
function toDate(value) {
  if (!value) return null;
  const parsed = value instanceof Date ? value : (typeof value === "number" ? new Date(value) : parseISO(String(value).slice(0, 10)));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
function collectRecords(value, output = [], depth = 0) {
  if (depth > 5 || value == null) return output;
  if (Array.isArray(value)) { value.forEach((item) => collectRecords(item, output, depth + 1)); return output; }
  if (typeof value !== "object") return output;
  if (pick(value, dateKeys)) output.push(value);
  for (const [key, child] of Object.entries(value)) {
    if (Array.isArray(child) || (child && typeof child === "object")) {
      if (["data", "items", "results", "content", "events", "dates", "days", "blocks", "bookings", "calendar", "availability", "calendarEntries", "availabilityEntries", "blockedDates", "reservations", "slots"].includes(key)) collectRecords(child, output, depth + 1);
    }
  }
  return output;
}
function classify(record) {
  const raw = String(pick(record, statusKeys) ?? "").toLowerCase();
  if (raw.includes("block") || raw.includes("unavailable") || raw.includes("closed") || pick(record, ["blockId", "calendarBlockId"])) return "blocked";
  if (raw.includes("book") || raw.includes("confirm")) return "booked";
  if (raw.includes("pending") || raw.includes("hold")) return "pending";
  if (raw.includes("available") || raw.includes("open")) return "available";
  return "unknown";
}
function parsePayload(value) { const parsed = JSON.parse(value); if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("The request body must be a JSON object."); return parsed; }

export default function CalendarPage() {
  const [cursor, setCursor] = useState(new Date());
  const [view, setView] = useState("month");
  const [stayId, setStayId] = useState("");
  const [blockOpen, setBlockOpen] = useState(false);
  const [websiteId, setWebsiteId] = useState("");
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [reason, setReason] = useState("");
  const [removeTarget, setRemoveTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const qc = useQueryClient();
  const visibleStart = view === "month" ? startOfWeek(startOfMonth(cursor)) : view === "week" ? startOfWeek(cursor) : cursor;
  const visibleEnd = view === "month" ? endOfWeek(endOfMonth(cursor)) : view === "week" ? endOfWeek(cursor) : cursor;
  // The backend contract expects from/to as ISO LocalDate query parameters.
  // For month view request the exact month range (not the surrounding grid days).
  const requestStart = view === "month" ? startOfMonth(cursor) : visibleStart;
  const requestEnd = view === "month" ? endOfMonth(cursor) : visibleEnd;
  const from = format(requestStart, "yyyy-MM-dd");
  const to = format(requestEnd, "yyyy-MM-dd");
  const calendar = useQuery({ queryKey: ["admin-calendar", from, to], queryFn: async () => (await calendarApi.list(from, to)).data });
  const staysQuery = useQuery({ queryKey: ["admin-resource", "stays"], queryFn: async () => (await resourcesApi.list("stays")).data });
  const stays = toItems(staysQuery.data);
  const records = useMemo(() => collectRecords(calendar.data), [calendar.data]);
  const normalized = useMemo(() => records.flatMap((record, index) => {
    const first = toDate(pick(record, ["startDate", ...dateKeys]));
    const last = toDate(pick(record, ["endDate"])) || first;
    if (!first) return [];
    return eachDayOfInterval({ start: first, end: last }).map((date) => ({ record, index, date, status: "blocked", id: pick(record, idKeys), label: pick(record, labelKeys) || record.reason || "Blocked" }));
  }), [records]);
  const days = []; for (let day = visibleStart; day <= visibleEnd; day = addDays(day, 1)) days.push(day);

  const createMutation = useMutation({
    mutationFn: () => calendarApi.createBlock(stayId, { websiteId: Number(websiteId), startDate, endDate, reason: reason.trim() || null }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-calendar"] }); setBlockOpen(false); setToast({ type: "success", message: "Date block created." }); },
    onError: (error) => setToast({ type: "error", message: getErrorMessage(error) })
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => calendarApi.removeBlock(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-calendar"] }); setRemoveTarget(null); setToast({ type: "success", message: "Calendar block removed." }); },
    onError: (error) => { setRemoveTarget(null); setToast({ type: "error", message: getErrorMessage(error) }); }
  });
  function shift(direction) { setCursor((current) => view === "month" ? (direction > 0 ? addMonths(current, 1) : subMonths(current, 1)) : addDays(current, direction * (view === "week" ? 7 : 1))); }
  const eventsFor = (day) => normalized.filter((item) => isSameDay(item.date, day));
  const statusClass = { available: "bg-emerald-100 text-emerald-800", booked: "bg-rose-100 text-rose-800", blocked: "bg-slate-800 text-white", pending: "bg-amber-100 text-amber-900", unknown: "bg-slate-100 text-slate-600" };
  const title = view === "month" ? format(cursor, "MMMM yyyy") : view === "week" ? `${format(visibleStart, "MMM d")} – ${format(visibleEnd, "MMM d, yyyy")}` : format(cursor, "EEEE, MMMM d, yyyy");

  return <div className="space-y-6">
    <Toast toast={toast} onClose={() => setToast(null)}/>
    <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between"><div><p className="eyebrow">AVAILABILITY CONTROL</p><h2 className="mt-2 text-2xl font-bold text-slate-900">Calendar</h2><p className="mt-1 text-sm text-slate-500">Review calendar data and manage date blocks for your stays.</p></div><div className="flex flex-wrap gap-2"><button className="btn-secondary" onClick={() => calendar.refetch()} disabled={calendar.isFetching}><RefreshCw size={15} className={calendar.isFetching ? "animate-spin" : ""}/> Refresh</button><button className="btn-primary" onClick={() => setBlockOpen(true)}><Plus size={16}/> Block dates</button></div></div>
    <section className="surface-card p-4 sm:p-5"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="flex flex-wrap items-center gap-2"><button className="btn-secondary !px-3" onClick={() => shift(-1)} aria-label="Previous period"><ChevronLeft size={17}/></button><button className="btn-secondary !px-3" onClick={() => setCursor(new Date())}>Today</button><button className="btn-secondary !px-3" onClick={() => shift(1)} aria-label="Next period"><ChevronRight size={17}/></button><h3 className="ml-1 text-lg font-semibold text-slate-900">{title}</h3></div><div className="flex items-center gap-2"><select className="field-input !mt-0 min-w-[180px]" value={view} onChange={(e) => setView(e.target.value)} aria-label="Calendar view"><option value="month">Month view</option><option value="week">Week view</option><option value="day">Day view</option></select><select className="field-input !mt-0 min-w-[180px]" value={stayId} onChange={(e) => setStayId(e.target.value)} aria-label="Stay for new block"><option value="">Select a stay for blocking</option>{stays.map((stay, i) => <option key={getRecordId(stay) ?? i} value={getRecordId(stay)}>{stay.name || stay.title || `Stay ${i + 1}`}</option>)}</select></div></div>
      <div className="mt-5 flex flex-wrap gap-3 text-xs">{[["Available","bg-emerald-500"],["Booked","bg-rose-500"],["Blocked","bg-slate-800"],["Pending","bg-amber-400"],["Unclassified","bg-slate-300"]].map(([label,color])=><span key={label} className="inline-flex items-center gap-2 text-slate-500"><i className={`h-2.5 w-2.5 rounded-full ${color}`}/>{label}</span>)}</div>
      {calendar.isLoading ? <div className="mt-6 grid grid-cols-7 gap-2">{Array.from({length: view === "month" ? 35 : view === "week" ? 7 : 1}, (_,i)=><div key={i} className="skeleton h-24 sm:h-28"/>)}</div>
      : calendar.isError ? <div className="py-12 text-center"><AlertCircle className="mx-auto text-red-500"/><p className="mt-3 font-semibold text-slate-800">Unable to load calendar</p><p className="mt-1 text-sm text-slate-500">{getErrorMessage(calendar.error)}</p><button className="btn-secondary mt-4" onClick={() => calendar.refetch()}>Try again</button></div>
      : <div className="mt-5 overflow-x-auto"><div className={`grid min-w-[680px] ${view === "day" ? "grid-cols-1" : "grid-cols-7"} gap-2`}>{(view === "day" ? [cursor] : view === "week" ? days : ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]).map((day, i) => <div key={String(day)} className="rounded-lg bg-slate-50 px-2 py-2 text-center text-xs font-semibold text-slate-500">{view === "month" ? day : format(day, "EEE d")}</div>)}</div><div className={`mt-2 grid min-w-[680px] ${view === "day" ? "grid-cols-1" : view === "week" ? "grid-cols-7" : "grid-cols-7"} gap-2`}>{(view === "month" ? days : view === "week" ? days : [cursor]).map((day) => { const events = eventsFor(day); return <div key={day.toISOString()} className={`min-h-28 rounded-xl border p-2 ${view === "month" && !isSameMonth(day,cursor) ? "border-slate-100 bg-slate-50/60 opacity-50" : "border-slate-200 bg-white"}`}><div className="flex items-center justify-between"><span className={`text-xs font-semibold ${isSameDay(day,new Date()) ? "grid h-6 w-6 place-items-center rounded-full bg-brand-700 text-white" : "text-slate-500"}`}>{format(day,"d")}</span>{events.length > 0 && <span className="text-[10px] text-slate-400">{events.length} item{events.length===1?"":"s"}</span>}</div><div className="mt-2 space-y-1">{events.slice(0,3).map((event) => <div key={event.id ?? event.index} className={`truncate rounded-md px-1.5 py-1 text-[10px] font-semibold ${statusClass[event.status]}`} title={event.label || event.status}>{event.label || (event.status === "unknown" ? "Calendar entry" : event.status)}</div>)}{events.length > 3 && <p className="text-[10px] text-slate-400">+{events.length-3} more</p>}</div></div>; })}</div></div>}
      {calendar.isSuccess && normalized.length === 0 && <p className="mt-3 text-center text-xs text-slate-400">No dated calendar entries were recognized in the backend response. The raw response is not modified; confirm the calendar DTO field names if entries should appear here.</p>}
    </section>
    <section className="grid gap-4 sm:grid-cols-3"><div className="surface-card p-4"><p className="text-xs text-slate-500">Calendar entries loaded</p><p className="mt-1 text-2xl font-bold">{normalized.length}</p></div><div className="surface-card p-4"><p className="text-xs text-slate-500">Booked entries</p><p className="mt-1 text-2xl font-bold text-rose-600">{normalized.filter(x=>x.status==="booked").length}</p></div><div className="surface-card p-4"><p className="text-xs text-slate-500">Blocked entries</p><p className="mt-1 text-2xl font-bold text-slate-800">{normalized.filter(x=>x.status==="blocked").length}</p></div></section>
    {blockOpen && <div className="fixed inset-0 z-[75] grid place-items-center overflow-y-auto bg-slate-950/50 p-4"><section className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="eyebrow">DATE BLOCK</p><h3 className="mt-1 text-xl font-bold">Block stay availability</h3><p className="mt-1 text-sm text-slate-500">This sends POST /api/admin/stays/{stayId}/calendar/blocks with websiteId, startDate, endDate and reason.</p></div><button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" onClick={() => setBlockOpen(false)}><X size={18}/></button></div>
      <label className="field-label mt-5">Stay<select required className="field-input" value={stayId} onChange={e=>setStayId(e.target.value)}><option value="">Select a stay</option>{stays.map((stay,i)=><option key={getRecordId(stay) ?? i} value={getRecordId(stay)}>{stay.name || stay.title || `Stay ${i+1}`}</option>)}</select></label>
      <label className="field-label mt-4">Website ID<input required type="number" min="1" className="field-input" value={websiteId} onChange={e=>setWebsiteId(e.target.value)} placeholder="Enter websiteId from your backend"/></label>
      <div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="field-label">Start date<input required type="date" className="field-input" value={startDate} onChange={e=>setStartDate(e.target.value)}/></label><label className="field-label">End date<input required type="date" min={startDate} className="field-input" value={endDate} onChange={e=>setEndDate(e.target.value)}/></label></div>
      <label className="field-label mt-4">Reason (optional)<textarea maxLength={500} className="field-input min-h-24" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Reason for blocking these dates"/></label>
      <div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={() => setBlockOpen(false)}>Cancel</button><button className="btn-primary" disabled={!stayId || !websiteId || !startDate || !endDate || endDate < startDate || createMutation.isPending} onClick={() => createMutation.mutate()}><LockKeyhole size={15}/>{createMutation.isPending ? "Submitting…" : "Create date block"}</button></div></section></div>}
    <ConfirmDialog open={Boolean(removeTarget)} title="Remove date block?" message="This sends a DELETE request to the confirmed calendar block endpoint. It cannot be undone from this screen." busy={deleteMutation.isPending} onCancel={() => setRemoveTarget(null)} onConfirm={() => deleteMutation.mutate(removeTarget)}/>
    {calendar.isSuccess && normalized.some(x=>x.status==="blocked" && x.id) && <section className="surface-card p-5"><h3 className="font-semibold text-slate-900">Manage existing blocks</h3><div className="mt-3 divide-y divide-slate-100">{normalized.filter(x=>x.status==="blocked" && x.id).map((item)=><div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600"><CalendarDays size={17}/></span><div><p className="text-sm font-medium text-slate-800">{format(item.date,"PPP")}</p><p className="text-xs text-slate-400">{item.label || `Block #${item.id}`}</p></div></div><button className="btn-secondary !px-3 !py-2 text-red-600" onClick={()=>setRemoveTarget(item.id)}><Trash2 size={14}/> Remove block</button></div>)}</div></section>}
  </div>;
}
