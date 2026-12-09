import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { requestAPI, serviceAPI, subscriptionAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { StatCard, EmptyState, Spinner } from "@/components/ui";
import {
  formatCurrency,
  formatDate,
  STATUS_LABELS,
  STATUS_COLORS,
} from "@/utils/helpers";
import {
  FileText,
  CreditCard,
  Bell,
  RefreshCw,
  Plus,
  LayoutDashboard,
  Settings,
  MessageSquare,
  CalendarDays,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

const sidebarLinks = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/dashboard/requests", icon: FileText, label: "Requests" },
  { to: "/dashboard/passport", icon: ShieldCheck, label: "Business Passport" },
  { to: "/dashboard/subscriptions", icon: RefreshCw, label: "Subscriptions" },
  {
    to: "/dashboard/calendar",
    icon: CalendarDays,
    label: "Compliance Calendar",
  },
  {
    to: "/dashboard/delayed-payments",
    icon: AlertTriangle,
    label: "Delayed Payments",
  },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/complaints", icon: MessageSquare, label: "Complaints" },
  { to: "/profile", icon: Settings, label: "Profile Settings" },
];

export default function UserDashboard() {
  const { user } = useSelector((s) => s.auth);

  const { data: reqData, isLoading } = useQuery({
    queryKey: ["my-requests"],
    queryFn: () => requestAPI.getMyRequests({ limit: 5 }).then((r) => r.data),
  });

  const { data: subData } = useQuery({
    queryKey: ["my-subscriptions"],
    queryFn: () => subscriptionAPI.getMy().then((r) => r.data),
  });
  const { data: recommendationData } = useQuery({
    queryKey: ["recommended-services"],
    queryFn: () => serviceAPI.getRecommended().then((r) => r.data),
  });

  const activeRequests =
    reqData?.data?.filter(
      (r) => !["completed", "cancelled"].includes(r.status),
    ) || [];
  const completedRequests =
    reqData?.data?.filter((r) => r.status === "completed") || [];
  const activeSubs = subData?.data?.filter((s) => s.status === "active") || [];

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="My Account" />}
    >
      <div className="space-y-6">
        <motion.div
          className="border border-[#183a37] bg-[#04151f] p-6 text-white shadow-[0_16px_35px_rgba(4,21,31,.14)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="mb-1 text-xl font-bold">
            Welcome back, {user?.name?.split(" ")[0]}.
          </h1>
          <p className="text-sm text-[#d8dfdc]">
            Here is an overview of your compliance work.
          </p>
          <Link
            to="/services"
            className="mt-4 inline-flex items-center gap-2 bg-[#efd6ac] px-4 py-2 text-sm font-medium text-[#432534] transition-all hover:bg-[#f5e2c0]"
          >
            <Plus className="w-4 h-4" /> Book New Service
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Active Requests"
            value={activeRequests.length}
            icon={FileText}
            color="blue"
          />
          <StatCard
            label="Completed"
            value={completedRequests.length}
            icon={FileText}
            color="green"
          />
          <StatCard
            label="Active Subscriptions"
            value={activeSubs.length}
            icon={RefreshCw}
            color="purple"
          />
          <StatCard
            label="Total Spent"
            value={formatCurrency(
              reqData?.data?.reduce((s, r) => s + (r.totalAmount || 0), 0) || 0,
            )}
            icon={CreditCard}
            color="orange"
          />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[#04151f]">
              Recent Service Requests
            </h2>
            <Link
              to="/dashboard/requests"
              className="text-sm font-semibold text-[#c44900] hover:underline"
            >
              View all
            </Link>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : reqData?.data?.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No requests yet"
              description="Book your first compliance service to get started."
              action={
                <Link to="/services" className="btn-primary">
                  Browse Services
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {reqData?.data?.slice(0, 5).map((req) => (
                <Link
                  key={req._id}
                  to={`/requests/${req._id}`}
                  className="group flex items-center justify-between border-b border-[#d8dfdc] p-4 transition-colors hover:bg-[#f3e8d3]"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-[#04151f]">
                      {req.serviceId?.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#657276]">
                      {req.requestNumber} · {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <span className={`badge ${STATUS_COLORS[req.status]}`}>
                      {STATUS_LABELS[req.status]}
                    </span>
                    <span className="text-sm font-semibold text-[#432534]">
                      {formatCurrency(req.totalAmount)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {activeSubs.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-[#04151f]">
                Active Subscriptions
              </h2>
              <Link
                to="/dashboard/subscriptions"
                className="text-sm font-semibold text-[#c44900] hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="space-y-3">
              {activeSubs.map((sub) => (
                <div
                  key={sub._id}
                  className="flex items-center justify-between border-b border-[#d8dfdc] p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#04151f]">
                      {sub.serviceId?.title}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-[#657276]">
                      {sub.billingCycle} · Next:{" "}
                      {formatDate(sub.nextBillingDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#432534]">
                      {formatCurrency(sub.amount)}
                    </p>
                    <span className="badge badge-green text-xs">Active</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(recommendationData?.data || []).length > 0 && (
          <div className="card">
            <div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold text-[#04151f]">Useful next services</h2><p className="mt-1 text-xs text-[#657276]">Based on the business details in your profile.</p></div><Link to="/services" className="text-sm font-semibold text-[#c44900] hover:underline">Browse all</Link></div>
            <div className="grid gap-3 md:grid-cols-3">{recommendationData.data.slice(0, 3).map((service) => <Link key={service._id} to={`/services/${service._id}`} className="border border-[#e5ded3] bg-[#fffdf9] p-4 transition-colors hover:border-[#c44900] hover:bg-[#fdf6ef]"><p className="text-sm font-semibold text-[#183a37]">{service.title}</p><p className="mt-2 line-clamp-2 text-xs leading-5 text-[#75685d]">{service.description}</p><p className="mt-3 text-sm font-bold text-[#276543]">{formatCurrency(service.price)}</p></Link>)}</div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
