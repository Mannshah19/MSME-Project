import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { adminAPI, categoryAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, EmptyState } from "@/components/ui";
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  Shield,
  MessageSquare,
  Tag,
  Plus,
  Edit2,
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

const ICONS = ["📊", "📋", "🏢", "📁", "💼", "🔖", "📑", "🏛️"];

export default function AdminCategoriesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data),
  });

  const save = useMutation({
    mutationFn: (data) =>
      editingId
        ? adminAPI.updateCategory(editingId, data)
        : adminAPI.createCategory(data),
    onSuccess: () => {
      toast.success(editingId ? "Category updated" : "Category created");
      qc.invalidateQueries(["categories"]);
      setShowForm(false);
      setEditingId(null);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed"),
  });

  const startEdit = (cat) => {
    setEditingId(cat._id);
    setValue("name", cat.name);
    setValue("description", cat.description);
    setValue("icon", cat.icon);
    setShowForm(true);
  };

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Admin Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="section-title">Service Categories</h1>
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingId(null);
              reset();
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "Add Category"}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">
              {editingId ? "Edit Category" : "New Category"}
            </h2>
            <form
              onSubmit={handleSubmit(save.mutate)}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Name
                </label>
                <input
                  {...register("name", { required: true })}
                  placeholder="e.g. GST Services"
                  className="input-field"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">Required</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Icon (emoji)
                </label>
                <select {...register("icon")} className="input-field">
                  {ICONS.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  {...register("description")}
                  rows={2}
                  placeholder="Brief description..."
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={save.isPending}
                  className="btn-primary flex items-center gap-2"
                >
                  {save.isPending ? (
                    <Spinner size="sm" />
                  ) : editingId ? (
                    "Update"
                  ) : (
                    "Create Category"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : data?.data?.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="No categories"
            description="Create service categories to organize the marketplace."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data?.data?.map((cat) => (
              <div
                key={cat._id}
                className="card flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{cat.icon}</span>
                  <div>
                    <p className="font-semibold text-gray-900">{cat.name}</p>
                    {cat.description && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => startEdit(cat)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors shrink-0"
                >
                  <Edit2 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
