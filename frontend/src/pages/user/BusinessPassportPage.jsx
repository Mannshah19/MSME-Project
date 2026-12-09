import { Link } from "react-router-dom";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { BadgeCheck, CalendarDays, CheckCircle, Download, FileCheck2, FileText, LayoutDashboard, MessageSquare, Settings, ShieldCheck, WalletCards, AlertTriangle, RefreshCw, Bell } from "lucide-react";
import { delayedPaymentAPI, requestAPI, subscriptionAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui";
import { formatCurrency } from "@/utils/helpers";

const links = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/dashboard/passport", icon: ShieldCheck, label: "Business Passport" },
  { to: "/dashboard/requests", icon: FileText, label: "Requests" },
  { to: "/dashboard/subscriptions", icon: RefreshCw, label: "Subscriptions" },
  { to: "/dashboard/calendar", icon: CalendarDays, label: "Compliance Calendar" },
  { to: "/dashboard/delayed-payments", icon: AlertTriangle, label: "Delayed Payments" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/complaints", icon: MessageSquare, label: "Complaints" },
  { to: "/profile", icon: Settings, label: "Profile Settings" },
];
const TODAY = new Date().getTime();

export default function BusinessPassportPage() {
  const { user } = useSelector((state) => state.auth);
  const { data: requestData, isLoading: loadingRequests } = useQuery({ queryKey: ["passport-requests"], queryFn: () => requestAPI.getMyRequests({ limit: 100 }).then((response) => response.data) });
  const { data: subscriptionData, isLoading: loadingSubscriptions } = useQuery({ queryKey: ["passport-subscriptions"], queryFn: () => subscriptionAPI.getMy().then((response) => response.data) });
  const { data: paymentData, isLoading: loadingPayments } = useQuery({ queryKey: ["passport-payments"], queryFn: () => delayedPaymentAPI.getMy().then((response) => response.data) });
  const requests = requestData?.data || [];
  const subscriptions = subscriptionData?.data || [];
  const payments = paymentData?.data || [];
  const documentQueries = useQueries({ queries: requests.slice(0, 8).map((request) => ({ queryKey: ["passport-documents", request._id], queryFn: () => requestAPI.getDocuments(request._id).then((response) => response.data.data), staleTime: 60000 })) });
  const documentCount = documentQueries.reduce((count, query) => count + (query.data?.filter((document) => !document.isDeliverable && document.verificationStatus === "verified").length || 0), 0);
  const overdueAmount = payments.reduce((total, payment) => new Date(payment.dueDate).getTime() < TODAY && payment.status !== "paid" ? total + Math.max(0, Number(payment.amount || 0) - Number(payment.paidAmount || 0)) : total, 0);
  let score = 0;
  if (user?.businessName) score += 15;
  if (user?.businessType) score += 15;
  if (user?.gstin) score += 15;
  if (user?.udyamNumber) score += 15;
  if (requests.length) score += 10;
  if (requests.some((request) => request.status === "completed")) score += 10;
  if (documentCount) score += 15;
  if (!overdueAmount) score += 5;
  const loading = loadingRequests || loadingSubscriptions || loadingPayments;

  if (loading) return <DashboardLayout sidebar={<Sidebar links={links} title="My Account" />}><div className="flex justify-center py-32"><Spinner size="lg" /></div></DashboardLayout>;
  return <DashboardLayout sidebar={<Sidebar links={links} title="My Account" />}>
    <div className="space-y-6 print:bg-white">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-[#c44900]">One place to show your business is ready</p><h1 className="text-2xl font-bold text-[#04151f]">Business Recovery Passport</h1><p className="mt-1 max-w-2xl text-sm text-[#657276]">A practical evidence summary for compliance work, payment recovery and conversations with lenders or buyers.</p></div><button onClick={() => window.print()} className="btn-primary inline-flex items-center gap-2 print:hidden"><Download className="h-4 w-4" /> Save as PDF</button></div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <section className="border border-[#183a37] bg-[#04151f] p-6 text-white"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#efd6ac]">Private readiness view</p><h2 className="mt-3 text-xl font-semibold">{user?.businessName || user?.name}</h2><p className="mt-1 text-sm text-[#c8d8dc]">{user?.businessType ? user.businessType.replace("_", " ") : "Business structure not added"}</p></div><ShieldCheck className="h-8 w-8 text-[#efd6ac]" /></div><div className="mt-8 flex items-end gap-4"><p className="text-5xl font-bold text-[#efd6ac]">{score}</p><div className="pb-1"><p className="font-semibold">Readiness points</p><p className="text-xs text-[#c8d8dc]">Based on completed profile and workspace evidence</p></div></div><div className="mt-5 h-2 bg-[#183a37]"><div className="h-full bg-[#efd6ac]" style={{ width: `${score}%` }} /></div></section>
        <section className="border border-[#e5ded3] bg-[#fffdf9] p-6"><h2 className="font-semibold text-[#04151f]">What this covers</h2><div className="mt-4 space-y-3 text-sm text-[#4c5c52]"><p className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-[#397d58]" /> Business identity and registrations</p><p className="flex items-center gap-2"><FileCheck2 className="h-4 w-4 text-[#397d58]" /> Verified workspace documents</p><p className="flex items-center gap-2"><WalletCards className="h-4 w-4 text-[#397d58]" /> Payment recovery position</p><p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#397d58]" /> Upcoming work and renewals</p></div><p className="mt-5 border-t border-[#eee7dc] pt-4 text-xs leading-5 text-[#75685d]">This is an evidence checklist, not a credit score, legal opinion or approval promise.</p></section>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="card"><p className="text-xs text-[#75685d]">Completed requests</p><p className="mt-2 text-2xl font-bold text-[#183a37]">{requests.filter((request) => request.status === "completed").length}</p></div><div className="card"><p className="text-xs text-[#75685d]">Verified documents</p><p className="mt-2 text-2xl font-bold text-[#183a37]">{documentCount}</p></div><div className="card"><p className="text-xs text-[#75685d]">Active subscriptions</p><p className="mt-2 text-2xl font-bold text-[#183a37]">{subscriptions.filter((subscription) => subscription.status === "active").length}</p></div><div className="card"><p className="text-xs text-[#75685d]">Overdue balance</p><p className="mt-2 text-2xl font-bold text-[#c44900]">{formatCurrency(overdueAmount)}</p></div></div>
      <section className="card"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-[#04151f]">Complete your passport</h2><p className="mt-1 text-sm text-[#657276]">Small updates make the evidence more useful when you need support.</p></div><Link to="/profile" className="text-sm font-semibold text-[#c44900] hover:underline">Update profile</Link></div><div className="mt-5 grid gap-3 md:grid-cols-2">{[{ done: Boolean(user?.businessName), label: "Add your business name", href: "/profile" }, { done: Boolean(user?.businessType), label: "Choose your business structure", href: "/profile" }, { done: Boolean(user?.gstin), label: "Add GSTIN if registered", href: "/profile" }, { done: Boolean(user?.udyamNumber), label: "Add Udyam number if available", href: "/profile" }, { done: documentCount > 0, label: "Verify at least one workspace document", href: "/dashboard/requests" }, { done: !overdueAmount, label: "Review overdue invoices", href: "/dashboard/delayed-payments" }].map((item) => <Link key={item.label} to={item.href} className="flex items-center gap-3 border border-[#e5ded3] p-4 transition-colors hover:border-[#c44900]">{item.done ? <CheckCircle className="h-5 w-5 text-[#397d58]" /> : <AlertTriangle className="h-5 w-5 text-[#c44900]" />}<span className={`text-sm ${item.done ? "text-[#657276] line-through" : "font-medium text-[#183a37]"}`}>{item.label}</span></Link>)}</div></section>
      <div className="grid gap-4 md:grid-cols-2"><Link to="/dashboard/delayed-payments" className="card transition-colors hover:border-[#c44900]"><p className="text-sm font-semibold text-[#183a37]">Recover outstanding money</p><p className="mt-2 text-sm leading-6 text-[#657276]">Keep invoice dates, reminders and buyer evidence together before deciding whether to involve an expert.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#c44900]">Open payment tracker <WalletCards className="h-4 w-4" /></span></Link><Link to="/dashboard/calendar" className="card transition-colors hover:border-[#c44900]"><p className="text-sm font-semibold text-[#183a37]">Stay ahead of deadlines</p><p className="mt-2 text-sm leading-6 text-[#657276]">Review service deadlines, renewals and unpaid invoices in one calendar.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#c44900]">Open calendar <CalendarDays className="h-4 w-4" /></span></Link></div>
    </div>
  </DashboardLayout>;
}
