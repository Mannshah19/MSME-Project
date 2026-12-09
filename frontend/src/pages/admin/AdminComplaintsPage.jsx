import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, EmptyState } from "@/components/ui";
import { formatDate, formatCurrency } from "@/utils/helpers";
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

const STATUS_COLORS = {
  open: "badge-red",
  under_review: "badge-orange",
  resolved: "badge-green",
  closed: "badge-gray",
};

export default function AdminComplaintsPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [resolution, setResolution] = useState("");
  const [refundAmount, setRefundAmount] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-complaints"],
    queryFn: () => adminAPI.getComplaints().then((r) => r.data),
  });

  const resolve = useMutation({
    mutationFn: ({ id, data }) => adminAPI.resolveComplaint(id, data),
    onSuccess: () => {
      toast.success("Complaint resolved");
      qc.invalidateQueries(["admin-complaints"]);
      setSelected(null);
      setResolution("");
      setRefundAmount("");
    },
    onError: () => toast.error("Failed to resolve"),
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <h1 className="section-title">Complaints & Disputes</h1>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : data?.data?.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No complaints"
            description="All client and provider disputes will appear here."
          />
        ) : (
          <div className="space-y-4">
            {data?.data?.map((complaint) => (
              <div key={complaint._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {complaint.subject}
                      </h3>
                      <span
                        className={`badge text-xs ${STATUS_COLORS[complaint.status]}`}
                      >
                        {complaint.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                      {complaint.description}
                    </p>
                    <p className="text-xs text-gray-400">
                      By:{" "}
                      <span className="font-medium text-gray-600">
                        {complaint.raisedBy?.name}
                      </span>{" "}
                      ({complaint.raisedBy?.email}) · Request:{" "}
                      {complaint.requestId?.requestNumber} ·
                      {formatDate(complaint.createdAt)}
                    </p>
                    {complaint.resolution && (
                      <div className="mt-2 p-2 bg-emerald-50 rounded-lg">
                        <p className="text-xs text-emerald-700">
                          <span className="font-medium">Resolution:</span>{" "}
                          {complaint.resolution}
                        </p>
                        {complaint.refundAmount > 0 && (
                          <p className="text-xs text-emerald-600 mt-0.5">
                            Refund: {formatCurrency(complaint.refundAmount)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  {complaint.status === "open" && (
                    <button
                      onClick={() => setSelected(complaint)}
                      className="btn-primary text-xs px-3 py-2 shrink-0"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="card max-w-md w-full mx-4">
              <h3 className="font-semibold text-gray-900 mb-1">
                Resolve Complaint
              </h3>
              <p className="text-sm text-gray-500 mb-4">"{selected.subject}"</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Resolution
                  </label>
                  <textarea
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    rows={3}
                    placeholder="Describe the resolution..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Refund Amount (₹){" "}
                    <span className="text-gray-400">optional</span>
                  </label>
                  <input
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    placeholder="0"
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex gap-3 justify-end mt-4">
                <button onClick={() => setSelected(null)} className="btn-ghost">
                  Cancel
                </button>
                <button
                  onClick={() =>
                    resolve.mutate({
                      id: selected._id,
                      data: {
                        resolution,
                        refundAmount: Number(refundAmount) || 0,
                      },
                    })
                  }
                  disabled={!resolution || resolve.isPending}
                  className="btn-primary flex items-center gap-2"
                >
                  {resolve.isPending ? (
                    <Spinner size="sm" />
                  ) : (
                    "Resolve & Notify"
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
