import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { providerAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import { Avatar, StarRating, Spinner } from "@/components/ui";

export default function ProvidersPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["providers", search, location],
    queryFn: () =>
      providerAPI
        .search({
          specialisation: search || undefined,
          city: location || undefined,
        })
        .then((r) => r.data),
    retry: false,
  });

  const liveProviders = data?.data || [];
  const showingEmpty = isError || (!isLoading && liveProviders.length === 0);
  const providers = liveProviders;

  return (
    <MainLayout>
      <section className="relative overflow-hidden bg-[#04151f] py-16 text-white">
        <div className="hero-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="max-w-2xl font-serif text-4xl font-normal tracking-tight sm:text-5xl">
            Find the right expert for your business.
          </h1>
          <p className="mt-4 max-w-xl text-[#c8d8dc]">
            Compare verified professionals by speciality, location, experience
            and customer feedback.
          </p>
          <div className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-[1fr_220px_auto]">
            <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-900">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="GST, bookkeeping, income tax..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </label>
            <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-900">
              <MapPin className="h-5 w-5 text-slate-400" />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City"
                className="w-full bg-transparent text-sm outline-none"
              />
            </label>
            <div className="hidden items-center justify-center rounded-2xl border border-white/15 px-5 text-sm font-bold sm:flex">
              <ShieldCheck className="mr-2 h-4 w-4 text-[#e5b75e]" />
              Verified only
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-heading">Trusted professionals</h2>
          </div>
          <p className="text-sm text-[#5c6d73]">
            <Users className="mr-1 inline h-4 w-4" />{" "}
            {showingEmpty ? 0 : data?.total || 0} available
          </p>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-24">
            <Spinner size="lg" />
          </div>
        ) : providers.length === 0 ? (
          <div className="rounded-2xl border border-[#dbe5e7] bg-white px-6 py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-[#9db5bc]" />
            <h3 className="mt-4 text-lg font-semibold text-[#102f39]">
              No experts are available yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5c6d73]">
              Try another speciality or check back after professionals publish
              their services.
            </p>
            <Link to="/services" className="btn-primary mt-6">
              Browse services
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {providers.map((provider, i) => (
              <motion.div
                key={provider._id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/services?providerId=${provider._id}`}
                  className="card-hover group block h-full p-6"
                >
                  <div className="flex items-start gap-4">
                    <Avatar
                      name={provider.displayName || provider.userId?.name}
                      src={provider.userId?.avatar}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <h3 className="truncate font-bold text-[#102f39]">
                          {provider.displayName || provider.userId?.name}
                        </h3>
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#287487]" />
                      </div>
                      <p className="mt-1 text-sm text-[#5c6d73]">
                        {provider.qualification ||
                          "Business compliance professional"}
                      </p>
                      <StarRating
                        rating={provider.ratingSummary?.average || 0}
                        count={provider.ratingSummary?.count || 0}
                      />
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {(provider.specialisations || [])
                      .slice(0, 3)
                      .map((item) => (
                        <span
                          key={item}
                          className="rounded-full bg-[#edf5f7] px-2.5 py-1 text-xs font-semibold text-[#155b6d]"
                        >
                          {item}
                        </span>
                      ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#e5edef] pt-4 text-sm">
                    <span className="text-[#5c6d73]">
                      <MapPin className="mr-1 inline h-4 w-4" />
                      {provider.city || provider.state || "India"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#155b6d]">
                      Browse services{" "}
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </MainLayout>
  );
}
