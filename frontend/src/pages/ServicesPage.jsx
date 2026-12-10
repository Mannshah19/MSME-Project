import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Tilt from "react-parallax-tilt";
import { serviceAPI, categoryAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import { StarRating, Spinner } from "@/components/ui";
import { formatCurrency, truncate } from "@/utils/helpers";
import {
  Search,
  SlidersHorizontal,
  X,
  Clock,
  CheckCircle,
  ArrowRight,
  Briefcase,
} from "lucide-react";

const FALLBACK_SERVICES = [
  {
    title: "Monthly GST Return Filing",
    description: "GSTR-1 and GSTR-3B filing with reconciliation support.",
    price: 1499,
    turnaroundDays: 3,
    pricingType: "one_time",
    deliverables: [
      "Return filing acknowledgement",
      "Basic reconciliation review",
    ],
  },
  {
    title: "Monthly Bookkeeping",
    description: "Clean books, monthly reports and a clear view of cash flow.",
    price: 2999,
    turnaroundDays: 7,
    pricingType: "recurring",
    billingCycle: "monthly",
    deliverables: ["Monthly books", "Cash-flow summary"],
  },
  {
    title: "Income Tax Return Filing",
    description: "Business ITR preparation with review by a tax professional.",
    price: 1999,
    turnaroundDays: 5,
    pricingType: "one_time",
    deliverables: ["ITR preparation", "Filing acknowledgement"],
  },
  {
    title: "Udyam Registration Guidance",
    description:
      "Assistance with the free official Udyam registration process.",
    price: 0,
    turnaroundDays: 2,
    pricingType: "one_time",
    deliverables: ["Application guidance", "Certificate download help"],
  },
  {
    title: "FSSAI Licence Assistance",
    description:
      "Understand the licence category and prepare the required documents.",
    price: 2499,
    turnaroundDays: 7,
    pricingType: "one_time",
    deliverables: ["Document checklist", "Application support"],
  },
  {
    title: "ROC Annual Compliance",
    description:
      "Annual company compliance support with a clear filing checklist.",
    price: 4999,
    turnaroundDays: 10,
    pricingType: "recurring",
    billingCycle: "yearly",
    deliverables: ["Compliance checklist", "Filing status updates"],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};
const stagger = { show: { transition: { staggerChildren: 0.07 } } };

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    category: searchParams.get("category") || "",
    providerId: searchParams.get("providerId") || "",
    pricingType: searchParams.get("pricingType") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: searchParams.get("sort") || "-createdAt",
    page: Number(searchParams.get("page") || 1),
  };

  const setFilter = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val);
    else p.delete(key);
    p.set("page", 1);
    setSearchParams(p);
  };

  const { data: catData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data),
    retry: false,
  });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["services", filters, search],
    queryFn: () =>
      serviceAPI.getAll({ ...filters, search }).then((r) => r.data),
    retry: false,
  });

  const activeCount = [
    filters.category,
    filters.providerId,
    filters.pricingType,
    filters.minPrice,
    filters.maxPrice,
  ].filter(Boolean).length;
  const liveServices = data?.data || [];
  const showingFallback = !filters.providerId && (isError || (!isLoading && liveServices.length === 0));
  const services = showingFallback ? FALLBACK_SERVICES : liveServices;

  return (
    <MainLayout>
      <section className="relative overflow-hidden border-b border-[#183a37] bg-[#04151f] py-16 text-white">
        <div className="hero-grid absolute inset-0 opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="mb-2 font-serif text-4xl font-normal tracking-tight sm:text-5xl">
              Find the right service for your business.
            </h1>
            <p className="mb-8 max-w-2xl text-[#c8d8dc]">
              Browse practical GST, tax, registration and bookkeeping support
              from professionals who understand small businesses.
            </p>
            <div className="flex gap-3 max-w-2xl">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search GST filing, bookkeeping, ITR..."
                  className="w-full rounded-2xl border-0 bg-[#fffdf8] py-3.5 pl-11 pr-4 text-sm text-[#04151f] shadow-[0_12px_30px_rgba(0,0,0,.12)] focus:outline-none focus:ring-2 focus:ring-[#efd6ac]"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-semibold transition-all ${showFilters ? "border-[#e5b75e] bg-[#e5b75e] text-[#183b35]" : "border-white/20 text-white hover:border-[#e5b75e] hover:bg-white/10"}`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeCount > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#c44900] text-xs font-bold text-white">
                    {activeCount}
                  </span>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="card mb-6 overflow-hidden p-5"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#75685d]">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilter("category", e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="">All Categories</option>
                    {catData?.data?.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#75685d]">
                    Type
                  </label>
                  <select
                    value={filters.pricingType}
                    onChange={(e) => setFilter("pricingType", e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="one_time">One-time</option>
                    <option value="recurring">Recurring</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#75685d]">
                    Min Price (₹)
                  </label>
                  <input
                    type="number"
                    value={filters.minPrice}
                    onChange={(e) => setFilter("minPrice", e.target.value)}
                    placeholder="0"
                    className="input-field text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#75685d]">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    value={filters.maxPrice}
                    onChange={(e) => setFilter("maxPrice", e.target.value)}
                    placeholder="50000"
                    className="input-field text-sm"
                  />
                </div>
              </div>
              {activeCount > 0 && (
                <button
                  onClick={() => setSearchParams({})}
                  className="mt-3 flex items-center gap-1 text-sm font-medium text-[#a94f30] hover:text-[#8f4028]"
                >
                  <X className="w-3.5 h-3.5" /> Clear all filters
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between mb-6">
          <p className="text-sm font-medium text-[#75685d]">
            {isLoading ? (
              "Loading..."
            ) : (
              <>
                <span className="font-bold text-[#183b35]">
                  {showingFallback ? services.length : data?.total || 0}
                </span>{" "}
                services found
              </>
            )}
          </p>
          <select
            value={filters.sort}
            onChange={(e) => setFilter("sort", e.target.value)}
            className="rounded-xl border border-[#e5ded3] bg-[#fffdf9] px-3 py-2 text-sm text-[#4c5c52] focus:outline-none focus:ring-2 focus:ring-[#397d58]"
          >
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-ratingSummary.average">Top Rated</option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Spinner size="lg" />
            <p className="text-gray-400 text-sm">
              Finding the best services for you...
            </p>
          </div>
        ) : !showingFallback && liveServices.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No services found
            </h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your filters or search terms.
            </p>
            <button onClick={() => setSearchParams({})} className="btn-primary">
              Clear Filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={stagger}
            initial="hidden"
            animate="show"
          >
            {services.map((service, index) => (
              <motion.div
                key={service._id || service.title || index}
                variants={fadeUp}
              >
                <Tilt
                  tiltMaxAngleX={4}
                  tiltMaxAngleY={4}
                  scale={1.02}
                  transitionSpeed={400}
                  className="h-full"
                >
                  <Link
                    to={service._id ? `/services/${service._id}` : "/register"}
                    className="card-hover block h-full p-6 group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <span className="badge badge-blue text-xs">
                        {service.categoryId?.name}
                      </span>
                      <span
                        className={`badge text-xs ${service.pricingType === "recurring" ? "badge-purple" : "badge-green"}`}
                      >
                        {service.pricingType === "recurring"
                          ? "🔄 Subscription"
                          : "✓ One-time"}
                      </span>
                    </div>

                    <h3 className="mb-2 text-lg font-bold leading-snug text-[#183b35] transition-colors group-hover:text-[#a94f30]">
                      {service.title}
                    </h3>
                    <p className="mb-4 text-sm leading-relaxed text-[#75685d]">
                      {truncate(service.description, 95)}
                    </p>

                    <div className="space-y-1.5 mb-5">
                      {service.deliverables?.slice(0, 2).map((d, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-xs text-gray-500"
                        >
                          <CheckCircle className="h-3.5 w-3.5 shrink-0 text-[#397d58]" />
                          {d}
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#eee7dc] pt-4">
                      <div>
                        <p className="text-2xl font-bold text-[#276543]">
                          {formatCurrency(service.price)}
                        </p>
                        {service.pricingType === "recurring" && (
                          <p className="text-xs text-gray-400">
                            /{service.billingCycle}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <StarRating
                          rating={service.ratingSummary?.average || 0}
                          count={service.ratingSummary?.count}
                        />
                        <div className="mt-1 flex items-center justify-end gap-1 text-xs text-[#a89b8e]">
                          <Clock className="w-3 h-3" />
                          {service.turnaroundDays} days
                        </div>
                      </div>
                    </div>

                    {service.providerId && (
                      <div className="mt-4 flex items-center gap-2 border-t border-[#eee7dc] pt-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e5b75e] text-xs font-bold text-[#183b35]">
                          {service.providerId.displayName?.[0]}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#4c5c52]">
                            {service.providerId.displayName}
                          </p>
                          <p className="text-xs text-[#a89b8e]">
                            {service.providerId.qualification} ·{" "}
                            {service.providerId.city}
                          </p>
                        </div>
                        <ArrowRight className="ml-auto h-4 w-4 text-[#c8bbae] transition-all group-hover:translate-x-1 group-hover:text-[#a94f30]" />
                      </div>
                    )}
                  </Link>
                </Tilt>
              </motion.div>
            ))}
          </motion.div>
        )}

        {showingFallback && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Showing a starter catalog while live marketplace data reconnects.
            Providers can publish real listings after the database is available.
          </div>
        )}

        {data?.pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setFilter("page", p)}
                className={`h-10 w-10 rounded-xl text-sm font-semibold transition-all ${filters.page === p ? "bg-[#397d58] text-white shadow-lg" : "border border-[#e5ded3] bg-[#fffdf9] text-[#75685d] hover:bg-[#f7f3ec]"}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
