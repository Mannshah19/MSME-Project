import { Component } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ShieldAlert } from "lucide-react";

export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error) {
    console.error("VyaparSetu page error:", error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 shadow-xl p-8 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            We hit a temporary display issue
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Your work is safe. Reload the page or return to the marketplace and
            continue from there.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-primary inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Reload page
            </button>
            <Link to="/services" className="btn-outline">
              Browse services
            </Link>
          </div>
        </div>
      </main>
    );
  }
}
