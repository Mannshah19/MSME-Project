import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { notificationAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import { Spinner, EmptyState } from "@/components/ui";
import { fromNow } from "@/utils/helpers";
import { Bell, CheckCheck } from "lucide-react";

const TYPE_COLORS = {
  request_update: "bg-blue-100 text-blue-600",
  document_verified: "bg-emerald-100 text-emerald-600",
  document_rejected: "bg-red-100 text-red-600",
  task_update: "bg-purple-100 text-purple-600",
  payment_success: "bg-green-100 text-green-600",
  subscription_renewal: "bg-orange-100 text-orange-600",
  provider_verified: "bg-emerald-100 text-emerald-600",
  new_request: "bg-blue-100 text-blue-600",
};

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationAPI.getMy().then((r) => r.data),
  });

  const markAll = useMutation({
    mutationFn: notificationAPI.markAllRead,
    onSuccess: () => qc.invalidateQueries(["notifications"]),
  });
  const markOne = useMutation({
    mutationFn: notificationAPI.markOneRead,
    onSuccess: () => qc.invalidateQueries(["notifications"]),
  });

  const notifications = data?.data || [];
  const unread = data?.unreadCount || 0;

  return (
    <MainLayout>
      <div className="page-container max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="section-title">Notifications</h1>
            {unread > 0 && (
              <p className="text-sm text-gray-500 mt-1">{unread} unread</p>
            )}
          </div>
          {unread > 0 && (
            <button
              onClick={() => markAll.mutate()}
              className="btn-ghost flex items-center gap-2 text-sm"
            >
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="Notifications about your requests and documents will appear here."
          />
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${n.isRead ? "bg-white border-gray-100" : "bg-blue-50 border-blue-100"}`}
                onClick={() => {
                  if (!n.isRead) markOne.mutate(n._id);
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${TYPE_COLORS[n.type] || "bg-gray-100 text-gray-500"}`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm font-medium ${n.isRead ? "text-gray-700" : "text-gray-900"}`}
                      >
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1.5">
                      {fromNow(n.createdAt)}
                    </p>
                    {n.link && (
                      <Link
                        to={n.link}
                        className="text-xs text-primary-600 hover:underline mt-1 inline-block"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View details →
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
