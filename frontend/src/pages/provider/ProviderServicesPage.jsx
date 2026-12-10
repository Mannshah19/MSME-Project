import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import toast from "react-hot-toast";
import { serviceAPI, categoryAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { Spinner, EmptyState } from "@/components/ui";
import { formatCurrency } from "@/utils/helpers";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  DollarSign,
  Settings,
  Plus,
  Trash2,
  Edit,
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

export default function ProviderServicesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const { data: catData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data),
  });

  const { data: myServices, isLoading } = useQuery({
    queryKey: ["provider-services"],
    queryFn: () => serviceAPI.getMine().then((r) => r.data),
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      requiredDocs: [{ docName: "", required: true }],
      taskTemplate: [{ title: "", order: 1 }],
      deliverables: [""],
    },
  });

  const {
    fields: docFields,
    append: addDoc,
    remove: removeDoc,
  } = useFieldArray({ control, name: "requiredDocs" });
  const {
    fields: taskFields,
    append: addTask,
    remove: removeTask,
  } = useFieldArray({ control, name: "taskTemplate" });
  const {
    fields: delivFields,
    append: addDeliv,
    remove: removeDeliv,
  } = useFieldArray({ control, name: "deliverables" });

  const pricingType = watch("pricingType");

  const resetServiceForm = () => reset({
    title: "",
    description: "",
    categoryId: "",
    pricingType: "",
    price: "",
    billingCycle: "monthly",
    turnaroundDays: "",
    requiredDocs: [{ docName: "", required: true }],
    taskTemplate: [{ title: "", order: 1 }],
    deliverables: [""],
  });

  const openEdit = (service) => {
    setEditingId(service._id);
    reset({
      title: service.title || "",
      description: service.description || "",
      categoryId: service.categoryId?._id || service.categoryId || "",
      pricingType: service.pricingType || "",
      price: service.price ?? "",
      billingCycle: service.billingCycle || "monthly",
      turnaroundDays: service.turnaroundDays ?? "",
      requiredDocs: service.requiredDocs?.length
        ? service.requiredDocs.map((doc) => ({
            docName: doc.docName || "",
            required: doc.required !== false,
          }))
        : [{ docName: "", required: true }],
      taskTemplate: service.taskTemplate?.length
        ? service.taskTemplate.map((task, index) => ({
            title: task.title || "",
            order: task.order || index + 1,
            description: task.description || "",
          }))
        : [{ title: "", order: 1 }],
      deliverables: service.deliverables?.length ? service.deliverables : [""],
    });
    setShowForm(true);
  };

  const createService = useMutation({
    mutationFn: (data) => {
      const cleanedData = {
        ...data,
        requiredDocs: (data.requiredDocs || []).filter((doc) => doc.docName?.trim()),
        taskTemplate: (data.taskTemplate || [])
          .filter((task) => task.title?.trim())
          .map((task, index) => ({ ...task, title: task.title.trim(), order: index + 1 })),
        deliverables: (data.deliverables || []).filter((item) => item?.trim()),
      };
      return editingId
        ? serviceAPI.update(editingId, cleanedData)
        : serviceAPI.create(cleanedData);
    },
    onSuccess: () => {
      toast.success(
        editingId
          ? "Service updated"
          : "Service created and submitted for approval",
      );
      qc.invalidateQueries({ queryKey: ["provider-services"] });
      setShowForm(false);
      setEditingId(null);
      resetServiceForm();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to save service"),
  });

  const deleteService = useMutation({
    mutationFn: serviceAPI.delete,
    onSuccess: () => {
      toast.success("Service removed");
      qc.invalidateQueries({ queryKey: ["provider-services"] });
    },
  });

  return (
    <DashboardLayout
      sidebar={<Sidebar links={sidebarLinks} title="Provider Panel" />}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="section-title">My Services</h1>
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingId(null);
              resetServiceForm();
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "Add Service"}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-5">
              {editingId ? "Edit Service" : "Create New Service"}
            </h2>
            <form
              onSubmit={handleSubmit(createService.mutate)}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Service Title
                  </label>
                  <input
                    {...register("title", { required: "Title is required" })}
                    placeholder="e.g. Monthly GST Filing (GSTR-1 & GSTR-3B)"
                    className="input-field"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.title.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Category
                  </label>
                  <select
                    {...register("categoryId", { required: true })}
                    className="input-field"
                  >
                    <option value="">Select category</option>
                    {catData?.data?.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Pricing Type
                  </label>
                  <select
                    {...register("pricingType", { required: true })}
                    className="input-field"
                  >
                    <option value="">Select type</option>
                    <option value="one_time">One-time</option>
                    <option value="recurring">Recurring</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Price (₹)
                  </label>
                  <input
                    {...register("price", {
                      required: true,
                      valueAsNumber: true,
                    })}
                    type="number"
                    placeholder="2999"
                    className="input-field"
                  />
                </div>
                {pricingType === "recurring" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Billing Cycle
                    </label>
                    <select
                      {...register("billingCycle")}
                      className="input-field"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="half_yearly">Half Yearly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Turnaround Days
                  </label>
                  <input
                    {...register("turnaroundDays", {
                      required: true,
                      valueAsNumber: true,
                    })}
                    type="number"
                    placeholder="3"
                    className="input-field"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    {...register("description", { required: true })}
                    rows={3}
                    placeholder="Describe what's included in this service..."
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">
                    Required Documents
                  </label>
                  <button
                    type="button"
                    onClick={() => addDoc({ docName: "", required: true })}
                    className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {docFields.map((field, i) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <input
                        {...register(`requiredDocs.${i}.docName`)}
                        placeholder="e.g. Sales Invoices"
                        className="input-field flex-1"
                      />
                      <label className="flex items-center gap-1 text-xs text-gray-600 whitespace-nowrap">
                        <input
                          type="checkbox"
                          {...register(`requiredDocs.${i}.required`)}
                          className="rounded"
                        />{" "}
                        Required
                      </label>
                      <button
                        type="button"
                        onClick={() => removeDoc(i)}
                        className="p-1.5 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">
                    Deliverables
                  </label>
                  <button
                    type="button"
                    onClick={() => addDeliv("")}
                    className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {delivFields.map((field, i) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <input
                        {...register(`deliverables.${i}`)}
                        placeholder="e.g. Filed GSTR-3B Acknowledgement"
                        className="input-field flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => removeDeliv(i)}
                        className="p-1.5 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">
                    Task Checklist Template
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      addTask({ title: "", order: taskFields.length + 1 })
                    }
                    className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {taskFields.map((field, i) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-5 shrink-0">
                        {i + 1}.
                      </span>
                      <input
                        {...register(`taskTemplate.${i}.title`)}
                        placeholder="e.g. Verify Sales Invoices"
                        className="input-field flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => removeTask(i)}
                        className="p-1.5 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={createService.isPending}
                className="btn-primary flex items-center gap-2"
              >
                {createService.isPending ? (
                  <Spinner size="sm" />
                ) : editingId ? (
                  "Update Service"
                ) : (
                  "Submit for Approval"
                )}
              </button>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : myServices?.data?.length === 0 ? (
          <EmptyState
            icon={PlusCircle}
            title="No services yet"
            description="Create your first service listing to start receiving client requests."
            action={
              <button onClick={() => setShowForm(true)} className="btn-primary">
                Create Service
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {myServices?.data?.map((service) => (
              <div
                key={service._id}
                className="card flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {service.title}
                    </h3>
                    <span
                      className={`badge text-xs ${service.approvalStatus === "approved" ? "badge-green" : service.approvalStatus === "rejected" ? "badge-red" : "badge-orange"}`}
                    >
                      {service.approvalStatus}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {service.categoryId?.name} ·{" "}
                    {service.pricingType === "recurring"
                      ? `${formatCurrency(service.price)}/${service.billingCycle}`
                      : formatCurrency(service.price)}{" "}
                    · {service.turnaroundDays}d
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEdit(service)}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <Edit className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => deleteService.mutate(service._id)}
                    className="p-2 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
