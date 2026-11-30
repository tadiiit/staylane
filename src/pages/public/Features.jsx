import { ArrowUpRight, CalendarCheck, ChartNoAxesCombined, LockKeyhole, Workflow } from "lucide-react";
import FeatureCard from "../../components/common/FeatureCard";

const items = [
  [Workflow,"Connected operations","A consistent workspace for stays, services, add-ons and customer activity."],
  [CalendarCheck,"Availability visibility","A calendar-led view of dates, reservations and availability changes."],
  [LockKeyhole,"Store-level access","The platform is designed around tenant isolation and owner-specific access."],
  [ChartNoAxesCombined,"Operational insight","A dashboard foundation ready to show metrics supported by real API data."]
];

export default function Features() {
  return <section className="container-page py-16 sm:py-20"><p className="eyebrow">PLATFORM FEATURES</p><h1 className="section-title mt-4 max-w-3xl">A flexible foundation for a better booking experience.</h1><p className="mt-5 max-w-2xl leading-7 text-slate-600">A modular frontend architecture makes it possible to expand the platform as your backend capabilities grow.</p><div className="mt-10 grid gap-4 sm:grid-cols-2">{items.map(([icon,title,description],i)=><FeatureCard key={title} icon={icon} title={title} description={description} number={`0${i+1}`} />)}</div><div className="mt-10 rounded-3xl bg-brand-50 p-7 sm:p-10"><div className="flex items-start gap-4"><span className="rounded-xl bg-white p-3 text-brand-700 shadow-sm"><ArrowUpRight /></span><div><h2 className="text-xl font-semibold">Designed to evolve with your business</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">Branding, API origins and feature modules are kept separate so the company name, deployment environment and future modules can be changed without rebuilding the entire interface.</p></div></div></div></section>;
}