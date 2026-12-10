import { lazy, Suspense } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const AssistantWidget = lazy(() => import("../AssistantWidget"));

function AssistantSlot() {
  return (
    <Suspense fallback={null}>
      <AssistantWidget />
    </Suspense>
  );
}

export function MainLayout({ children }) {
  return (
    <div className="surface-shell flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AssistantSlot />
    </div>
  );
}

export function DashboardLayout({ children, sidebar }) {
  return (
    <div className="dashboard-surface flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1 page-container">
        <div className="flex gap-8">
          {sidebar}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
      <AssistantSlot />
    </div>
  );
}
