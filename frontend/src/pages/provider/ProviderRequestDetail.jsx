import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { requestAPI, providerAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import RequestMessages from "@/components/RequestMessages";
import { Spinner } from "@/components/ui";
import {
  formatCurrency,
  STATUS_LABELS,
  STATUS_COLORS,
  TASK_COLORS,
} from "@/utils/helpers";
import { CheckCircle, Upload, FileText, Download } from "lucide-react";

const TASK_STATUS_OPTIONS = ["todo", "in_progress", "completed", "blocked"];

export default function ProviderRequestDetail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [deliverableFile, setDeliverableFile] = useState(null);
  const [deliverableType, setDeliverableType] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["request", id],
    queryFn: () => requestAPI.getById(id).then((r) => r.data),
    refetchInterval: 20000,
  });

  const { data: docsData, refetch: refetchDocs } = useQuery({
    queryKey: ["request-docs", id],
    queryFn: () => requestAPI.getDocuments(id).then((r) => r.data),
  });

  const request = data?.data;
  const tasks = request?.tasks || [];
  const docs = docsData?.data || [];
  const clientDocs = docs.filter((d) => !d.isDeliverable);

  const updateTask = useMutation({
    mutationFn: ({ taskId, data }) => providerAPI.updateTask(taskId, data),
    onSuccess: () => {
      toast.success("Task updated");
      qc.invalidateQueries(["request", id]);
    },
    onError: () => toast.error("Failed to update task"),
  });

  const verifyDoc = useMutation({
    mutationFn: ({ docId, data }) => providerAPI.verifyDocument(docId, data),
    onSuccess: () => {
      toast.success("Document status updated");
      refetchDocs();
    },
    onError: () => toast.error("Failed to update document"),
  });

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (files) => setDeliverableFile(files[0]),
    maxFiles: 1,
  });

  const handleDeliverableUpload = async () => {
    if (!deliverableFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", deliverableFile);
      fd.append("docType", deliverableType || "Final Deliverable");
      await requestAPI.uploadDeliverable(id, fd);
      toast.success("Deliverable uploaded successfully");
      setDeliverableFile(null);
      refetchDocs();
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (isLoading)
    return (
      <MainLayout>
        <div className="flex justify-center py-32">
          <Spinner size="lg" />
        </div>
      </MainLayout>
    );
  if (!request)
    return (
      <MainLayout>
        <div className="page-container text-center py-20 text-gray-500">
          Request not found
        </div>
      </MainLayout>
    );

  return (
    <MainLayout>
      <div className="page-container space-y-6">
        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-xl font-bold text-gray-900">
                  {request.serviceId?.title}
                </h1>
                <span className={`badge ${STATUS_COLORS[request.status]}`}>
                  {STATUS_LABELS[request.status]}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {request.requestNumber} · Client:{" "}
                <span className="font-medium text-gray-700">
                  {request.userId?.businessName || request.userId?.name}
                </span>
              </p>
            </div>
            <p className="text-2xl font-bold text-primary-600">
              {formatCurrency(request.providerAmount || request.totalAmount)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary-500" />
              Task Checklist
            </h2>
            <div className="space-y-4">
              {tasks.map((task) => (
                <div key={task._id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="font-medium text-sm text-gray-900">
                      {task.title}
                    </p>
                    <span
                      className={`badge text-xs shrink-0 ${TASK_COLORS[task.status]}`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-xs text-gray-500 mb-3">
                      {task.description}
                    </p>
                  )}
                  <div className="flex gap-2 flex-wrap">
                    {TASK_STATUS_OPTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          updateTask.mutate({
                            taskId: task._id,
                            data: { status: s },
                          })
                        }
                        disabled={task.status === s || updateTask.isPending}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${task.status === s ? "bg-primary-600 text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-600"}`}
                      >
                        {s.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">
                  No tasks defined for this request.
                </p>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              Client Documents
            </h2>
            {clientDocs.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                No documents uploaded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {clientDocs.map((doc) => (
                  <div key={doc._id} className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {doc.docType}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {doc.fileName}
                          </p>
                        </div>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 hover:bg-gray-200 rounded-lg ml-2"
                      >
                        <Download className="w-3.5 h-3.5 text-gray-500" />
                      </a>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          verifyDoc.mutate({
                            docId: doc._id,
                            data: { verificationStatus: "verified" },
                          })
                        }
                        disabled={doc.verificationStatus === "verified"}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${doc.verificationStatus === "verified" ? "bg-emerald-100 text-emerald-700" : "bg-white border border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-emerald-600"}`}
                      >
                        ✓ Verify
                      </button>
                      <button
                        onClick={() =>
                          verifyDoc.mutate({
                            docId: doc._id,
                            data: {
                              verificationStatus: "re_upload_requested",
                              remarks: "Please re-upload a clearer version.",
                            },
                          })
                        }
                        disabled={
                          doc.verificationStatus === "re_upload_requested"
                        }
                        className="text-xs px-3 py-1.5 rounded-lg font-medium bg-white border border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600 transition-all"
                      >
                        ↩ Request Re-upload
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-500" />
            Upload Final Deliverable
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <input
                value={deliverableType}
                onChange={(e) => setDeliverableType(e.target.value)}
                placeholder="Document name (e.g. Filed GSTR-3B)"
                className="input-field mb-3"
              />
              <div
                {...getRootProps()}
                className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-300 hover:bg-emerald-50 transition-all"
              >
                <input {...getInputProps()} />
                <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  {deliverableFile
                    ? deliverableFile.name
                    : "Drop final document here"}
                </p>
              </div>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleDeliverableUpload}
                disabled={!deliverableFile || uploading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload & Notify Client
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <RequestMessages requestId={id} />
      </div>
    </MainLayout>
  );
}
