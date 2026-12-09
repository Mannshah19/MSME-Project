import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { providerAPI } from "@/api";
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
  FileText,
  PlusCircle,
  DollarSign,
  Settings,
} from "lucide-react";

const sidebarLinks = [
  {
    to: "/provider/dashboard",
    icon: LayoutDashboard,
    label: "Overview",
    end: true,
  },
  { to: "/provider/requests", icon: FileText, label: "Client Requests" },
  { to: "/provider/services", icon: PlusCircle, label: "My Services" },
  { to: "/provider/earnings", icon: DollarSign, label: "Earnings" },
  { to: "/provider/profile", icon: Settings, label: "Profile & KYC" },
];

const STATUS_FILTERS = [
  "all",
  "payment_done",
  "documents_uploaded",
  "under_review",
  "filing_in_progress",
  "completed",
  "cancelled",
];

export default function ProviderRequestsPage() {
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["provider-requests", statusFilter],
    queryFn: () =>
      providerAPI
        .getRequests({
          status: statusFilter === "all" ? undefined : statusFilter,
          limit: 50,
        })
        .then((r) => r.data),
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Provider Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="section-title">Client Requests</h1>
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium capitalize transition-all ${statusFilter === s ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-primary-300"}`}
              >
                {s === "all" ? "All" : STATUS_LABELS[s] || s}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : data?.data?.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No requests found"
            description="Client requests matching this filter will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data?.data?.map((req) => (
              <Link
                key={req._id}
                to={`/provider/requests/${req._id}`}
                className="card flex items-center justify-between gap-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {req.serviceId?.title}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {req.userId?.businessName || req.userId?.name} ·{" "}
                    {req.requestNumber} · {formatDate(req.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`badge ${STATUS_COLORS[req.status]}`}>
                    {STATUS_LABELS[req.status]}
                  </span>
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(req.providerAmount || req.totalAmount)}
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
