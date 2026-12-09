import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { serviceAPI, requestAPI, subscriptionAPI, paymentAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import { StarRating, Spinner, Avatar } from "@/components/ui";
import { formatCurrency, loadRazorpay } from "@/utils/helpers";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [booking, setBooking] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["service", id],
    queryFn: () => serviceAPI.getById(id).then((r) => r.data),
  });

  const service = data?.data;
  const provider = service?.providerId;

  const handleBook = async () => {
    if (!user) return navigate("/login");
    setBooking(true);
    try {
      let request = null;
      let subscriptionId = null;
      if (service.pricingType === "recurring") {
        const subRes = await subscriptionAPI.create({
          serviceId: service._id,
          providerId: provider._id,
          billingCycle: service.billingCycle,
        });
        subscriptionId = subRes.data.data._id;
      } else {
        const reqRes = await requestAPI.create({
          serviceId: service._id,
          providerId: provider._id,
        });
        request = reqRes.data.data;
      }

      const orderRes = await paymentAPI.createOrder(
        subscriptionId ? { subscriptionId } : { requestId: request._id },
      );
      const { orderId, subscriptionId: razorpaySubscriptionId, amount, currency, paymentId } = orderRes.data.data;

      const loaded = await loadRazorpay();
      if (!loaded) {
        toast.error("Payment gateway failed to load");
        return;
      }

      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        ...(razorpaySubscriptionId ? { subscription_id: razorpaySubscriptionId } : { amount, currency, order_id: orderId }),
        name: "VyaparSetu",
        description: service.title,
        handler: async (response) => {
          try {
            await paymentAPI.verify({ ...response, paymentId });
            toast.success(
              "Payment successful! Upload your documents to proceed.",
            );
            navigate(request ? `/requests/${request._id}` : "/dashboard");
          } catch {
            toast.error("Payment verification failed");
          }
        },
        modal: {
          ondismiss: () => toast.error("Payment was cancelled"),
        },
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: "#2563eb" },
      });
      rzp.on("payment.failed", (response) => {
        toast.error(response.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed");
    } finally {
      setBooking(false);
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
  if (!service)
    return (
      <MainLayout>
        <div className="page-container text-center py-20 text-gray-500">
          Service not found
        </div>
      </MainLayout>
    );

  return (
    <MainLayout>
      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              className="card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-start gap-3 mb-4">
                <span className="badge badge-blue">
                  {service.categoryId?.name}
                </span>
                <span
                  className={`badge ${service.pricingType === "recurring" ? "badge-purple" : "badge-green"}`}
                >
                  {service.pricingType === "recurring"
                    ? "Recurring"
                    : "One-time"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-3">
                {service.title}
              </h1>
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <StarRating
                  rating={service.ratingSummary?.average || 0}
                  count={service.ratingSummary?.count}
                  size="md"
                />
                <span className="flex items-center gap-1">
                  <ClockIcon className="w-4 h-4" />
                  {service.turnaroundDays} days turnaround
                </span>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {service.description}
              </p>
            </motion.div>

            {service.deliverables?.length > 0 && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-500" />
                  What You'll Receive
                </h2>
                <ul className="space-y-2">
                  {service.deliverables.map((d, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-gray-700"
                    >
                      <span className="w-2 h-2 bg-emerald-400 rounded-full shrink-0" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.requiredDocs?.length > 0 && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5 text-blue-500" />
                  Documents Required
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.requiredDocs.map((doc, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 p-3 bg-gray-50 rounded-xl"
                    >
                      <span
                        className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${doc.required ? "bg-red-400" : "bg-gray-300"}`}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {doc.docName}
                        </p>
                        {doc.description && (
                          <p className="text-xs text-gray-500">
                            {doc.description}
                          </p>
                        )}
                        {doc.required && (
                          <span className="text-xs text-red-500">Required</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {provider && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4">
                  About the Expert
                </h2>
                <div className="flex items-start gap-4">
                  <Avatar name={provider.displayName} size="lg" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {provider.displayName}
                      </h3>
                      {provider.verificationStatus === "verified" && (
                        <span className="badge badge-green text-xs">
                          <ShieldCheckIcon className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                      {provider.qualification} · {provider.yearsOfExperience}{" "}
                      years exp · {provider.city}
                    </p>
                    <StarRating
                      rating={provider.ratingSummary?.average || 0}
                      count={provider.ratingSummary?.count}
                    />
                    {provider.bio && (
                      <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                        {provider.bio}
                      </p>
                    )}
                    {provider.specialisations?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {provider.specialisations.map((s) => (
                          <span key={s} className="badge badge-gray">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <div className="text-center mb-6">
                <p className="text-3xl font-bold text-primary-600">
                  {formatCurrency(service.price)}
                </p>
                {service.pricingType === "recurring" && (
                  <p className="text-sm text-gray-500">
                    per {service.billingCycle}
                  </p>
                )}
              </div>
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Turnaround</span>
                  <span className="font-medium text-gray-800">
                    {service.turnaroundDays} business days
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Type</span>
                  <span className="font-medium text-gray-800 capitalize">
                    {service.pricingType.replace("_", " ")}
                  </span>
                </div>
                {service.pricingType === "recurring" && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Billing</span>
                    <span className="font-medium text-gray-800 capitalize">
                      {service.billingCycle}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={handleBook}
                disabled={booking || !user || user.role !== "user"}
                className="btn-primary w-full flex items-center justify-center gap-2 mb-3"
              >
                {booking ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <span>Book Now</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </>
                )}
              </button>
              {!user && (
                <p className="text-xs text-center text-gray-400">
                  Please{" "}
                  <a href="/login" className="text-primary-600 hover:underline">
                    login
                  </a>{" "}
                  to book this service
                </p>
              )}
              {user?.role === "provider" && (
                <p className="text-xs text-center text-gray-400">
                  Providers cannot book services
                </p>
              )}
              <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                  Secure payment via Razorpay. Money held in escrow until
                  service is completed.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
