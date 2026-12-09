import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { ArrowLeftIcon, CheckCircleIcon, EnvelopeIcon } from "@heroicons/react/24/outline";
import { authAPI } from "@/api";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }) => {
    setLoading(true);
    try {
      await authAPI.forgotPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send reset email");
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
          <h1 className="text-2xl font-bold text-[#183b35]">Reset your password</h1>
          <p className="mt-1 text-sm text-[#75685d]">We’ll send a secure reset link to your email</p>
        </div>

        <div className="card">
          {sent ? (
            <div className="py-4 text-center">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-[#397d58]" />
              <h2 className="mt-4 text-lg font-semibold text-[#183b35]">Check your inbox</h2>
              <p className="mt-2 text-sm leading-6 text-[#75685d]">
                If an account exists for that email, you’ll receive a password reset link shortly.
              </p>
              <Link to="/login" className="btn-primary mt-6 inline-flex items-center gap-2">
                <ArrowLeftIcon className="h-4 w-4" />
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#4c5c52]">Email address</label>
                <div className="relative">
                  <EnvelopeIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89b8e]" />
                  <input {...register("email")} type="email" placeholder="you@business.com" className="input-field input-field-icon" />
                </div>
                {errors.email && <p className="mt-1 text-xs text-[#a94f30]">{errors.email.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "Sending reset link..." : "Send reset link"}
              </button>
              <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-[#397d58] hover:underline">
                <ArrowLeftIcon className="h-4 w-4" />
                Back to sign in
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
