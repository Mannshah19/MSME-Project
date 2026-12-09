import { motion } from "framer-motion";
import { getInitials } from "@/utils/helpers";

export const Spinner = ({ size = "md", className = "" }) => {
  const s = { sm: "h-4 w-4", md: "h-8 w-8", lg: "h-12 w-12" }[size];
  return (
    <div
      className={`animate-spin rounded-full border-2 border-[#d8dfdc] border-t-[#183a37] ${s} ${className}`}
    />
  );
};

export const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#fffdf8]">
    <div className="text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#04151f] shadow-[0_12px_28px_rgba(4,21,31,.16)]">
        <span className="font-serif text-lg font-bold text-[#efd6ac]">VS</span>
      </div>
      <Spinner size="sm" className="mx-auto mb-3" />
      <p className="text-sm font-medium text-[#657276]">
        Opening your workspace...
      </p>
    </div>
  </div>
);

export const Badge = ({ status, label, className = "" }) => (
  <span className={`badge ${status} ${className}`}>{label}</span>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="py-16 text-center">
    {Icon && (
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d8dfdc] bg-[#eef4f3]">
        <Icon className="h-7 w-7 text-[#183a37]" />
      </div>
    )}
    <h3 className="mb-1 text-lg font-semibold text-[#04151f]">{title}</h3>
    {description && (
      <p className="mx-auto mb-6 max-w-sm text-sm leading-6 text-[#657276]">
        {description}
      </p>
    )}
    {action}
  </div>
);

export const StatCard = ({
  label,
  value,
  icon: Icon,
  color = "blue",
  trend,
}) => {
  const colors = {
    blue: "bg-[#eef4f3] text-[#183a37]",
    green: "bg-[#dce9e7] text-[#183a37]",
    orange: "bg-[#f3e0d7] text-[#c44900]",
    purple: "bg-[#f1e9ef] text-[#432534]",
    red: "bg-[#f3e0d7] text-[#c44900]",
  };
  return (
    <motion.div
      className="card interactive-lift"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="mb-1 text-sm text-[#657276]">{label}</p>
          <p className="text-2xl font-bold text-[#04151f]">{value}</p>
          {trend && (
            <p className="mt-1 text-xs font-semibold text-[#183a37]">{trend}</p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colors[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const Avatar = ({ name, src, size = "md", className = "" }) => {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-base",
    xl: "w-20 h-20 text-xl",
  };
  if (src)
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover ${className}`}
      />
    );
  return (
    <div
      className={`${sizes[size]} rounded-full bg-[#e5b75e] text-[#183b35] font-semibold flex items-center justify-center ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export const StarRating = ({ rating, count, size = "sm" }) => {
  const s = size === "sm" ? "w-3.5 h-3.5" : "w-5 h-5";
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          className={`${s} ${i <= Math.round(rating) ? "text-[#c44900]" : "text-[#d8dfdc]"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034a1 1 0 00-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      {count !== undefined && (
        <span className="ml-1 text-xs text-[#657276]">({count})</span>
      )}
    </div>
  );
};

export const SectionHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-6">
    <div>
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-[#657276]">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <motion.div
        className="card mx-4 w-full max-w-md"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <h3 className="mb-2 text-lg font-semibold text-[#04151f]">{title}</h3>
        <p className="mb-6 text-sm leading-6 text-[#657276]">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={
              danger
                ? "rounded-xl bg-[#c44900] px-5 py-2.5 font-medium text-white transition-all hover:bg-[#a83c00]"
                : "btn-primary"
            }
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
