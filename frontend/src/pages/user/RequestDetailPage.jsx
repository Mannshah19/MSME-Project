import { useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { requestAPI, reviewAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import RequestMessages from "@/components/RequestMessages";
import { Spinner, Avatar, StarRating } from "@/components/ui";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  STATUS_LABELS,
  STATUS_COLORS,
  TASK_COLORS,
  VERIFICATION_COLORS,
} from "@/utils/helpers";
import {
  Upload,
  CheckCircle,
  FileText,
  Download,
  Star,
  AlertCircle,
} from "lucide-react";

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useSelector((s) => s.auth);
  const qc = useQueryClient();
  const [uploadFiles, setUploadFiles] = useState([]);
  const [docTypes, setDocTypes] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["request", id],
    queryFn: () => requestAPI.getById(id).then((r) => r.data),
    refetchInterval: 15000,
  });

  const { data: docsData, refetch: refetchDocs } = useQuery({
    queryKey: ["request-docs", id],
    queryFn: () => requestAPI.getDocuments(id).then((r) => r.data),
  });

  const request = data?.data;
  const tasks = request?.tasks || [];
  const docs = docsData?.data || [];
  const clientDocs = docs.filter((d) => !d.isDeliverable);
  const deliverables = docs.filter((d) => d.isDeliverable);

  const onDrop = useCallback((accepted) => {
    setUploadFiles(accepted);
    setDocTypes(accepted.map((f) => f.name.replace(/\.[^/.]+$/, "")));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [],
      "image/*": [],
      "application/vnd.ms-excel": [],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [],
    },
    maxFiles: 10,
  });

  const handleUpload = async () => {
    if (!uploadFiles.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      uploadFiles.forEach((f) => fd.append("files", f));
      docTypes.forEach((t) => fd.append("docTypes", t));
      await requestAPI.uploadDocuments(id, fd);
      toast.success(`${uploadFiles.length} document(s) uploaded successfully`);
      setUploadFiles([]);
      refetchDocs();
      qc.invalidateQueries(["request", id]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submitReview = useMutation({
    mutationFn: () => reviewAPI.submit({ requestId: id, rating, comment }),
    onSuccess: () => {
      toast.success("Review submitted!");
      setShowReview(false);
      qc.invalidateQueries(["request", id]);
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to submit review"),
  });

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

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
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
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
                {request.requestNumber} · Created{" "}
                {formatDate(request.createdAt)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary-600">
                {formatCurrency(request.totalAmount)}
              </p>
              {request.dueDate && (
                <p className="text-xs text-gray-500 mt-1">
                  Due: {formatDate(request.dueDate)}
                </p>
              )}
            </div>
          </div>

          {tasks.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600 font-medium">Task Progress</span>
                <span className="text-gray-500">
                  {completedTasks}/{tasks.length} completed
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {tasks.length > 0 && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-primary-500" />
                  Task Timeline
                </h2>
                <div className="space-y-4">
                  {tasks.map((task, i) => (
                    <div key={task._id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${task.status === "completed" ? "bg-emerald-100 text-emerald-700" : task.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500"}`}
                        >
                          {task.status === "completed" ? "✓" : i + 1}
                        </div>
                        {i < tasks.length - 1 && (
                          <div className="w-0.5 h-full bg-gray-100 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <p
                            className={`font-medium text-sm ${task.status === "completed" ? "text-gray-500 line-through" : "text-gray-900"}`}
                          >
                            {task.title}
                          </p>
                          <span
                            className={`badge text-xs ${TASK_COLORS[task.status]}`}
                          >
                            {task.status.replace("_", " ")}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-xs text-gray-500 mt-1">
                            {task.description}
                          </p>
                        )}
                        {task.notes && (
                          <p className="text-xs text-blue-600 mt-1 bg-blue-50 px-2 py-1 rounded-lg">
                            Note: {task.notes}
                          </p>
                        )}
                        {task.completedAt && (
                          <p className="text-xs text-gray-400 mt-1">
                            Completed {formatDateTime(task.completedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {user?.role === "user" &&
              !["completed", "cancelled"].includes(request.status) && (
                <div className="card">
                  <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-blue-500" />
                    {clientDocs.some((doc) => doc.verificationStatus === "re_upload_requested")
                      ? "Replace Requested Documents"
                      : "Upload Documents"}
                  </h2>
                {clientDocs.some((doc) => doc.verificationStatus === "re_upload_requested") && (
                  <div className="mb-4 border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
                    One or more documents need attention. Upload a clearer or corrected version below.
                  </div>
                )}
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragActive ? "border-primary-500 bg-primary-50" : "border-gray-200 hover:border-primary-300 hover:bg-gray-50"}`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700">
                      {isDragActive
                        ? "Drop files here..."
                        : "Drag & drop files or click to browse"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PDF, Excel, Images up to 10MB each
                    </p>
                  </div>
                  {uploadFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {uploadFiles.map((f, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                        >
                          <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700 truncate">
                              {f.name}
                            </p>
                            <input
                              value={docTypes[i] || ""}
                              onChange={(e) => {
                                const d = [...docTypes];
                                d[i] = e.target.value;
                                setDocTypes(d);
                              }}
                              placeholder="Document type (e.g. Sales Invoice)"
                              className="text-xs input-field mt-1 py-1"
                            />
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={handleUpload}
                        disabled={uploading}
                        className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
                      >
                        {uploading ? (
                          <Spinner size="sm" />
                        ) : (
                          <>
                            <Upload className="w-4 h-4" />
                            Upload {uploadFiles.length} File(s)
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

            {clientDocs.length > 0 && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4">
                  Document Vault
                </h2>
                <div className="space-y-3">
                  {clientDocs.map((doc) => (
                    <div
                      key={doc._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="flex items-center gap-3 min-w-0">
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
                      <div className="flex items-center gap-2 ml-3">
                        <span
                          className={`badge text-xs ${VERIFICATION_COLORS[doc.verificationStatus]}`}
                        >
                          {doc.verificationStatus.replace("_", " ")}
                        </span>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-gray-500" />
                        </a>
                      </div>
                      {doc.remarks && (
                        <p className="mt-2 border-l-2 border-orange-300 pl-3 text-xs text-orange-700">
                          {doc.remarks}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <RequestMessages requestId={id} />

            {deliverables.length > 0 && (
              <div className="card border-emerald-200 bg-emerald-50">
                <h2 className="font-semibold text-emerald-800 mb-4 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Final Deliverables
                </h2>
                <div className="space-y-3">
                  {deliverables.map((doc) => (
                    <div
                      key={doc._id}
                      className="flex items-center justify-between p-3 bg-white rounded-xl border border-emerald-100"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-emerald-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {doc.docType}
                          </p>
                          <p className="text-xs text-gray-400">
                            {doc.fileName}
                          </p>
                        </div>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {request.status === "completed" && user?.role === "user" && (
              <div className="card">
                {showReview ? (
                  <div>
                    <h2 className="font-semibold text-gray-900 mb-4">
                      Rate this Service
                    </h2>
                    <div className="flex gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          onClick={() => setRating(s)}
                          className={`w-10 h-10 rounded-xl text-lg transition-all ${s <= rating ? "bg-yellow-400 text-white" : "bg-gray-100 text-gray-400 hover:bg-yellow-100"}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience..."
                      rows={3}
                      className="input-field mb-3"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => submitReview.mutate()}
                        disabled={submitReview.isPending}
                        className="btn-primary flex items-center gap-2"
                      >
                        {submitReview.isPending ? (
                          <Spinner size="sm" />
                        ) : (
                          "Submit Review"
                        )}
                      </button>
                      <button
                        onClick={() => setShowReview(false)}
                        className="btn-ghost"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        Service Completed!
                      </p>
                      <p className="text-sm text-gray-500">
                        How was your experience?
                      </p>
                    </div>
                    <button
                      onClick={() => setShowReview(true)}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Star className="w-4 h-4" /> Write Review
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            {request.providerId && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Assigned Expert
                </h3>
                <div className="flex items-center gap-3">
                  <Avatar name={request.providerId.displayName} size="md" />
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      {request.providerId.displayName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {request.providerId.qualification}
                    </p>
                    <StarRating
                      rating={request.providerId.ratingSummary?.average || 0}
                    />
                  </div>
                </div>
              </div>
            )}

            {request.serviceId?.requiredDocs?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Required Documents
                </h3>
                <div className="space-y-2">
                  {request.serviceId.requiredDocs.map((doc, i) => {
                    const uploaded = clientDocs.find((d) =>
                      d.docType
                        ?.toLowerCase()
                        .includes(doc.docName?.toLowerCase()),
                    );
                    return (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        {uploaded ? (
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-orange-400 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1"><span className={uploaded ? "text-gray-500 line-through" : "text-gray-700"}>{doc.docName}</span>{uploaded?.remarks && <p className="mt-1 text-xs text-[#a94f30]">{uploaded.remarks}</p>}</div>
                        {uploaded && <span className={`badge text-xs ${VERIFICATION_COLORS[uploaded.verificationStatus]}`}>{uploaded.verificationStatus.replace("_", " ")}</span>}
                        {doc.required && !uploaded && (
                          <span className="badge badge-red text-xs">
                            Required
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
