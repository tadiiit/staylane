import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, House, BriefcaseBusiness, Puzzle, CalendarDays,
  ClipboardList, MessageSquareText, KeyRound, Settings, LogOut, Menu, X
} from "lucide-react";
import { brand } from "../../config/brand";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/stays", label: "Stays", icon: House },
  { to: "/dashboard/services", label: "Services", icon: BriefcaseBusiness },
  { to: "/dashboard/addons", label: "Add-ons", icon: Puzzle },
  { to: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/dashboard/bookings", label: "Bookings", icon: ClipboardList },
  { to: "/dashboard/enquiries", label: "Enquiries", icon: MessageSquareText },
  { to: "/dashboard/api-management", label: "API Management", icon: KeyRound },
  { to: "/dashboard/settings", label: "Settings", icon: Settings, disabled: true }
];

function SidebarContent({ onNavigate }) {
  return <>
    <div className="flex h-[72px] items-center gap-3 border-b border-white/10 px-5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 text-brand-900"><House size={19}/></span>
      <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{brand.name}</p><p className="text-[11px] text-white/45">Management workspace</p></div>
    </div>
    <div className="px-3 pt-6">
      <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/35">Workspace</p>
      <nav className="space-y-1">
        {navItems.map(({to,label,icon:Icon,end,disabled}) => disabled ? (
          <div key={to} title="Coming in a later phase" className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/30">
            <Icon size={17}/><span className="flex-1">{label}</span><span className="text-[9px] uppercase tracking-wider">Soon</span>
          </div>
        ) : (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({isActive}) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? "bg-white/12 font-semibold text-white" : "text-white/65 hover:bg-white/7 hover:text-white"}`}>
            <Icon size={17}/>{label}
          </NavLink>
        ))}
      </nav>
    </div>
    <div className="mt-auto border-t border-white/10 p-4"><div className="rounded-xl bg-white/5 p-3"><p className="text-xs font-semibold text-white">Staylane workspace</p><p className="mt-1 text-[11px] leading-5 text-white/45">Manage your catalog, bookings, enquiries and backend API connections.</p></div></div>
  </>;
}

export default function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const active = navItems.find((item) => item.to === location.pathname || (item.to !== "/dashboard" && location.pathname.startsWith(`${item.to}/`)));
  const title = active?.label || "Dashboard";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f6f8f6]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[258px] flex-col bg-[#14251d] lg:flex"><SidebarContent/></aside>
      {drawerOpen && <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-slate-950/50" onClick={()=>setDrawerOpen(false)} aria-label="Close menu"/><aside className="relative flex h-full w-[min(290px,86vw)] flex-col bg-[#14251d] shadow-2xl"><div className="absolute right-3 top-5"><button onClick={()=>setDrawerOpen(false)} className="rounded-lg p-2 text-white/70"><X/></button></div><SidebarContent onNavigate={()=>setDrawerOpen(false)}/></aside></div>}
      <div className="min-h-screen lg:pl-[258px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3"><button onClick={()=>setDrawerOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open navigation"><Menu/></button><div><p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Workspace</p><h1 className="text-base font-semibold text-slate-900">{title}</h1></div></div>
          <div className="flex items-center gap-3"><span className="hidden text-right sm:block"><span className="block text-xs font-semibold text-slate-700">{user?.name || "Workspace user"}</span><span className="block text-[11px] text-slate-400">{user?.role || "Authenticated"}</span></span><div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">{(user?.name || user?.email || "U").charAt(0).toUpperCase()}</div><button onClick={handleLogout} className="hidden items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600 sm:flex"><LogOut size={16}/> Logout</button><button onClick={handleLogout} aria-label="Logout" className="rounded-lg p-2 text-slate-500 sm:hidden"><LogOut size={17}/></button></div>
        </header>
        <main className="p-4 sm:p-7"><Outlet/></main>
      </div>
    </div>
  );
}
