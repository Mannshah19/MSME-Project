import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, EmptyState } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/helpers";
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  Shield,
  MessageSquare,
  Tag,
  Check,
  X,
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

export default function AdminServicesPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("pending");
  const [pendingAction, setPendingAction] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-services", filter],
    queryFn: () =>
      adminAPI
        .getServices({ approvalStatus: filter, limit: 50 })
        .then((r) => r.data),
  });

  const approve = useMutation({
    mutationFn: ({ id, approvalStatus }) => {
      setPendingAction({ id, status: approvalStatus });
      return adminAPI.approveService(id, { approvalStatus });
    },
    onSuccess: () => {
      toast.success("Service status updated");
      qc.invalidateQueries(["admin-services"]);
    },
    onError: () => toast.error("Action failed"),
    onSettled: () => setPendingAction(null),
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="section-title">Service Approvals</h1>
          <div className="flex gap-2">
            {["pending", "approved", "rejected"].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium capitalize transition-all ${filter === s ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-primary-300"}`}
              >
                {s}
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
            icon={Tag}
            title={`No ${filter} services`}
            description="Services submitted by providers will appear here."
          />
        ) : (
          <div className="space-y-4">
            {data?.data?.map((service) => (
              <div key={service._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {service.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {service.categoryId?.name} ·{" "}
                      {formatCurrency(service.price)} · {service.turnaroundDays}
                      d turnaround
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      By: {service.providerId?.displayName} · Submitted{" "}
                      {formatDate(service.createdAt)}
                    </p>
                    {service.description && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                        {service.description}
                      </p>
                    )}
                  </div>
                  {filter === "pending" && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() =>
                          approve.mutate({
                            id: service._id,
                            approvalStatus: "approved",
                          })
                        }
                        disabled={approve.isPending}
                        className="flex items-center gap-1.5 text-xs px-3 py-2 bg-emerald-100 text-emerald-700 rounded-xl font-medium hover:bg-emerald-200 transition-colors disabled:opacity-60 disabled:cursor-wait"
                      >
                        {pendingAction?.id === service._id && pendingAction.status === "approved" ? <Spinner size="sm" /> : <Check className="w-3.5 h-3.5" />} {pendingAction?.id === service._id && pendingAction.status === "approved" ? "Approving" : "Approve"}
                      </button>
                      <button
                        onClick={() =>
                          approve.mutate({
                            id: service._id,
                            approvalStatus: "rejected",
                          })
                        }
                        disabled={approve.isPending}
                        className="flex items-center gap-1.5 text-xs px-3 py-2 bg-red-100 text-red-700 rounded-xl font-medium hover:bg-red-200 transition-colors disabled:opacity-60 disabled:cursor-wait"
                      >
                        {pendingAction?.id === service._id && pendingAction.status === "rejected" ? <Spinner size="sm" /> : <X className="w-3.5 h-3.5" />} {pendingAction?.id === service._id && pendingAction.status === "rejected" ? "Rejecting" : "Reject"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
