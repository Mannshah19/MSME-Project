import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  Clock3,
  FileText,
  Landmark,
  ReceiptIndianRupee,
  Search,
  ShieldCheck,
  Store,
  WalletCards,
} from "lucide-react";
import { categoryAPI, serviceAPI } from "@/api";
import { MainLayout } from "@/components/layout";
import { formatCurrency, truncate } from "@/utils/helpers";

const FALLBACK_CATEGORIES = [
  ["GST and tax", Calculator],
  ["Bookkeeping", FileText],
  ["Registrations", Store],
  ["Income tax", ReceiptIndianRupee],
  ["Business advisory", Landmark],
  ["Cash flow", WalletCards],
];

const FALLBACK_SERVICES = [
  {
    title: "Monthly GST return filing",
    description:
      "Keep regular filings on time with a professional review before submission.",
    price: 1499,
    turnaroundDays: 3,
  },
  {
    title: "Udyam registration guidance",
    description:
      "Understand the official process and prepare the details you need.",
    price: 0,
    turnaroundDays: 2,
  },
  {
    title: "Monthly bookkeeping",
    description:
      "Keep books organised and receive reports you can use to run the business.",
    price: 2999,
    turnaroundDays: 7,
  },
];

function ServiceCard({ service, fallback }) {
  return (
    <Link
      to={fallback ? "/services" : `/services/${service._id}`}
      className="group block rounded-2xl border border-[#d8dfdc] bg-[#fffdf8] p-5 transition hover:-translate-y-1 hover:border-[#c44900] hover:shadow-[0_18px_40px_rgba(4,21,31,.12)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4f3] text-[#183a37]">
          <FileText className="h-5 w-5" />
        </div>
        <span className="rounded-full bg-[#f3e8d3] px-2.5 py-1 text-[11px] font-semibold text-[#432534]">
          {service.price === 0
            ? "Government process"
            : service.pricingType === "recurring"
              ? "Recurring"
              : "Fixed price"}
        </span>
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#04151f]">
        {service.title}
      </h3>
      <p className="mt-2 min-h-12 text-sm leading-6 text-[#657276]">
        {truncate(service.description, 105)}
      </p>
      <div className="mt-5 flex items-end justify-between border-t border-[#d8dfdc] pt-4">
        <div>
          <p className="text-xl font-bold text-[#04151f]">
            {service.price === 0 ? "No fee" : formatCurrency(service.price)}
          </p>
          <p className="mt-1 text-xs text-[#879395]">
            {service.price === 0 ? "Government fee" : "starting price"}
          </p>
        </div>
        <div className="text-right text-xs text-[#657276]">
          <div className="flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5" /> {service.turnaroundDays} days
          </div>
          <span className="mt-2 inline-flex items-center gap-1 font-semibold text-[#c44900]">
            View service{" "}
            <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const { data: categoryResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data),
    retry: false,
  });
  const { data: serviceResponse } = useQuery({
    queryKey: ["services", "featured"],
    queryFn: () => serviceAPI.getAll({ limit: 3 }).then((r) => r.data),
    retry: false,
  });
  const categories = categoryResponse?.data || [];
  const services = serviceResponse?.data || [];

  return (
    <MainLayout>
      <main className="bg-[#fffdf8] text-[#04151f]">
        <section className="border-b border-[#d8dfdc] bg-[#fffdf8]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.08fr_.92fr] lg:px-10 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="max-w-2xl font-serif text-5xl leading-[.98] tracking-[-.04em] text-[#04151f] sm:text-7xl">
                Business support without the paperwork maze.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[#657276] sm:text-lg">
                Find practical help for GST, tax, registration and bookkeeping.
                See the scope, price and expected turnaround before you start.
              </p>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-[#c7d2ce] bg-white p-2 shadow-[0_10px_30px_rgba(4,21,31,.08)] sm:flex-row"
              >
                <div className="flex flex-1 items-center gap-3 px-3">
                  <Search className="h-5 w-5 text-[#879395]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search GST, bookkeeping or registration"
                    className="w-full bg-transparent py-3 text-sm text-[#04151f] outline-none placeholder:text-[#879395]"
                  />
                </div>
                <Link
                  to={`/services${search ? `?search=${encodeURIComponent(search)}` : ""}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c44900] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#a83c00]"
                >
                  Find support <ArrowRight className="h-4 w-4" />
                </Link>
              </form>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#657276]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#183a37]" /> Clear scope
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#183a37]" /> Visible progress
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-[#183a37]" /> One document
                  space
                </span>
              </div>
            </motion.div>
            <motion.div
              className="rounded-2xl border border-[#d8dfdc] bg-[#183a37] p-6 text-[#fffdf8] shadow-[0_20px_45px_rgba(4,21,31,.14)]"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.12,
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4 }}
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <div>
                  <p className="text-sm font-semibold">
                    A simple way to get started
                  </p>
                  <p className="mt-1 text-xs text-[#d8dfdc]">
                    From question to completed work
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#efd6ac] text-[#432534]">
                  <ArrowRight className="h-5 w-5" />
                </div>
              </div>
              <div className="divide-y divide-white/15">
                <div className="flex gap-4 py-5">
                  <span className="font-mono text-sm font-bold text-[#efd6ac]">
                    01
                  </span>
                  <div>
                    <p className="font-semibold">Describe what is pending</p>
                    <p className="mt-1 text-sm leading-6 text-[#d8dfdc]">
                      Start with the business task, not a technical form.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 py-5">
                  <span className="font-mono text-sm font-bold text-[#efd6ac]">
                    02
                  </span>
                  <div>
                    <p className="font-semibold">Compare useful options</p>
                    <p className="mt-1 text-sm leading-6 text-[#d8dfdc]">
                      Check deliverables, price and turnaround in one view.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 pt-5">
                  <span className="font-mono text-sm font-bold text-[#efd6ac]">
                    03
                  </span>
                  <div>
                    <p className="font-semibold">Keep the work moving</p>
                    <p className="mt-1 text-sm leading-6 text-[#d8dfdc]">
                      Share documents and follow each milestone from your
                      workspace.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-4xl tracking-tight text-[#04151f]">
                Start with the work in front of you.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-[#657276]">
                Choose a service area and see the options available for your
                business.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#c44900]"
            >
              View all services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(categories.length ? categories : FALLBACK_CATEGORIES).map(
              (category, i) => {
                const name = category.name || category[0];
                const Icon =
                  category[1] ||
                  [
                    Calculator,
                    FileText,
                    Store,
                    ReceiptIndianRupee,
                    Landmark,
                    WalletCards,
                  ][i % 6];
                return (
                  <Link
                    key={category._id || name}
                    to={
                      category._id
                        ? `/services?category=${category._id}`
                        : "/services"
                    }
                    className="group rounded-2xl border border-[#d8dfdc] bg-[#fffdf8] p-4 transition hover:-translate-y-1 hover:border-[#c44900] hover:shadow-lg"
                  >
                    <Icon className="h-6 w-6 text-[#183a37]" />
                    <p className="mt-8 text-sm font-semibold leading-5 text-[#04151f]">
                      {name}
                    </p>
                    <ArrowUpRight className="mt-3 h-4 w-4 text-[#879395] transition group-hover:text-[#c44900]" />
                  </Link>
                );
              },
            )}
          </div>
        </section>
        <section className="border-y border-[#d8dfdc] bg-[#efd6ac] px-5 py-20 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <h2 className="font-serif text-4xl tracking-tight text-[#04151f]">
                The next step should be clear.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#432534]">
                VyaparSetu keeps the practical details together so you can spend
                less time following up.
              </p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <div className="border-l-2 border-[#c44900] bg-[#fffdf8] p-6">
                <h3 className="text-lg font-semibold text-[#04151f]">
                  Know what you are buying
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#657276]">
                  Review the scope, deliverables and price before sending a
                  request.
                </p>
              </div>
              <div className="border-l-2 border-[#c44900] bg-[#fffdf8] p-6">
                <h3 className="text-lg font-semibold text-[#04151f]">
                  Keep documents together
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#657276]">
                  Use one request workspace for files, messages and updates.
                </p>
              </div>
              <div className="border-l-2 border-[#c44900] bg-[#fffdf8] p-6">
                <h3 className="text-lg font-semibold text-[#04151f]">
                  See what happens next
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#657276]">
                  Follow milestones without chasing people for a status update.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-4xl tracking-tight text-[#04151f]">
                Services people start with.
              </h2>
              <p className="mt-3 text-sm text-[#657276]">
                A few practical starting points from the marketplace.
              </p>
            </div>
            <Link
              to="/services"
              className="hidden items-center gap-2 text-sm font-bold text-[#c44900] sm:flex"
            >
              Browse all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {(services.length ? services : FALLBACK_SERVICES).map(
              (service, i) => (
                <ServiceCard
                  key={service._id || i}
                  service={service}
                  fallback={!services.length}
                />
              ),
            )}
          </div>
        </section>
      </main>
    </MainLayout>
  );
}
