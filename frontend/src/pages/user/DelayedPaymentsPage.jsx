import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  Trash2,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { delayedPaymentAPI } from "@/api";
import { DashboardLayout } from "@/components/layout";
import Sidebar from "@/components/layout/Sidebar";
import { EmptyState, Spinner } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/helpers";

const links = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/dashboard/requests", icon: FileText, label: "Requests" },
  { to: "/dashboard/passport", icon: ShieldCheck, label: "Business Passport" },
  {
    to: "/dashboard/subscriptions",
    icon: CalendarDays,
    label: "Subscriptions",
  },
  {
    to: "/dashboard/calendar",
    icon: CalendarDays,
    label: "Compliance Calendar",
  },
  {
    to: "/dashboard/delayed-payments",
    icon: AlertTriangle,
    label: "Delayed Payments",
  },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/complaints", icon: MessageSquare, label: "Complaints" },
  { to: "/profile", icon: Settings, label: "Profile Settings" },
];

const emptyForm = {
  buyerName: "",
  invoiceNumber: "",
  invoiceDate: "",
  dueDate: "",
  amount: "",
  paidAmount: "0",
  notes: "",
};
const emptyPayments = [];

export default function DelayedPaymentsPage() {
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const client = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["delayed-payments"],
    queryFn: () => delayedPaymentAPI.getMy().then((r) => r.data),
  });
  const create = useMutation({
    mutationFn: delayedPaymentAPI.create,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["delayed-payments"] });
      setForm(emptyForm);
      setShowForm(false);
      toast.success("Invoice added to your tracker");
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Could not save invoice"),
  });
  const remove = useMutation({
    mutationFn: delayedPaymentAPI.remove,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["delayed-payments"] });
      toast.success("Invoice removed");
    },
  });
  const payments = data?.data ?? emptyPayments;
  const summary = useMemo(
    () =>
      payments.reduce(
        (out, item) => {
          out.total += Number(item.amount || 0);
          out.paid += Number(item.paidAmount || 0);
          if (new Date(item.dueDate) < new Date() && item.status !== "paid")
            out.overdue +=
              Number(item.amount || 0) - Number(item.paidAmount || 0);
          return out;
        },
        { total: 0, paid: 0, overdue: 0 },
      ),
    [payments],
  );
  const set = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    create.mutate({
      ...form,
      amount: Number(form.amount),
      paidAmount: Number(form.paidAmount || 0),
    });
  };

  return (
    <DashboardLayout sidebar={<Sidebar links={links} title="My Account" />}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-primary-600">
              Cash-flow protection
            </p>
            <h1 className="text-2xl font-bold text-gray-900">
              Delayed payment tracker
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Track unpaid invoices, follow up before they become overdue, and
              keep evidence ready for MSME Samadhaan guidance.
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Add invoice
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="card">
            <p className="text-xs text-gray-500">Tracked invoices</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {payments.length}
            </p>
          </div>
          <div className="card">
            <p className="text-xs text-gray-500">Outstanding</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {formatCurrency(summary.total - summary.paid)}
            </p>
          </div>
          <div className="card">
            <p className="text-xs text-gray-500">Overdue balance</p>
            <p className="mt-2 text-2xl font-bold text-red-600">
              {formatCurrency(summary.overdue)}
            </p>
          </div>
        </div>
        {showForm && (
          <form onSubmit={submit} className="card grid gap-4 sm:grid-cols-2">
            <input
              required
              value={form.buyerName}
              onChange={set("buyerName")}
              placeholder="Buyer / customer name"
              className="input-field"
            />
            <input
              required
              value={form.invoiceNumber}
              onChange={set("invoiceNumber")}
              placeholder="Invoice number"
              className="input-field"
            />
            <label className="text-xs text-gray-500">
              Invoice date
              <input
                type="date"
                value={form.invoiceDate}
                onChange={set("invoiceDate")}
                className="input-field mt-1"
              />
            </label>
            <label className="text-xs text-gray-500">
              Due date
              <input
                required
                type="date"
                value={form.dueDate}
                onChange={set("dueDate")}
                className="input-field mt-1"
              />
            </label>
            <input
              required
              type="number"
              min="0"
              value={form.amount}
              onChange={set("amount")}
              placeholder="Invoice amount (₹)"
              className="input-field"
            />
            <input
              type="number"
              min="0"
              value={form.paidAmount}
              onChange={set("paidAmount")}
              placeholder="Paid amount (₹)"
              className="input-field"
            />
            <textarea
              value={form.notes}
              onChange={set("notes")}
              placeholder="Notes or follow-up details"
              className="input-field sm:col-span-2"
            />
            <div className="flex gap-3 sm:col-span-2">
              <button disabled={create.isPending} className="btn-primary">
                Save invoice
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : payments.length === 0 ? (
          <div className="card">
            <EmptyState
              icon={AlertTriangle}
              title="No delayed payments tracked"
              description="Add your first unpaid invoice to start monitoring due dates and outstanding money."
              action={
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-primary"
                >
                  Add invoice
                </button>
              }
            />
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((item) => {
              const overdue =
                new Date(item.dueDate) < new Date() && item.status !== "paid";
              return (
                <div
                  key={item._id}
                  className="card flex flex-col gap-4 sm:flex-row sm:items-center"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${overdue ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"}`}
                  >
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">
                      {item.buyerName}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.invoiceNumber} · Due {formatDate(item.dueDate)}{" "}
                      {overdue && (
                        <span className="font-semibold text-red-600">
                          · Overdue
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-bold text-gray-900">
                      {formatCurrency(item.amount - item.paidAmount)}
                    </p>
                    <p className="text-xs capitalize text-gray-500">
                      {item.status.replace("_", " ")}
                    </p>
                  </div>
                  <button
                    aria-label="Delete invoice"
                    onClick={() => remove.mutate(item._id)}
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <a
          href="https://ramp.msme.gov.in/ramp/RAMP-initiative/msme-samadhaan/msme-samadhaan"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:underline"
        >
          Learn about official MSME Samadhaan support{" "}
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </DashboardLayout>
  );
}
