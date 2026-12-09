import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { providerAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui";
import { VERIFICATION_COLORS } from "@/utils/helpers";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  DollarSign,
  Settings,
  Upload,
  CheckCircle,
  AlertCircle,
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

const DOC_TYPES = [
  "ICAI Certificate",
  "GSTP Certificate",
  "Degree Certificate",
  "PAN Card",
  "Aadhaar Card",
  "Bank Details",
  "Profile Photo",
];

export default function ProviderProfilePage() {
  const qc = useQueryClient();
  const [uploadDocType, setUploadDocType] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["provider-me"],
    queryFn: () => providerAPI.getMe().then((r) => r.data),
  });

  const provider = data?.data;

  const { register, handleSubmit } = useForm({
    values: provider
      ? {
          displayName: provider.displayName,
          bio: provider.bio,
          yearsOfExperience: provider.yearsOfExperience,
          city: provider.city,
          state: provider.state,
          specialisations: provider.specialisations?.join(", "),
        }
      : {},
  });

  const updateProfile = useMutation({
    mutationFn: (data) =>
      providerAPI.update({
        ...data,
        specialisations: data.specialisations
          ?.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries(["provider-me"]);
    },
    onError: () => toast.error("Update failed"),
  });

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (files) => setUploadFile(files[0]),
    maxFiles: 1,
    accept: { "application/pdf": [], "image/*": [] },
  });

  const handleCredentialUpload = async () => {
    if (!uploadFile || !uploadDocType) {
      toast.error("Select document type and file");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("docType", uploadDocType);
      await providerAPI.uploadCredential(fd);
      toast.success("Document uploaded for verification");
      setUploadFile(null);
      setUploadDocType("");
      qc.invalidateQueries(["provider-me"]);
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (isLoading)
    return (
      <DashboardLayout
        sidebar={<Sidebar links={sidebarLinks} title="Provider Panel" />}
      >
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Provider Panel" />}
    >
      <div className="space-y-6">
        <div
          className={`rounded-2xl p-4 flex items-center gap-3 ${provider?.verificationStatus === "verified" ? "bg-emerald-50 border border-emerald-200" : provider?.verificationStatus === "rejected" ? "bg-red-50 border border-red-200" : "bg-orange-50 border border-orange-200"}`}
        >
          {provider?.verificationStatus === "verified" ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-orange-500 shrink-0" />
          )}
          <div>
            <p
              className={`font-medium text-sm ${provider?.verificationStatus === "verified" ? "text-emerald-800" : "text-orange-800"}`}
            >
              Profile Status:{" "}
              <span className="capitalize">{provider?.verificationStatus}</span>
            </p>
            {provider?.verificationRemarks && (
              <p className="text-xs text-gray-600 mt-0.5">
                {provider.verificationRemarks}
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5">
            Professional Profile
          </h2>
          <form
            onSubmit={handleSubmit(updateProfile.mutate)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Display Name
              </label>
              <input
                {...register("displayName", { required: true })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Years of Experience
              </label>
              <input
                {...register("yearsOfExperience")}
                type="number"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                City
              </label>
              <input
                {...register("city")}
                placeholder="Mumbai"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                State
              </label>
              <input
                {...register("state")}
                placeholder="Maharashtra"
                className="input-field"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Specialisations{" "}
                <span className="text-gray-400">(comma separated)</span>
              </label>
              <input
                {...register("specialisations")}
                placeholder="GST Filing, ITR, Bookkeeping"
                className="input-field"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Professional Bio
              </label>
              <textarea
                {...register("bio")}
                rows={4}
                placeholder="Describe your expertise and experience..."
                className="input-field"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="btn-primary flex items-center gap-2"
              >
                {updateProfile.isPending ? (
                  <Spinner size="sm" />
                ) : (
                  "Save Profile"
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-500" />
            Upload KYC & Credentials
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Document Type
              </label>
              <select
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value)}
                className="input-field"
              >
                <option value="">Select document type</option>
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                File
              </label>
              <div
                {...getRootProps()}
                className="border-2 border-dashed border-gray-200 rounded-xl p-3 text-center cursor-pointer hover:border-primary-300 transition-all"
              >
                <input {...getInputProps()} />
                <p className="text-sm text-gray-500">
                  {uploadFile ? uploadFile.name : "Click or drop file"}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={handleCredentialUpload}
            disabled={uploading || !uploadFile || !uploadDocType}
            className="btn-primary flex items-center gap-2"
          >
            {uploading ? (
              <Spinner size="sm" />
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Document
              </>
            )}
          </button>

          {provider?.documents?.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Uploaded Documents
              </h3>
              <div className="space-y-2">
                {provider.documents.map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {doc.docType}
                        </p>
                        <p className="text-xs text-gray-400">{doc.fileName}</p>
                      </div>
                    </div>
                    <span
                      className={`badge text-xs ${VERIFICATION_COLORS[doc.verificationStatus]}`}
                    >
                      {doc.verificationStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
