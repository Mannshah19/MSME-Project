import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  paid: "badge-green",
  pending: "badge-orange",
  failed: "badge-red",
  refunded: "badge-gray",
};

export default function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: () => adminAPI.getPayments().then((r) => r.data),
  });

  const payoutMutation = useMutation({
    mutationFn: ({ id, payoutStatus }) =>
      adminAPI.updatePayoutStatus(id, payoutStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
      toast.success("Payout status updated");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Could not update payout"),
  });

  const payments = data?.data || [];
  const totalGMV = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
  const totalCommission = payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.commissionAmount, 0);

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <h1 className="section-title">Payments</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card">
            <p className="text-sm text-gray-500 mb-1">Total GMV</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(totalGMV)}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 mb-1">Platform Revenue</p>
            <p className="text-2xl font-bold text-emerald-600">
              {formatCurrency(totalCommission)}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 mb-1">Total Transactions</p>
            <p className="text-2xl font-bold text-gray-900">
              {payments.filter((p) => p.status === "paid").length}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : payments.length === 0 ? (
          <EmptyState
            icon={DollarSign}
            title="No payments yet"
            description="All platform transactions will appear here."
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    User
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    Provider
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    Commission
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase">
                    Payout
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((p) => (
                  <tr
                    key={p._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-2">
                      <p className="font-medium text-gray-900">
                        {p.userId?.name}
                      </p>
                      <p className="text-xs text-gray-400">{p.userId?.email}</p>
                    </td>
                    <td className="py-3 px-2 text-gray-600">
                      {p.providerId?.displayName || "—"}
                    </td>
                    <td className="py-3 px-2 font-semibold text-gray-900">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="py-3 px-2 text-emerald-600">
                      {formatCurrency(p.commissionAmount)}
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`badge text-xs ${STATUS_COLORS[p.status]}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-gray-500">
                      {formatDate(p.paidAt || p.createdAt)}
                    </td>
                    <td className="py-3 px-2">
                      <select
                        value={p.payoutStatus || "pending"}
                        onChange={(event) =>
                          payoutMutation.mutate({
                            id: p._id,
                            payoutStatus: event.target.value,
                          })
                        }
                        disabled={p.status !== "paid" || payoutMutation.isPending}
                        className="input py-1.5 text-xs"
                      >
                        <option value="pending">Pending</option>
                        <option value="processed">Processed</option>
                        <option value="failed">Failed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
