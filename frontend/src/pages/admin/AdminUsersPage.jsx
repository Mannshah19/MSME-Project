import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, EmptyState, Avatar } from "@/components/ui";
import { formatDate } from "@/utils/helpers";
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  Shield,
  MessageSquare,
  Tag,
  UserX,
  UserCheck,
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

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [roleFilter, setRoleFilter] = useState("user");
  const [pendingUserId, setPendingUserId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", roleFilter],
    queryFn: () =>
      adminAPI.getUsers({ role: roleFilter, limit: 50 }).then((r) => r.data),
  });

  const toggle = useMutation({
    mutationFn: (id) => {
      setPendingUserId(id);
      return adminAPI.toggleUser(id);
    },
    onSuccess: () => {
      toast.success("User status updated");
      qc.invalidateQueries(["admin-users"]);
    },
    onError: () => toast.error("Action failed"),
    onSettled: () => setPendingUserId(null),
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="section-title">User Management</h1>
          <div className="flex gap-2">
            {["user", "provider", "admin"].map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium capitalize transition-all ${roleFilter === r ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-primary-300"}`}
              >
                {r}s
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
            icon={Users}
            title={`No ${roleFilter}s found`}
            description="Registered users will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data?.data?.map((u) => (
              <div
                key={u._id}
                className="card flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} size="md" />
                  <div>
                    <p className="font-semibold text-gray-900">{u.name}</p>
                    <p className="text-sm text-gray-500">
                      {u.email} · {u.phone}
                    </p>
                    {u.businessName && (
                      <p className="text-xs text-gray-400">{u.businessName}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      Joined {formatDate(u.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`badge ${u.isActive ? "badge-green" : "badge-red"}`}
                  >
                    {u.isActive ? "Active" : "Suspended"}
                  </span>
                  {u.role !== "admin" && (
                    <button
                      onClick={() => toggle.mutate(u._id)}
                      disabled={toggle.isPending}
                      className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl font-medium transition-colors disabled:opacity-60 disabled:cursor-wait ${u.isActive ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"}`}
                    >
                      {pendingUserId === u._id ? <Spinner size="sm" /> : u.isActive ? (
                        <>
                          <UserX className="w-3.5 h-3.5" />
                          Suspend
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          Activate
                        </>
                      )}
                    </button>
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
