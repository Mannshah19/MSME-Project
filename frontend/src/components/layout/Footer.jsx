import { Link } from "react-router-dom";

const currentYear = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#183a37] bg-[#04151f] text-[#d8dfdc]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efd6ac]">
                <span className="font-mono text-sm font-bold text-[#432534]">
                  VS
                </span>
              </div>
              <span className="font-serif text-xl font-semibold text-white">
                VyaparSetu
              </span>
            </div>
            <p className="max-w-xs text-sm leading-7">
              Business support for GST, tax, registrations and the work between.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["GST Filing", "ITR", "Bookkeeping", "MSME Registration"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 px-2.5 py-1 text-xs text-[#d5ddd2]"
                  >
                    {tag}
                  </span>
                ),
              )}
            </div>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-[#f7f3ec]">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-[#e5b75e]">
                  Home
                </Link>
              </li>
              {[
                "GST Registration",
                "ITR Filing",
                "Bookkeeping",
                "Company Registration",
                "FSSAI Licence",
              ].map((s) => (
                <li key={s}>
                  <Link
                    to="/services"
                    className="transition-colors hover:text-[#e5b75e]"
                  >
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-[#f7f3ec]">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                ["About", "/about"],
                ["Privacy Policy", "/privacy"],
              ].map(([label, to]) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="transition-colors hover:text-[#e5b75e]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs md:flex-row">
          <p>© {currentYear} VyaparSetu. All rights reserved.</p>
          <p>For India's small businesses.</p>
        </div>
      </div>
    </footer>
  );
}
