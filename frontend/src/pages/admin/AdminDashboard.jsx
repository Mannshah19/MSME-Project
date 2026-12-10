import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { adminAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { StatCard, Spinner, Avatar } from "@/components/ui";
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
  TrendingUp,
  CheckCircle,
  AlertCircle,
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

export default function AdminDashboard() {
  const qc = useQueryClient();
  const [pendingProviderId, setPendingProviderId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => adminAPI.getDashboard().then((r) => r.data),
  });

  const { data: pendingProviders } = useQuery({
    queryKey: ["admin-providers", "pending"],
    queryFn: () =>
      adminAPI
        .getProviders({ status: "pending", limit: 5 })
        .then((r) => r.data),
  });

  const verifyProvider = useMutation({
    mutationFn: ({ id, data }) => {
      setPendingProviderId(id);
      return adminAPI.verifyProvider(id, data);
    },
    onSuccess: () => {
      toast.success("Provider status updated");
      qc.invalidateQueries(["admin-providers"]);
      qc.invalidateQueries(["admin-dashboard"]);
    },
    onError: () => toast.error("Action failed"),
    onSettled: () => setPendingProviderId(null),
  });

  const dash = data?.data;

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <motion.div
          className="border border-[#183a37] bg-[#04151f] p-6 text-white shadow-[0_16px_35px_rgba(4,21,31,.14)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="mb-1 text-xl font-bold">Admin workspace</h1>
          <p className="text-sm text-[#d8dfdc]">
            Platform overview and management.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Users"
              value={dash?.totalUsers?.toLocaleString() || 0}
              icon={Users}
              color="blue"
            />
            <StatCard
              label="Verified Providers"
              value={dash?.totalProviders || 0}
              icon={Shield}
              color="green"
            />
            <StatCard
              label="Active Requests"
              value={dash?.activeRequests || 0}
              icon={FileText}
              color="orange"
            />
            <StatCard
              label="Platform Revenue"
              value={formatCurrency(dash?.gmv?.commission || 0)}
              icon={DollarSign}
              color="purple"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <StatCard
            label="GMV (Total)"
            value={formatCurrency(dash?.gmv?.total || 0)}
            icon={TrendingUp}
            color="blue"
          />
          <StatCard
            label="Active Subscriptions"
            value={dash?.activeSubscriptions || 0}
            icon={CheckCircle}
            color="green"
          />
          <StatCard
            label="Pending Verifications"
            value={dash?.pendingVerifications || 0}
            icon={AlertCircle}
            color="orange"
          />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[#04151f]">
              Pending Provider Verifications
            </h2>
            <Link
              to="/admin/providers"
              className="text-sm font-semibold text-[#c44900] hover:underline"
            >
              View all
            </Link>
          </div>
          {pendingProviders?.data?.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              No pending verifications
            </p>
          ) : (
            <div className="space-y-3">
              {pendingProviders?.data?.map((provider) => (
                <div
                  key={provider._id}
                  className="flex items-center justify-between border-b border-[#d8dfdc] p-4"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={provider.userId?.name} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-[#04151f]">
                        {provider.displayName}
                      </p>
                      <p className="text-xs text-[#657276]">
                        {provider.qualification} · {provider.userId?.email}
                      </p>
                      <p className="text-xs text-[#879395]">
                        Applied {formatDate(provider.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        verifyProvider.mutate({
                          id: provider._id,
                          data: { verificationStatus: "verified" },
                        })
                      }
                      disabled={verifyProvider.isPending}
                      className="bg-[#dce9e7] px-3 py-1.5 text-xs font-medium text-[#183a37] transition-colors hover:bg-[#b8d0cb] disabled:cursor-wait disabled:opacity-60"
                    >
                      {pendingProviderId === provider._id ? "Approving..." : "✓ Approve"}
                    </button>
                    <button
                      onClick={() =>
                        verifyProvider.mutate({
                          id: provider._id,
                          data: {
                            verificationStatus: "rejected",
                            verificationRemarks: "Credentials not sufficient",
                          },
                        })
                      }
                      disabled={verifyProvider.isPending}
                      className="bg-[#f3e0d7] px-3 py-1.5 text-xs font-medium text-[#c44900] transition-colors hover:bg-[#efd6ac] disabled:cursor-wait disabled:opacity-60"
                    >
                      {pendingProviderId === provider._id ? "Rejecting..." : "✗ Reject"}
                    </button>
                    <Link
                      to={`/admin/providers/${provider._id}`}
                      className="bg-[#eef4f3] px-3 py-1.5 text-xs font-medium text-[#432534] transition-colors hover:bg-[#d8dfdc]"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[#04151f]">
              Recent Service Requests
            </h2>
            <Link
              to="/admin/requests"
              className="text-sm font-semibold text-[#c44900] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {dash?.recentRequests?.map((req) => (
              <div
                key={req._id}
                className="flex items-center justify-between border-b border-[#d8dfdc] p-4"
              >
                <div>
                  <p className="text-sm font-medium text-[#04151f]">
                    {req.serviceId?.title}
                  </p>
                  <p className="text-xs text-[#657276]">
                    {req.userId?.businessName || req.userId?.name} ·{" "}
                    {formatDate(req.createdAt)}
                  </p>
                </div>
                <span className={`badge ${STATUS_COLORS[req.status]}`}>
                  {STATUS_LABELS[req.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
