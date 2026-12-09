import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  ShieldCheck,
  LayoutDashboard,
  Bell,
  FileText,
  MessageSquare,
  Settings,
  ArrowRight,
} from "lucide-react";
import { delayedPaymentAPI, requestAPI, subscriptionAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui";
import { formatDate } from "@/utils/helpers";

const links = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/dashboard/requests", icon: FileText, label: "Requests" },
  { to: "/dashboard/passport", icon: ShieldCheck, label: "Business Passport" },
  {
    to: "/dashboard/subscriptions",
    icon: CalendarDays,
    label: "Subscriptions",
  },
  {
    to: "/dashboard/calendar",
    icon: CalendarDays,
    label: "Compliance Calendar",
  },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/complaints", icon: MessageSquare, label: "Complaints" },
  { to: "/profile", icon: Settings, label: "Profile Settings" },
];
const TODAY = new Date().getTime();

export default function ComplianceCalendarPage() {
  const { data: requests, isLoading: loadingRequests } = useQuery({
    queryKey: ["calendar-requests"],
    queryFn: () => requestAPI.getMyRequests({ limit: 100 }).then((r) => r.data),
  });
  const { data: subscriptions, isLoading: loadingSubscriptions } = useQuery({
    queryKey: ["calendar-subscriptions"],
    queryFn: () => subscriptionAPI.getMy().then((r) => r.data),
  });
  const { data: delayedPayments, isLoading: loadingPayments } = useQuery({
    queryKey: ["calendar-delayed-payments"],
    queryFn: () => delayedPaymentAPI.getMy().then((r) => r.data),
  });
  const items = [
    ...(requests?.data || [])
      .filter((r) => r.dueDate)
      .map((r) => ({
        id: r._id,
        date: r.dueDate,
        title: r.serviceId?.title || "Service request",
        detail: r.status,
        type: "Service deadline",
        href: `/requests/${r._id}`,
      })),
    ...(subscriptions?.data || [])
      .filter((s) => s.status === "active" && s.nextBillingDate)
      .map((s) => ({
        id: s._id,
        date: s.nextBillingDate,
        title: `${s.serviceId?.title || "Subscription"} renewal`,
        detail: `${s.billingCycle} plan`,
        type: "Subscription renewal",
        href: "/dashboard/subscriptions",
      })),
    ...(delayedPayments?.data || [])
      .filter((payment) => payment.status !== "paid" && payment.dueDate)
      .map((payment) => ({
        id: payment._id,
        date: payment.dueDate,
        title: `${payment.invoiceNumber || "Invoice"} · ${payment.buyerName}`,
        detail: payment.status === "overdue" ? "Payment overdue" : "Payment due",
        type: "Receivable reminder",
        href: "/dashboard/delayed-payments",
      })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));
  const overdueCount = items.filter((item) => new Date(item.date).getTime() < TODAY).length;
  const upcomingCount = items.length - overdueCount;
  return (
    <DashboardLayout sidebar={<Sidebar links={links} title="My Account" />}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-primary-600">
            Never miss a filing
          </p>
          <h1 className="text-2xl font-bold text-gray-900">
            Compliance calendar
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            One view for service deadlines, filing milestones and recurring
            renewals.
          </p>
        </div>
        {loadingRequests || loadingSubscriptions || loadingPayments ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : items.length === 0 ? (
          <div className="card py-12 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-gray-300" />
            <h2 className="mt-4 font-semibold text-gray-900">
              Your calendar is clear
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Book a service or start a recurring plan to see deadlines here.
            </p>
            <Link to="/services" className="btn-primary mt-5 inline-flex">
              Browse services
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="border border-[#e5ded3] bg-[#fffdf9] p-4"><p className="text-2xl font-bold text-[#04151f]">{items.length}</p><p className="text-xs text-[#75685d]">Tracked dates</p></div>
              <div className="border border-[#efd5c7] bg-[#fff8f4] p-4"><p className="text-2xl font-bold text-[#c44900]">{overdueCount}</p><p className="text-xs text-[#75685d]">Need attention</p></div>
              <div className="hidden border border-[#d8dfdc] bg-[#f6faf8] p-4 sm:block"><p className="text-2xl font-bold text-[#183a37]">{upcomingCount}</p><p className="text-xs text-[#75685d]">Upcoming</p></div>
            </div>
            {items.map((item) => (
              <Link
                key={`${item.id}-${item.date}`}
                to={item.href}
                className="card flex items-center gap-4 transition hover:shadow-md"
              >
                <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center ${new Date(item.date).getTime() < TODAY ? "bg-[#f8e4df] text-[#a94f30]" : "bg-[#f3e8d3] text-[#432534]"}`}>
                  <span className="text-xs font-bold uppercase">
                    {new Date(item.date).toLocaleString("en-IN", {
                      month: "short",
                    })}
                  </span>
                  <span className="text-xl font-black">
                    {new Date(item.date).getDate()}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-gray-900">{item.title}</p><span className="border border-[#e5ded3] px-2 py-0.5 text-[11px] text-[#75685d]">{item.type}</span></div>
                  <p className={`mt-1 text-xs capitalize ${new Date(item.date).getTime() < TODAY ? "text-[#a94f30]" : "text-gray-500"}`}>
                    {item.detail} · {formatDate(item.date)}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
