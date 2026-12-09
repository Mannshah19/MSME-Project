import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  LayoutDashboard,
  Bell,
  FileText,
  MessageSquare,
  Settings,
  ArrowRight,
} from "lucide-react";
import { requestAPI, subscriptionAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui";
import { formatDate } from "@/utils/helpers";

const links = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/dashboard/requests", icon: FileText, label: "Requests" },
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

export default function ComplianceCalendarPage() {
  const { data: requests, isLoading: loadingRequests } = useQuery({
    queryKey: ["calendar-requests"],
    queryFn: () => requestAPI.getMyRequests({ limit: 100 }).then((r) => r.data),
  });
  const { data: subscriptions, isLoading: loadingSubscriptions } = useQuery({
    queryKey: ["calendar-subscriptions"],
    queryFn: () => subscriptionAPI.getMy().then((r) => r.data),
  });
  const items = [
    ...(requests?.data || [])
      .filter((r) => r.dueDate)
      .map((r) => ({
        id: r._id,
        date: r.dueDate,
        title: r.serviceId?.title || "Service request",
        detail: r.status,
        href: `/requests/${r._id}`,
      })),
    ...(subscriptions?.data || [])
      .filter((s) => s.status === "active" && s.nextBillingDate)
      .map((s) => ({
        id: s._id,
        date: s.nextBillingDate,
        title: `${s.serviceId?.title || "Subscription"} renewal`,
        detail: `${s.billingCycle} plan`,
        href: "/dashboard/subscriptions",
      })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));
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
        {loadingRequests || loadingSubscriptions ? (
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
          <div className="space-y-3">
            {items.map((item) => (
              <Link
                key={`${item.id}-${item.date}`}
                to={item.href}
                className="card flex items-center gap-4 transition hover:shadow-md"
              >
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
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
                  <p className="font-semibold text-gray-900">{item.title}</p>
                  <p className="mt-1 text-xs capitalize text-gray-500">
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
