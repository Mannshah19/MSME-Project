import { NavLink } from "react-router-dom";

export default function Sidebar({ links, title }) {
  return (
    <aside className="w-64 shrink-0 hidden lg:block">
      <div className="card sticky top-24 border-[#d8dfdc] bg-[#fffdf8] p-3">
        {title && (
          <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-[#879395]">
            {title}
          </p>
        )}
        <nav className="space-y-1">
          {links.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive ? "sidebar-link-active" : "sidebar-link"
              }
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
