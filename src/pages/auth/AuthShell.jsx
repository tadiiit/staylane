import { Link } from "react-router-dom";
import { brand } from "../../config/brand";

export default function AuthShell({ title, description, children }) {
  return <section className="container-page grid min-h-[68vh] place-items-center py-12"><div className="surface-card w-full max-w-md p-6 sm:p-8"><Link to="/" className="text-sm font-semibold text-brand-700">{brand.name}</Link><h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">{title}</h1><p className="mt-2 text-sm leading-6 text-slate-500">{description}</p><div className="mt-7">{children}</div></div></section>;
}