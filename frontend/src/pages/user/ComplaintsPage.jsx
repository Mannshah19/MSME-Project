import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { complaintAPI, requestAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import { Spinner, EmptyState } from "@/components/ui";
import { formatDate } from "@/utils/helpers";
import { MessageSquare, Plus, X } from "lucide-react";

const STATUS_COLORS = {
  open: "badge-red",
  under_review: "badge-orange",
  resolved: "badge-green",
  closed: "badge-gray",
};

export default function ComplaintsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const { data, isLoading } = useQuery({
    queryKey: ["my-complaints"],
    queryFn: () => complaintAPI.getMy().then((r) => r.data),
  });

  const { data: reqData } = useQuery({
    queryKey: ["my-requests-for-complaint"],
    queryFn: () => requestAPI.getMyRequests({ limit: 50 }).then((r) => r.data),
    enabled: showForm,
  });

  const raise = useMutation({
    mutationFn: complaintAPI.raise,
    onSuccess: () => {
      toast.success("Complaint raised. Our team will review it shortly.");
      qc.invalidateQueries(["my-complaints"]);
      setShowForm(false);
      reset();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to raise complaint"),
  });

  return (
    <MainLayout>
      <div className="page-container max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="section-title">Complaints & Disputes</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex items-center gap-2"
          >
            {showForm ? (
              <>
                <X className="w-4 h-4" />
                Cancel
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Raise Complaint
              </>
            )}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-5">
              Raise a Complaint
            </h2>
            <form onSubmit={handleSubmit(raise.mutate)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Related Request
                </label>
                <select
                  {...register("requestId", {
                    required: "Please select a request",
                  })}
                  className="input-field"
                >
                  <option value="">Select request</option>
                  {reqData?.data?.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.requestNumber} — {r.serviceId?.title}
                    </option>
                  ))}
                </select>
                {errors.requestId && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.requestId.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Subject
                </label>
                <input
                  {...register("subject", { required: "Subject is required" })}
                  placeholder="Brief description of the issue"
                  className="input-field"
                />
                {errors.subject && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.subject.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  {...register("description", {
                    required: "Please describe the issue",
                  })}
                  rows={4}
                  placeholder="Provide full details of your complaint..."
                  className="input-field"
                />
                {errors.description && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.description.message}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={raise.isPending}
                className="btn-primary flex items-center gap-2"
              >
                {raise.isPending ? <Spinner size="sm" /> : "Submit Complaint"}
              </button>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : data?.data?.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No complaints"
            description="Any disputes you raise will appear here."
          />
        ) : (
          <div className="space-y-4">
            {data?.data?.map((c) => (
              <div key={c._id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {c.subject}
                      </h3>
                      <span
                        className={`badge text-xs ${STATUS_COLORS[c.status]}`}
                      >
                        {c.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                      {c.description}
                    </p>
                    <p className="text-xs text-gray-400">
                      Request: {c.requestId?.requestNumber} ·{" "}
                      {formatDate(c.createdAt)}
                    </p>
                    {c.resolution && (
                      <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                        <p className="text-xs font-medium text-emerald-700 mb-0.5">
                          Resolution
                        </p>
                        <p className="text-sm text-emerald-800">
                          {c.resolution}
                        </p>
                        {c.refundAmount > 0 && (
                          <p className="text-xs text-emerald-600 mt-1">
                            Refund issued: ₹{c.refundAmount}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
