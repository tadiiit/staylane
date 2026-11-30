import { Link } from "react-router-dom";
import { brand } from "../../config/brand";

export default function Footer() {
  return <footer className="mt-20 border-t border-slate-200 bg-white"><div className="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-900">{brand.name}</p><p className="mt-1 text-sm text-slate-500">{brand.tagline}</p></div><div className="flex gap-5 text-sm text-slate-500"><Link to="/features">Features</Link><Link to="/explore">Explore</Link><Link to="/login">Sign in</Link></div><p className="text-xs text-slate-400">© {new Date().getFullYear()} {brand.name}</p></div></footer>;
}