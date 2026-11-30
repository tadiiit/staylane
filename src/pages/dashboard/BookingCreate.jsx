import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Calculator, CalendarDays, CheckCircle2, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { resourcesApi } from "../../api/resources.api";
import { bookingsApi } from "../../api/bookings.api";
import Toast from "../../components/common/Toast";
import { getErrorMessage, toItems } from "../../utils/normalize";
import { getLocalDateString } from "../../utils/dates";

const field = (record, keys) => keys.map((key) => record?.[key]).find((value) => value !== undefined && value !== null && value !== "");
const labelOf = (item) => field(item, ["name", "title", "label"]) || `Item ${item.id}`;
const priceText = (amount, currency = "") => amount == null ? "—" : `${currency ? `${currency} ` : ""}${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BookingCreate() {
  const navigate = useNavigate();
  const today = getLocalDateString();
  const [stayId, setStayId] = useState("");
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem("bookingQuoteApiKey") || "");
  const [addons, setAddons] = useState([]);
  const [quote, setQuote] = useState(null);
  const [toast, setToast] = useState(null);
  const staysQuery = useQuery({ queryKey: ["booking-form-stays"], queryFn: async () => (await resourcesApi.list("stays")).data });
  const addonsQuery = useQuery({ queryKey: ["booking-form-addons"], queryFn: async () => (await resourcesApi.list("addons")).data });
  const stays = toItems(staysQuery.data).filter((item) => item.active !== false);
  const addonOptions = toItems(addonsQuery.data).filter((item) => item.active !== false);
  const selectedStay = stays.find((item) => String(item.id) === String(stayId));
  const selectedAddons = useMemo(() => addons.filter((item) => item.addonId && Number(item.quantity) > 0), [addons]);

  const quoteMutation = useMutation({
    mutationFn: async () => {
      if (!stayId || !checkIn || !checkOut || !guests) throw new Error("Select a stay, dates and guest count first.");
      if (checkIn < today) throw new Error("Check-in cannot be in the past.");
      if (checkOut <= checkIn) throw new Error("Check-out must be after check-in.");
      const maxGuests = Number(field(selectedStay, ["maxGuests", "maximumGuests"]));
      if (maxGuests > 0 && Number(guests) > maxGuests) throw new Error(`This stay allows a maximum of ${maxGuests} guests.`);
      if (Number(guests) < 1 || !Number.isInteger(Number(guests))) throw new Error("Guest count must be a whole number greater than zero.");
      if (!apiKey.trim()) throw new Error("Enter the X-API-KEY used by your quote API.");
      sessionStorage.setItem("bookingQuoteApiKey", apiKey.trim());
      const body = { checkIn, checkOut, guests: Number(guests), addons: selectedAddons.map(({ addonId, quantity }) => ({ addonId: Number(addonId), quantity: Number(quantity) })) };
      return (await bookingsApi.quote(stayId, body, apiKey.trim())).data;
    },
    onSuccess: setQuote,
    onError: (error) => setToast({ type: "error", message: getErrorMessage(error) })
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!quote) throw new Error("Calculate the booking quote before creating the booking.");
      const payload = { stayId: Number(stayId), checkIn, checkOut, guests: Number(guests), customerName: customerName.trim(), customerEmail: customerEmail.trim(), customerPhone: customerPhone.trim() || null, notes: notes.trim() || null, addons: selectedAddons.map(({ addonId, quantity }) => ({ addonId: Number(addonId), quantity: Number(quantity) })) };
      return (await bookingsApi.create(payload)).data;
    },
    onSuccess: (data) => {
      const record = data?.data && !Array.isArray(data.data) ? data.data : data;
      const id = record?.id ?? record?.bookingId;
      navigate(id != null ? `/dashboard/bookings/${id}` : "/dashboard/bookings", { replace: true, state: { created: true } });
    },
    onError: (error) => setToast({ type: "error", message: getErrorMessage(error) })
  });

  function changePricingInput(callback) { callback(); setQuote(null); }
  function updateAddon(addonId, quantity) { setAddons((current) => { const rest = current.filter((item) => String(item.addonId) !== String(addonId)); return Number(quantity) > 0 ? [...rest, { addonId: String(addonId), quantity: Number(quantity) }] : rest; }); setQuote(null); }

  return <div className="mx-auto max-w-5xl space-y-6">
    <Toast toast={toast} onClose={() => setToast(null)}/>
    <div><Link to="/dashboard/bookings" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><ArrowLeft size={16}/> Back to bookings</Link><p className="eyebrow mt-5">RESERVATION MANAGEMENT</p><h2 className="mt-2 text-2xl font-bold text-slate-900">Create a booking</h2><p className="mt-1 text-sm text-slate-500">Enter the guest and stay details, calculate the quote, then save the reservation.</p></div>
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="surface-card p-5 sm:p-6"><div className="mb-5 flex items-center gap-2"><CalendarDays className="text-brand-700" size={19}/><h3 className="font-semibold text-slate-900">Stay and dates</h3></div>
          <label className="field-label">Stay<select className="field-input" value={stayId} onChange={(e) => changePricingInput(() => setStayId(e.target.value))}><option value="">Select a stay</option>{stays.map((stay) => <option key={stay.id} value={stay.id}>{labelOf(stay)}</option>)}</select></label>
          {staysQuery.isError && <p className="mt-2 text-sm text-red-600">Could not load stays: {getErrorMessage(staysQuery.error)}</p>}
          {selectedStay && <p className="mt-2 text-xs text-slate-500">Maximum guests: {field(selectedStay, ["maxGuests", "maximumGuests"]) ?? "Not specified"} · Price per night: {priceText(field(selectedStay, ["pricePerNight", "price"]), selectedStay.currency || "")}</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="field-label">Check-in<input className="field-input" type="date" min={today} value={checkIn} onChange={(e) => changePricingInput(() => { setCheckIn(e.target.value); if (checkOut && e.target.value >= checkOut) setCheckOut(""); })}/></label><label className="field-label">Check-out<input className="field-input" type="date" min={checkIn || today} value={checkOut} onChange={(e) => changePricingInput(() => setCheckOut(e.target.value))}/></label></div>
          <label className="field-label mt-4">Number of guests<input className="field-input" type="number" min="1" max={field(selectedStay, ["maxGuests", "maximumGuests"]) || undefined} value={guests} onChange={(e) => changePricingInput(() => setGuests(e.target.value))}/></label>
        </section>
        <section className="surface-card p-5 sm:p-6"><h3 className="font-semibold text-slate-900">Guest information</h3><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="field-label sm:col-span-2">Full name<input className="field-input" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Guest full name"/></label><label className="field-label">Email address<input className="field-input" type="email" required value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="guest@example.com"/></label><label className="field-label">Phone number<input className="field-input" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Optional"/></label><label className="field-label sm:col-span-2">Internal notes<textarea className="field-input min-h-24" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Special requests or staff notes…"/></label></div></section>
        <section className="surface-card p-5 sm:p-6"><h3 className="font-semibold text-slate-900">Add-ons</h3><p className="mt-1 text-sm text-slate-500">Choose optional extras and quantities for this reservation.</p>{addonsQuery.isLoading ? <div className="skeleton mt-4 h-12 w-full"/> : addonsQuery.isError ? <p className="mt-3 text-sm text-red-600">Could not load add-ons: {getErrorMessage(addonsQuery.error)}</p> : addonOptions.length === 0 ? <p className="mt-3 text-sm text-slate-500">No active add-ons are available.</p> : <div className="mt-4 divide-y divide-slate-100">{addonOptions.map((addon) => <div key={addon.id} className="flex items-center justify-between gap-4 py-3"><div><p className="text-sm font-semibold text-slate-800">{labelOf(addon)}</p><p className="text-xs text-slate-500">{priceText(field(addon, ["price", "amount"]), addon.currency || "")}</p></div><input aria-label={`Quantity for ${labelOf(addon)}`} className="field-input !mt-0 w-24" type="number" min="0" max="50" value={addons.find((item) => String(item.addonId) === String(addon.id))?.quantity || "0"} onChange={(e) => updateAddon(addon.id, e.target.value)}/></div>)}</div>}</section>
      </div>
      <aside className="space-y-4"><section className="surface-card p-5"><div className="flex items-center gap-2"><Calculator size={18} className="text-brand-700"/><h3 className="font-semibold text-slate-900">Booking quote</h3></div><p className="mt-2 text-xs leading-5 text-slate-500">Uses your supplied POST /api/public/stays/{"{stayId}"}/quote endpoint and its X-API-KEY header.</p><label className="field-label mt-4">Quote API key<input className="field-input" type="password" autoComplete="off" value={apiKey} onChange={(e) => { setApiKey(e.target.value); setQuote(null); }} placeholder="X-API-KEY"/></label><p className="mt-1 text-[11px] text-slate-400">Kept in this browser tab session only. Do not use a secret privileged key in frontend code.</p><button className="btn-secondary mt-4 w-full" disabled={quoteMutation.isPending} onClick={() => quoteMutation.mutate()}>{quoteMutation.isPending ? <LoaderCircle size={16} className="animate-spin"/> : <Calculator size={16}/>} Calculate quote</button>
          {quote && <div className="mt-5 border-t border-slate-100 pt-4"><div className="space-y-2 text-sm"><div className="flex justify-between gap-3"><span className="text-slate-500">Stay</span><span className="text-right font-medium">{quote.stayName || selectedStay?.name || "—"}</span></div><div className="flex justify-between"><span className="text-slate-500">Nights</span><span className="font-medium">{quote.nights}</span></div><div className="flex justify-between"><span className="text-slate-500">Accommodation</span><span>{priceText(quote.accommodationAmount, quote.currency)}</span></div><div className="flex justify-between"><span className="text-slate-500">Add-ons</span><span>{priceText(quote.addonAmount, quote.currency)}</span></div><div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold"><span>Total</span><span className="text-brand-700">{priceText(quote.totalAmount, quote.currency)}</span></div></div><div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800"><CheckCircle2 size={16}/> Quote calculated successfully</div></div>}
        </section>
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-semibold text-amber-900">Backend contract note</p><p className="mt-1 text-xs leading-5 text-amber-800">Booking creation is a proposed admin API. The backend must validate availability and recalculate the total server-side; it must not trust a price sent by the browser.</p></section>
        <button className="btn-primary w-full" disabled={createMutation.isPending || !quote || !customerName.trim() || !customerEmail.trim()} onClick={() => createMutation.mutate()}>{createMutation.isPending ? <LoaderCircle size={16} className="animate-spin"/> : <Plus size={16}/>} Create booking</button>
        <p className="text-center text-xs text-slate-400">A valid quote and guest name/email are required.</p>
      </aside>
    </div>
  </div>;
}
