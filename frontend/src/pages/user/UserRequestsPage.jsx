import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  LayoutDashboard,
  Bell,
  MessageSquare,
  Settings,
  CalendarDays,
  Search,
} from "lucide-react";
import { requestAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { EmptyState, Spinner } from "@/components/ui";
import {
  formatCurrency,
  formatDate,
  STATUS_LABELS,
  STATUS_COLORS,
} from "@/utils/helpers";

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

export default function UserRequestsPage() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["all-my-requests", status],
    queryFn: () =>
      requestAPI
        .getMyRequests({ limit: 100, status: status || undefined })
        .then((r) => r.data),
  });
  const requests = useMemo(
    () =>
      (data?.data || []).filter(
        (r) =>
          !search ||
          `${r.serviceId?.title} ${r.requestNumber}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [data, search],
  );

  return (
    <DashboardLayout sidebar={<Sidebar links={links} title="My Account" />}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-primary-600">Work history</p>
          <h1 className="text-2xl font-bold text-gray-900">
            All service requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track payments, documents, milestones and completed deliverables in
            one place.
          </p>
        </div>
        <div className="card flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search request or service"
              className="input-field pl-10"
            />
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input-field sm:w-52"
          >
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : requests.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={FileText}
              title="No matching requests"
              description="Your booked services will appear here."
              action={
                <Link to="/services" className="btn-primary">
                  Browse services
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <Link
                key={req._id}
                to={`/requests/${req._id}`}
                className="card flex flex-col gap-4 transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-900">
                    {req.serviceId?.title || "Service request"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {req.requestNumber} · Created {formatDate(req.createdAt)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <span className={`badge ${STATUS_COLORS[req.status]}`}>
                    {STATUS_LABELS[req.status] || req.status}
                  </span>
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(req.totalAmount)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
