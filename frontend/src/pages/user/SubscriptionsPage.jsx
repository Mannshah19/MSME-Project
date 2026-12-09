import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  CalendarDays,
  ChevronRight,
  LayoutDashboard,
  Bell,
  FileText,
  MessageSquare,
  Settings,
  PauseCircle,
  PlayCircle,
} from "lucide-react";
import { subscriptionAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { EmptyState, Spinner } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/helpers";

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

export default function SubscriptionsPage() {
  const client = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["my-subscriptions"],
    queryFn: () => subscriptionAPI.getMy().then((r) => r.data),
  });
  const update = useMutation({
    mutationFn: ({ id, status }) => subscriptionAPI.updateStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["my-subscriptions"] });
      toast.success("Subscription updated");
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Could not update subscription"),
  });
  const subs = data?.data || [];
  return (
    <DashboardLayout sidebar={<Sidebar links={links} title="My Account" />}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-primary-600">
            Recurring compliance
          </p>
          <h1 className="text-2xl font-bold text-gray-900">
            Subscription manager
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            See upcoming renewals and pause or cancel plans without chasing
            anyone.
          </p>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : subs.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={CalendarDays}
              title="No subscriptions yet"
              description="Choose a recurring bookkeeping, GST or TDS plan to keep compliance on autopilot."
              action={
                <Link
                  to="/services?pricingType=recurring"
                  className="btn-primary"
                >
                  Find recurring plans
                </Link>
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {subs.map((sub) => (
              <div key={sub._id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {sub.serviceId?.title || "Recurring service"}
                    </p>
                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {sub.billingCycle} ·{" "}
                      {sub.providerId?.displayName || "Verified provider"}
                    </p>
                  </div>
                  <span
                    className={`badge ${sub.status === "active" ? "badge-green" : sub.status === "cancelled" ? "badge-red" : "badge-orange"}`}
                  >
                    {sub.status}
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-4">
                  <div>
                    <p className="text-xs text-gray-500">Plan amount</p>
                    <p className="mt-1 font-bold text-gray-900">
                      {formatCurrency(sub.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Next billing</p>
                    <p className="mt-1 font-bold text-gray-900">
                      {sub.nextBillingDate
                        ? formatDate(sub.nextBillingDate)
                        : "—"}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Link
                    to="/dashboard/calendar"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600"
                  >
                    View deadlines <ChevronRight className="h-4 w-4" />
                  </Link>
                  {sub.status === "active" ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          update.mutate({ id: sub._id, status: "paused" })
                        }
                        className="btn-ghost inline-flex items-center gap-2 text-sm"
                      >
                        <PauseCircle className="h-4 w-4" /> Pause
                      </button>
                      <button
                        onClick={() =>
                          update.mutate({ id: sub._id, status: "cancelled" })
                        }
                        className="btn-ghost text-sm text-red-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : sub.status === "paused" ? (
                    <button
                      onClick={() =>
                        update.mutate({ id: sub._id, status: "active" })
                      }
                      className="btn-ghost inline-flex items-center gap-2 text-sm"
                    >
                      <PlayCircle className="h-4 w-4" /> Resume
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
