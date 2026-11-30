import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Leaf } from "lucide-react";
import { brand } from "../../config/brand";

const links = [{ to: "/explore", label: "Explore" }, { to: "/features", label: "Features" }];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-900 text-white"><Leaf size={19} /></span>
          <span className="font-bold tracking-tight text-slate-900">{brand.name}</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => <NavLink key={link.to} to={link.to} className={({ isActive }) => `text-sm font-medium ${isActive ? "text-brand-700" : "text-slate-600 hover:text-brand-700"}`}>{link.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link className="btn-quiet" to="/login">Log in</Link>
          <Link className="btn-primary" to="/register">Get started</Link>
        </div>
        <button className="rounded-lg p-2 text-slate-700 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden"><div className="flex flex-col gap-4">{links.map((link) => <Link key={link.to} onClick={() => setOpen(false)} to={link.to} className="text-sm font-medium">{link.label}</Link>)}<Link to="/login" onClick={() => setOpen(false)} className="text-sm">Log in</Link><Link to="/register" onClick={() => setOpen(false)} className="btn-primary text-center">Get started</Link></div></div>}
    </header>
  );
}