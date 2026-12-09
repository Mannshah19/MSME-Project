import { Link, useLocation } from "react-router-dom";
import { MainLayout } from "@/components/layout";

const CONTENT = {
  "/about": [
    "About VyaparSetu",
    "A calmer way for Indian MSMEs to manage compliance.",
    "VyaparSetu connects business owners with verified professionals, transparent service plans, secure document workflows and visible milestones.",
  ],
  "/privacy": [
    "Privacy policy",
    "Your business documents deserve careful handling.",
    "We use account access controls and request-level permissions to keep information limited to the people working on your service.",
  ],
  "/terms": [
    "Terms of service",
    "Clear expectations for every service engagement.",
    "Service scope, pricing, turnaround and deliverables are shown before booking. Disputes can be raised from the request workspace.",
  ],
};

export default function InfoPage() {
  const content = CONTENT[useLocation().pathname] || CONTENT["/about"];
  return (
    <MainLayout>
      <main className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-14">
          <p className="eyebrow">VyaparSetu</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900">
            {content[0]}
          </h1>
          <p className="mt-5 text-xl font-semibold text-blue-700">
            {content[1]}
          </p>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
            {content[2]}
          </p>
          <Link
            to="/services"
            className="mt-10 inline-flex rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            Explore services
          </Link>
        </div>
      </main>
    </MainLayout>
  );
}
