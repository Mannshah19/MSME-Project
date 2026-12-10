import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, Avatar, EmptyState } from "@/components/ui";
import { formatDate } from "@/utils/helpers";
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  Shield,
  MessageSquare,
  Tag,
  Download,
  X,
  Check,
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

export default function AdminProvidersPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("pending");
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-providers", statusFilter],
    queryFn: () =>
      adminAPI.getProviders({ status: statusFilter }).then((r) => r.data),
  });

  const verifyProvider = useMutation({
    mutationFn: ({ id, verificationStatus, verificationRemarks }) => {
      setPendingAction({ id, status: verificationStatus });
      return adminAPI.verifyProvider(id, { verificationStatus, verificationRemarks });
    },
    onSuccess: () => {
      toast.success("Provider status updated");
      qc.invalidateQueries(["admin-providers"]);
      setSelectedProvider(null);
      setRemarks("");
    },
    onError: () => toast.error("Action failed"),
    onSettled: () => setPendingAction(null),
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="section-title">Provider Verification</h1>
          <div className="flex gap-2">
            {["pending", "verified", "rejected", "suspended"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium capitalize transition-all ${statusFilter === s ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-primary-300"}`}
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
            icon={Shield}
            title={`No ${statusFilter} providers`}
            description="All providers in this category will appear here."
          />
        ) : (
          <div className="space-y-4">
            {data?.data?.map((provider) => (
              <div key={provider._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <Avatar name={provider.userId?.name} size="md" />
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {provider.displayName}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {provider.qualification} · {provider.userId?.email} ·{" "}
                        {provider.userId?.phone}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Applied {formatDate(provider.createdAt)} ·{" "}
                        {provider.city}, {provider.state}
                      </p>
                      {provider.regNumber && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          Reg No: {provider.regNumber}
                        </p>
                      )}
                      {provider.specialisations?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {provider.specialisations.map((s) => (
                            <span key={s} className="badge badge-gray text-xs">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {statusFilter === "pending" && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() =>
                          verifyProvider.mutate({
                            id: provider._id,
                            verificationStatus: "verified",
                          })
                        }
                        disabled={verifyProvider.isPending}
                        className="flex items-center gap-1.5 text-xs px-3 py-2 bg-emerald-100 text-emerald-700 rounded-xl font-medium hover:bg-emerald-200 transition-colors disabled:opacity-60 disabled:cursor-wait"
                      >
                        {pendingAction?.id === provider._id && pendingAction.status === "verified" ? <Spinner size="sm" /> : <Check className="w-3.5 h-3.5" />} {pendingAction?.id === provider._id && pendingAction.status === "verified" ? "Approving" : "Approve"}
                      </button>
                      <button
                        onClick={() => setSelectedProvider(provider)}
                        disabled={verifyProvider.isPending}
                        className="flex items-center gap-1.5 text-xs px-3 py-2 bg-red-100 text-red-700 rounded-xl font-medium hover:bg-red-200 transition-colors disabled:opacity-60 disabled:cursor-wait"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                  {statusFilter === "verified" && (
                    <button
                      onClick={() =>
                        verifyProvider.mutate({
                          id: provider._id,
                          verificationStatus: "suspended",
                          verificationRemarks: "Suspended by admin",
                        })
                      }
                      disabled={verifyProvider.isPending}
                      className="text-xs px-3 py-2 bg-orange-100 text-orange-700 rounded-xl font-medium hover:bg-orange-200 transition-colors shrink-0 disabled:opacity-60 disabled:cursor-wait"
                    >
                      Suspend
                    </button>
                  )}
                </div>

                {provider.documents?.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      Uploaded Documents
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {provider.documents.map((doc, i) => (
                        <a
                          key={i}
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          <Download className="w-3 h-3" /> {doc.docType}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {selectedProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="card max-w-md w-full mx-4">
              <h3 className="font-semibold text-gray-900 mb-2">
                Reject Provider
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Provide a reason for rejection. This will be sent to the
                provider.
              </p>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                placeholder="e.g. ICAI certificate not valid or unclear..."
                className="input-field mb-4"
              />
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setSelectedProvider(null)}
                  className="btn-ghost"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    verifyProvider.mutate({
                      id: selectedProvider._id,
                      verificationStatus: "rejected",
                      verificationRemarks: remarks,
                    })
                  }
                  disabled={!remarks || verifyProvider.isPending}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium px-5 py-2.5 rounded-xl transition-all flex items-center gap-2"
                >
                  {verifyProvider.isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    "Confirm Rejection"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
