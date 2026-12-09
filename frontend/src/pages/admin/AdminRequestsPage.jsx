import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, EmptyState } from "@/components/ui";
import {
  formatCurrency,
  formatDate,
  STATUS_LABELS,
  STATUS_COLORS,
} from "@/utils/helpers";
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  Shield,
  MessageSquare,
  Tag,
} from "lucide-react";

const sidebarLinks = [
  { to: "/admin", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/admin/providers", icon: Shield, label: "Provider Verification" },
  { to: "/admin/services", icon: Tag, label: "Service Approvals" },
  { to: "/admin/requests", icon: FileText, label: "All Requests" },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/payments", icon: DollarSign, label: "Payments" },
  { to: "/admin/complaints", icon: MessageSquare, label: "Complaints" },
  { to: "/admin/categories", icon: Tag, label: "Categories" },
];

export default function AdminRequestsPage() {
  const [statusFilter, setStatusFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-requests", statusFilter],
    queryFn: () =>
      adminAPI
        .getRequests({ status: statusFilter || undefined, limit: 50 })
        .then((r) => r.data),
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="section-title">All Service Requests</h1>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : data?.data?.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No requests found"
            description="Service requests will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data?.data?.map((req) => (
              <div
                key={req._id}
                className="card flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {req.serviceId?.title}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {req.userId?.businessName || req.userId?.name} →{" "}
                    {req.providerId?.displayName || "Unassigned"}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {req.requestNumber} · {formatDate(req.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`badge ${STATUS_COLORS[req.status]}`}>
                    {STATUS_LABELS[req.status]}
                  </span>
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(req.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
