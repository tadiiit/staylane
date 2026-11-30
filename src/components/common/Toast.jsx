import { useEffect } from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onClose, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;
  const success = toast.type === "success";
  const Icon = success ? CheckCircle2 : XCircle;
  return (
    <div className="fixed right-4 top-4 z-[80] flex w-[min(420px,calc(100%-2rem))] items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl" role="status">
      <Icon className={success ? "mt-0.5 text-brand-600" : "mt-0.5 text-red-600"} size={20}/>
      <p className="flex-1 text-sm leading-6 text-slate-700">{toast.message}</p>
      <button onClick={onClose} aria-label="Dismiss notification" className="text-slate-400"><X size={17}/></button>
    </div>
  );
}
