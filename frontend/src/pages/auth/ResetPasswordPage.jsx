import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { CheckCircleIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { authAPI } from "@/api";

const schema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ password }) => {
    setLoading(true);
    try {
      await authAPI.resetPassword(token, password);
      setComplete(true);
      setTimeout(() => navigate("/login", { replace: true }), 1800);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f3ec] p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#183b35]">
              <span className="font-serif font-bold text-[#e5b75e]">VS</span>
            </div>
            <span className="font-serif text-xl font-semibold text-[#183b35]">VyaparSetu</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#183b35]">Choose a new password</h1>
          <p className="mt-1 text-sm text-[#75685d]">Use at least six characters</p>
        </div>

        <div className="card">
          {complete ? (
            <div className="py-4 text-center">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-[#397d58]" />
              <h2 className="mt-4 text-lg font-semibold text-[#183b35]">Password updated</h2>
              <p className="mt-2 text-sm text-[#75685d]">Taking you back to sign in.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#4c5c52]">New password</label>
                <div className="relative">
                  <LockClosedIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89b8e]" />
                  <input {...register("password")} type="password" placeholder="At least 6 characters" className="input-field pl-10" />
                </div>
                {errors.password && <p className="mt-1 text-xs text-[#a94f30]">{errors.password.message}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#4c5c52]">Confirm password</label>
                <input {...register("confirmPassword")} type="password" placeholder="Repeat your password" className="input-field" />
                {errors.confirmPassword && <p className="mt-1 text-xs text-[#a94f30]">{errors.confirmPassword.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "Updating password..." : "Update password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
