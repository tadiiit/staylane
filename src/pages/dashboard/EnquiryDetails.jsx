import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, AlertCircle, RefreshCw, Save, UserRound, Mail, CalendarDays, Phone, Home, Users } from "lucide-react";
import { enquiriesApi } from "../../api/enquiries.api";
import Toast from "../../components/common/Toast";
import { getErrorMessage } from "../../utils/normalize";

const ENQUIRY_STATUSES = ["NEW", "CONTACTED", "INTERESTED", "CONVERTED", "CLOSED"];
function display(value) { return value === undefined || value === null || value === "" ? "—" : String(value); }
function dateTime(value) { if (!value) return "—"; const parsed = new Date(value); return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString(); }

export default function EnquiryDetails() {
  const { id } = useParams();
  const [selectedStatus, setSelectedStatus] = useState("NEW");
  const [toast, setToast] = useState(null);
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["admin-enquiry", id], queryFn: async () => (await enquiriesApi.get(id)).data });
  const record = query.data?.data && !Array.isArray(query.data.data) ? query.data.data : query.data;

  useEffect(() => {
    if (record?.status) setSelectedStatus(String(record.status));
  }, [record?.status]);

  const mutation = useMutation({
    mutationFn: () => enquiriesApi.update(id, { status: selectedStatus }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-enquiry", id] }),
        qc.invalidateQueries({ queryKey: ["admin-enquiries"] })
      ]);
      setToast({ type: "success", message: "Enquiry status updated." });
    },
    onError: (error) => setToast({ type: "error", message: getErrorMessage(error) })
  });

  return <div className="space-y-6">
    <Toast toast={toast} onClose={() => setToast(null)} />
    <div>
      <Link to="/dashboard/enquiries" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><ArrowLeft size={16} /> Back to enquiries</Link>
      <p className="eyebrow mt-5">CUSTOMER COMMUNICATION</p>
      <h2 className="mt-2 text-2xl font-bold text-slate-900">Enquiry details</h2>
      <p className="mt-1 text-sm text-slate-500">Record ID: {id}</p>
    </div>

    {query.isLoading ? <div className="surface-card space-y-3 p-6"><div className="skeleton h-8 w-1/3" /><div className="skeleton h-20 w-full" /></div>
      : query.isError ? <div className="surface-card p-9 text-center"><AlertCircle className="mx-auto text-red-500" /><p className="mt-3 font-semibold">Unable to load this enquiry</p><p className="mt-1 text-sm text-slate-500">{getErrorMessage(query.error)}</p><button className="btn-secondary mt-4" onClick={() => query.refetch()}><RefreshCw size={15} /> Try again</button></div>
      : <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <InfoCard icon={UserRound} label="Customer" value={record?.customerName} />
          <InfoCard icon={Mail} label="Email" value={record?.customerEmail} />
          <InfoCard icon={Phone} label="Phone" value={record?.customerPhone} />
          <InfoCard icon={Home} label="Stay" value={record?.stayName} />
        </section>
        <section className="grid gap-5 xl:grid-cols-[1fr_320px]">
          <div className="surface-card p-5 sm:p-6">
            <h3 className="font-semibold text-slate-900">Enquiry information</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Detail label="Subject" value={record?.subject} />
              <Detail label="Website ID" value={record?.websiteId} />
              <Detail label="Stay ID" value={record?.stayId} />
              <Detail label="Guests" value={record?.numberOfGuests} icon={Users} />
              <Detail label="Check-in" value={record?.checkIn} icon={CalendarDays} />
              <Detail label="Check-out" value={record?.checkOut} icon={CalendarDays} />
              <Detail label="Created" value={dateTime(record?.createdAt)} />
              <Detail label="Last updated" value={dateTime(record?.updatedAt)} />
            </div>
            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Customer message</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{display(record?.message)}</p>
            </div>
          </div>
          <aside className="surface-card h-fit p-5 sm:p-6">
            <h3 className="font-semibold text-slate-900">Update enquiry status</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">This sends PATCH /api/admin/enquiries/{id} with the backend's UpdateEnquiryStatusRequest.</p>
            <label className="field-label mt-4">Status
              <select className="field-input" value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value)}>
                {ENQUIRY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <button className="btn-primary mt-4 w-full" disabled={mutation.isPending || selectedStatus === String(record?.status || "NEW")} onClick={() => mutation.mutate()}><Save size={16} />{mutation.isPending ? "Saving…" : "Save status"}</button>
            <p className="mt-3 text-xs text-slate-400">Allowed values: NEW, CONTACTED, INTERESTED, CONVERTED, CLOSED.</p>
          </aside>
        </section>
      </>}
  </div>;
}

function InfoCard({ icon: Icon, label, value }) {
  return <div className="surface-card p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon size={19} /></span><p className="mt-4 text-xs text-slate-400">{label}</p><p className="mt-1 break-words font-semibold text-slate-900">{display(value)}</p></div>;
}

function Detail({ label, value }) {
  return <div><p className="text-xs font-medium text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-medium text-slate-800">{display(value)}</p></div>;
}
