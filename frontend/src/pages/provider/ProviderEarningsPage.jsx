import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { providerAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { StatCard, Spinner, EmptyState } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/helpers";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  DollarSign,
  Settings,
  TrendingUp,
  Wallet,
  Percent,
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

export default function ProviderEarningsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["provider-earnings"],
    queryFn: () => providerAPI.getEarnings().then((r) => r.data),
  });

  const {
    payments = [],
    summary = {},
    withdrawableBalance = 0,
  } = data?.data || {};

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Provider Panel" />}
    >
      <div className="space-y-6">
        <h1 className="section-title">Earnings</h1>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Total Earned"
                value={formatCurrency(summary.totalEarned || 0)}
                icon={TrendingUp}
                color="green"
              />
              <StatCard
                label="Platform Commission"
                value={formatCurrency(summary.totalCommission || 0)}
                icon={Percent}
                color="orange"
              />
              <StatCard
                label="Withdrawable Balance"
                value={formatCurrency(withdrawableBalance)}
                icon={Wallet}
                color="purple"
              />
            </div>

            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-5">
                Payment History
              </h2>
              {payments.length === 0 ? (
                <EmptyState
                  icon={DollarSign}
                  title="No earnings yet"
                  description="Completed service payments will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {payments.map((p, i) => (
                    <motion.div
                      key={p._id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                    >
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {p.requestId?.requestNumber || "Subscription Payment"}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatDate(p.paidAt || p.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-600">
                          {formatCurrency(p.providerAmount)}
                        </p>
                        <p className="text-xs text-gray-400">
                          Commission: {formatCurrency(p.commissionAmount)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
