import { CalendarDays, ClipboardList, House, KeyRound, MessageSquareText, Puzzle } from "lucide-react";
import FeatureCard from "../../components/common/FeatureCard";

const items = [
  [House,"Stays","Create and maintain stay listings, details and pricing."],
  [Puzzle,"Services","Manage bookable services offered by your business."],
  [KeyRound,"Add-ons","Offer optional extras alongside relevant bookings."],
  [CalendarDays,"Calendar","Review availability and manage blocked dates."],
  [ClipboardList,"Bookings","Bring booking records and manual workflows together."],
  [MessageSquareText,"Enquiries","Review customer requests and track their status."]
];

export default function Explore() {
  return <section className="container-page py-16 sm:py-20"><p className="eyebrow">EXPLORE THE PLATFORM</p><h1 className="section-title mt-4 max-w-3xl">Every essential booking workflow, connected.</h1><p className="mt-5 max-w-2xl leading-7 text-slate-600">Explore the modules designed to help each store owner manage their own booking operation. Features are connected to the existing backend as its API contracts are confirmed.</p><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(([icon,title,description],i)=><FeatureCard key={title} icon={icon} title={title} description={description} number={`0${i+1}`} />)}</div><div className="surface-card mt-6 p-6 sm:p-8"><h2 className="text-xl font-semibold">API management</h2><p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">Keep the connection to your existing backend configurable. Each owner's API key lifecycle and connection settings will be integrated only through confirmed backend endpoints.</p></div></section>;
}