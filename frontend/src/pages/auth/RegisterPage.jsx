import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { registerUser, clearError } from "@/store/slices/authSlice";
import { Eye, EyeOff, Building2, Briefcase } from "lucide-react";
import { Spinner } from "@/components/ui";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Valid phone required"),
  password: z.string().min(6, "Min 6 characters"),
  confirmPassword: z.string().min(6, "Confirm your password"),
  businessName: z.string().optional(),
  qualification: z.string().optional(),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get("role") || "user");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((s) => s.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (user) {
      const dest =
        user.role === "admin"
          ? "/admin"
          : user.role === "provider"
            ? "/provider/dashboard"
            : "/dashboard";
      navigate(dest, { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = (data) => {
    queryClient.clear();
    dispatch(registerUser({ ...data, role }));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f3ec] p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#183b35]">
              <span className="font-serif font-bold text-[#e5b75e]">VS</span>
            </div>
            <span className="font-serif text-xl font-semibold text-[#183b35]">
              VyaparSetu
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-[#183b35]">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-[#75685d]">
            Join India's MSME compliance marketplace
          </p>
        </div>

        <div className="card">
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole("user")}
              className={`flex items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium transition-all ${role === "user" ? "border-[#397d58] bg-[#e7f0eb] text-[#276543]" : "border-[#e5ded3] text-[#75685d] hover:border-[#a89b8e]"}`}
            >
              <Building2 className="w-4 h-4" /> Business Owner
            </button>
            <button
              type="button"
              onClick={() => setRole("provider")}
              className={`flex items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium transition-all ${role === "provider" ? "border-[#397d58] bg-[#e7f0eb] text-[#276543]" : "border-[#e5ded3] text-[#75685d] hover:border-[#a89b8e]"}`}
            >
              <Briefcase className="w-4 h-4" /> CA / Expert
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name
              </label>
              <input
                {...register("name")}
                placeholder="Rajesh Kumar"
                className="input-field"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email address
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@business.com"
                className="input-field"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Phone Number
              </label>
              <input
                {...register("phone")}
                placeholder="+91 98765 43210"
                className="input-field"
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>
            {role === "user" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Business Name{" "}
                  <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  {...register("businessName")}
                  placeholder="My Business Pvt Ltd"
                  className="input-field"
                />
              </div>
            )}
            {role === "provider" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Qualification
                </label>
                <select {...register("qualification")} className="input-field">
                  <option value="">Select qualification</option>
                  <option value="CA">Chartered Accountant (CA)</option>
                  <option value="Accountant">Accountant</option>
                  <option value="GSTP">GST Practitioner</option>
                  <option value="CS">Company Secretary</option>
                  <option value="Consultant">Business Consultant</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPass ? "text" : "password"}
                  placeholder="Min 6 characters"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  {...register("confirmPassword")}
                  type={showConfirmPass ? "text" : "password"}
                  placeholder="Repeat your password"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <Spinner size="sm" />
              ) : (
                `Create ${role === "provider" ? "Expert" : "Business"} Account`
              )}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary-600 font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
