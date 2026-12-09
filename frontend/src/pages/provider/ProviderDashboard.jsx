import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { providerAPI } from "@/api";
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
  LayoutDashboard,
  FileText,
  PlusCircle,
  DollarSign,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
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

export default function ProviderDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["provider-dashboard"],
    queryFn: () => providerAPI.getDashboard().then((r) => r.data),
  });

  const { data: reqData } = useQuery({
    queryKey: ["provider-requests", "recent"],
    queryFn: () => providerAPI.getRequests({ limit: 5 }).then((r) => r.data),
  });

  const dash = data?.data;

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Provider Panel" />}
    >
      <div className="space-y-6">
        {dash?.provider?.verificationStatus === "pending" && (
          <motion.div
            className="flex items-start gap-3 border border-[#efd6ac] bg-[#fff8e9] p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#c44900]" />
            <div>
              <p className="text-sm font-medium text-[#432534]">
                Profile verification pending
              </p>
              <p className="mt-0.5 text-xs text-[#657276]">
                Upload your credentials to start receiving client requests.
              </p>
              <Link
                to="/provider/profile"
                className="mt-1 inline-block text-xs font-medium text-[#c44900] hover:underline"
              >
                Complete profile →
              </Link>
            </div>
          </motion.div>
        )}

        <motion.div
          className="border border-[#183a37] bg-[#04151f] p-6 text-white shadow-[0_16px_35px_rgba(4,21,31,.14)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="mb-1 text-xl font-bold">Provider workspace</h1>
          <p className="text-sm text-[#d8dfdc]">
            Manage clients, tasks, and earnings from one place.
          </p>
          <Link
            to="/provider/services/new"
            className="mt-4 inline-flex items-center gap-2 bg-[#efd6ac] px-4 py-2 text-sm font-medium text-[#432534] transition-all hover:bg-[#f5e2c0]"
          >
            <PlusCircle className="w-4 h-4" /> Add New Service
          </Link>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Active Clients"
              value={dash?.activeRequests || 0}
              icon={FileText}
              color="blue"
            />
            <StatCard
              label="Pending Review"
              value={dash?.pendingRequests || 0}
              icon={Clock}
              color="orange"
            />
            <StatCard
              label="Completed"
              value={dash?.completedRequests || 0}
              icon={CheckCircle}
              color="green"
            />
            <StatCard
              label="Total Earned"
              value={formatCurrency(dash?.earnings?.total || 0)}
              icon={DollarSign}
              color="purple"
            />
          </div>
        )}

        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[#04151f]">
              Recent Client Requests
            </h2>
            <Link
              to="/provider/requests"
              className="text-sm font-semibold text-[#c44900] hover:underline"
            >
              View all
            </Link>
          </div>
          {reqData?.data?.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No requests yet"
              description="Once your profile is verified, clients can book your services."
            />
          ) : (
            <div className="space-y-3">
              {reqData?.data?.map((req) => (
                <Link
                  key={req._id}
                  to={`/provider/requests/${req._id}`}
                  className="flex items-center justify-between border-b border-[#d8dfdc] p-4 transition-colors hover:bg-[#f3e8d3]"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-[#04151f]">
                      {req.serviceId?.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#657276]">
                      {req.userId?.businessName || req.userId?.name} ·{" "}
                      {formatDate(req.createdAt)}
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
      </div>
    </DashboardLayout>
  );
}
