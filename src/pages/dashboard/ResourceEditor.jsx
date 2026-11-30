import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, AlertCircle } from "lucide-react";
import { resourcesApi } from "../../api/resources.api";
import { toItems, getRecordId, getErrorMessage } from "../../utils/normalize";

const schemas = {
  stays: {
    singular: "stay", plural: "Stays", fields: [
      { name: "name", label: "Stay name", required: true },
      { name: "description", label: "Description", multiline: true },
      { name: "address", label: "Address", required: true },
      { name: "city", label: "City", required: true },
      { name: "country", label: "Country", required: true },
      { name: "pricePerNight", label: "Price per night", type: "number", required: true, min: 0, step: "0.01" },
      { name: "maxGuests", label: "Maximum guests", type: "number", required: true, min: 1, step: "1" }
    ]
  },
  services: {
    singular: "service", plural: "Services", fields: [
      { name: "name", label: "Service name", required: true },
      { name: "description", label: "Description", multiline: true },
      { name: "price", label: "Price", type: "number", required: true, min: 0, step: "0.01" },
      { name: "durationMinutes", label: "Duration (minutes)", type: "number", required: true, min: 1, step: "1" }
    ]
  },
  addons: {
    singular: "add-on", plural: "Add-ons", fields: [
      { name: "name", label: "Add-on name", required: true },
      { name: "description", label: "Description", multiline: true },
      { name: "price", label: "Price", type: "number", required: true, min: 0, step: "0.01" }
    ]
  }
};

function emptyForm(type) {
  return Object.fromEntries(schemas[type].fields.map((field) => [field.name, ""]));
}

function toPayload(type, form) {
  const payload = { ...form };
  for (const field of schemas[type].fields) {
    if (field.type === "number") payload[field.name] = field.step === "1" ? Number.parseInt(form[field.name], 10) : Number(form[field.name]);
    if (payload[field.name] === undefined) payload[field.name] = "";
  }
  return payload;
}

export default function ResourceEditor({ type, mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const schema = schemas[type];
  const isEdit = mode === "edit";
  const [form, setForm] = useState(() => emptyForm(type));
  const [validationError, setValidationError] = useState("");

  const listQuery = useQuery({
    queryKey: ["admin-resource", type],
    queryFn: async () => (await resourcesApi.list(type)).data,
    enabled: isEdit
  });
  const record = useMemo(() => toItems(listQuery.data).find((item) => String(getRecordId(item)) === String(id)), [listQuery.data, id]);

  useEffect(() => {
    if (!record) return;
    setForm(Object.fromEntries(schema.fields.map((field) => [field.name, record[field.name] ?? ""])));
  }, [record, schema.fields]);

  const mutation = useMutation({
    mutationFn: (payload) => isEdit ? resourcesApi.update(type, id, payload) : resourcesApi.create(type, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-resource", type] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
      navigate(`/dashboard/${type}`, { replace: true });
    }
  });

  function submit(event) {
    event.preventDefault(); setValidationError("");
    for (const field of schema.fields) {
      const value = form[field.name];
      if (field.required && (value === "" || value === null || value === undefined)) {
        setValidationError(`${field.label} is required.`); return;
      }
      if (field.type === "number" && (Number.isNaN(Number(value)) || Number(value) < field.min)) {
        setValidationError(`${field.label} must be ${field.min === 0 ? "zero or greater" : `at least ${field.min}`}.`); return;
      }
    }
    mutation.mutate(toPayload(type, form));
  }

  return <div className="mx-auto max-w-4xl space-y-6">
    <Link to={`/dashboard/${type}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-700"><ArrowLeft size={16}/> Back to {schema.plural}</Link>
    <div><p className="eyebrow">CATALOG MANAGEMENT</p><h2 className="mt-2 text-2xl font-bold text-slate-900">{isEdit ? "Edit" : "Create"} {schema.singular}</h2><p className="mt-2 text-sm leading-6 text-slate-500">Fields match the Spring Boot {isEdit ? "update" : "create"} request DTO. The backend controls the active status.</p></div>
    {isEdit && listQuery.isLoading && <div className="surface-card p-5 text-sm text-slate-500">Loading record…</div>}
    {isEdit && listQuery.isError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{getErrorMessage(listQuery.error)}</div>}
    {isEdit && listQuery.isSuccess && !record && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">No record with this ID was returned by the list endpoint.</div>}
    <form onSubmit={submit} className="surface-card p-5 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        {schema.fields.map((field) => <label key={field.name} className={`field-label ${field.multiline ? "sm:col-span-2" : ""}`}>{field.label}{field.multiline ? <textarea className="field-input min-h-28 resize-y" value={form[field.name]} onChange={e=>setForm(current=>({...current,[field.name]:e.target.value}))} /> : <input className="field-input" type={field.type || "text"} required={field.required} maxLength={field.maxLength} min={field.min} step={field.step} value={form[field.name]} onChange={e=>setForm(current=>({...current,[field.name]:e.target.value}))} />}</label>)}
      </div>
      {(validationError || mutation.isError) && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0"/>{validationError || getErrorMessage(mutation.error)}</div>}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end"><Link to={`/dashboard/${type}`} className="btn-secondary">Cancel</Link><button type="submit" disabled={mutation.isPending || (isEdit && (!record || listQuery.isLoading || listQuery.isError))} className="btn-primary"><Save size={16}/>{mutation.isPending ? "Saving…" : isEdit ? "Save changes" : `Create ${schema.singular}`}</button></div>
    </form>
  </div>;
}
