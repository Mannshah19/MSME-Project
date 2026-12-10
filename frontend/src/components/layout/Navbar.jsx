import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  LayoutDashboard,
  Settings,
  Home,
  CalendarDays,
} from "lucide-react";
import { logout } from "@/store/slices/authSlice";
import { Avatar } from "@/components/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationAPI } from "@/api";

export default function Navbar() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationAPI.getMy().then((r) => r.data),
    enabled: !!user,
    refetchInterval: 30000,
  });

  const unread = notifData?.unreadCount || 0;

  const handleLogout = () => {
    queryClient.clear();
    dispatch(logout());
    navigate("/");
  };

  const dashboardLink =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "provider"
        ? "/provider/dashboard"
        : "/dashboard";
  const navClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${isActive ? "text-[#c44900]" : "text-[#657276] hover:text-[#c44900]"}`;
  const mobileNavClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 text-sm rounded-xl ${isActive ? "bg-[#f3e8d3] text-[#432534] font-semibold" : "text-[#657276] hover:bg-[#f7f1e6]"}`;

  return (
    <nav className="sticky top-0 z-40 border-b border-[#e5ded3] bg-[#fcfaf7]/95 shadow-[0_3px_14px_rgba(60,42,30,.04)] backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#04151f] shadow-sm">
              <span className="font-mono text-sm font-bold text-[#efd6ac]">
                VS
              </span>
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight text-[#04151f]">
              VyaparSetu
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            <NavLink to="/services" className={navClass}>
              Services
            </NavLink>
            <NavLink to="/providers" className={navClass}>
              Find Experts
            </NavLink>
            {user && (
              <NavLink to={dashboardLink} className={navClass}>
                My Workspace
              </NavLink>
            )}
            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/notifications"
                  className="relative rounded-xl p-2 transition-colors hover:bg-[#f7f3ec]"
                >
                  <Bell className="h-5 w-5 text-[#75685d]" />
                  {unread > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#c44900] text-xs font-medium text-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-[#f7f3ec]"
                  >
                    <Avatar name={user.name} src={user.avatar} size="sm" />
                    <span className="hidden max-w-24 truncate text-sm font-medium text-[#183b35] md:block">
                      {user.name}
                    </span>
                    <ChevronDown className="hidden h-4 w-4 text-[#a89b8e] md:block" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute right-0 z-50 mt-2 w-52 rounded-2xl border border-[#e5ded3] bg-[#fffdf9] py-2 shadow-[0_18px_45px_rgba(60,42,30,.14)]"
                        onMouseLeave={() => setProfileOpen(false)}
                      >
                        <div className="mb-1 border-b border-[#eee7dc] px-4 py-2">
                          <p className="truncate text-sm font-semibold text-[#183b35]">
                            {user.name}
                          </p>
                          <p className="text-xs capitalize text-[#75685d]">
                            {user.role}
                          </p>
                        </div>
                        <Link
                          to={dashboardLink}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#4c5c52] transition-colors hover:bg-[#f7f3ec]"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#4c5c52] transition-colors hover:bg-[#f7f3ec]"
                        >
                          <User className="w-4 h-4" /> Profile
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#4c5c52] transition-colors hover:bg-[#f7f3ec]"
                        >
                          <Settings className="w-4 h-4" /> Settings
                        </Link>
                        <hr className="my-1 border-[#eee7dc]" />
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-[#a94f30] transition-colors hover:bg-[#f8e4df]"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Get Started
                </Link>
              </div>
            )}

            <button
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="rounded-xl p-2 text-[#183b35] hover:bg-[#f7f3ec] md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-1 overflow-hidden border-t border-[#eee7dc] py-3 md:hidden"
            >
              <NavLink
                to="/"
                end
                className={mobileNavClass}
                onClick={() => setMenuOpen(false)}
              >
                <Home className="h-4 w-4" /> Home
              </NavLink>
              <NavLink
                to="/services"
                className={mobileNavClass}
                onClick={() => setMenuOpen(false)}
              >
                Services
              </NavLink>
              <NavLink
                to="/providers"
                className={mobileNavClass}
                onClick={() => setMenuOpen(false)}
              >
                Find Experts
              </NavLink>
              {user && (
                <NavLink
                  to={dashboardLink}
                  className={mobileNavClass}
                  onClick={() => setMenuOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4" /> My Workspace
                </NavLink>
              )}
              {user?.role === "user" && (
                <NavLink
                  to="/dashboard/calendar"
                  className={mobileNavClass}
                  onClick={() => setMenuOpen(false)}
                >
                  <CalendarDays className="h-4 w-4" /> Compliance Calendar
                </NavLink>
              )}
              <NavLink
                to="/about"
                className={mobileNavClass}
                onClick={() => setMenuOpen(false)}
              >
                About
              </NavLink>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
