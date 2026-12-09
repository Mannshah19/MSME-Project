import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { authAPI } from "@/api";
import { fetchMe } from "@/store/slices/authSlice";
import { MainLayout } from "@/components/layout";
import { Spinner, Avatar } from "@/components/ui";
import { User, Lock } from "lucide-react";

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const {
    register: regProfile,
    handleSubmit: handleProfile,
    formState: { errors: profileErrors },
  } = useForm({
    values: user
      ? {
          name: user.name,
          phone: user.phone,
          businessName: user.businessName,
          gstin: user.gstin,
          udyamNumber: user.udyamNumber,
          businessType: user.businessType,
        }
      : {},
  });

  const {
    register: regPass,
    handleSubmit: handlePass,
    reset: resetPass,
    formState: { errors: passErrors },
  } = useForm();

  const updateProfile = useMutation({
    mutationFn: authAPI.updateProfile,
    onSuccess: () => {
      toast.success("Profile updated");
      dispatch(fetchMe());
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Update failed"),
  });

  const changePassword = useMutation({
    mutationFn: authAPI.changePassword,
    onSuccess: () => {
      toast.success("Password changed successfully");
      resetPass();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to change password"),
  });

  return (
    <MainLayout>
      <div className="page-container max-w-2xl space-y-6">
        <h1 className="section-title">Profile Settings</h1>

        <div className="card flex items-center gap-4">
          <Avatar name={user?.name} size="xl" />
          <div>
            <p className="font-semibold text-gray-900 text-lg">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="badge badge-blue mt-1 capitalize">
              {user?.role}
            </span>
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-500" />
            Personal Information
          </h2>
          <form
            onSubmit={handleProfile(updateProfile.mutate)}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name
              </label>
              <input
                {...regProfile("name", { required: true })}
                className="input-field"
              />
              {profileErrors.name && (
                <p className="text-red-500 text-xs mt-1">Name is required</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Phone
              </label>
              <input {...regProfile("phone")} className="input-field" />
            </div>
            {user?.role === "user" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Business Name
                  </label>
                  <input
                    {...regProfile("businessName")}
                    placeholder="My Business Pvt Ltd"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    GSTIN
                  </label>
                  <input
                    {...regProfile("gstin")}
                    placeholder="22AAAAA0000A1Z5"
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Udyam Registration Number
                  </label>
                  <input
                    {...regProfile("udyamNumber")}
                    placeholder="UDYAM-XX-00-0000000"
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Business structure</label>
                  <select {...regProfile("businessType")} className="input-field">
                    <option value="">Select business structure</option>
                    <option value="proprietorship">Proprietorship</option>
                    <option value="partnership">Partnership</option>
                    <option value="pvt_ltd">Private limited company</option>
                    <option value="llp">LLP</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </>
            )}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="btn-primary flex items-center gap-2"
              >
                {updateProfile.isPending ? (
                  <Spinner size="sm" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <Lock className="w-5 h-5 text-orange-500" />
            Change Password
          </h2>
          <form
            onSubmit={handlePass(changePassword.mutate)}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Current Password
              </label>
              <input
                {...regPass("currentPassword", { required: true })}
                type="password"
                className="input-field"
              />
              {passErrors.currentPassword && (
                <p className="text-red-500 text-xs mt-1">Required</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                New Password
              </label>
              <input
                {...regPass("newPassword", { required: true, minLength: 6 })}
                type="password"
                className="input-field"
              />
              {passErrors.newPassword && (
                <p className="text-red-500 text-xs mt-1">Min 6 characters</p>
              )}
            </div>
            <button
              type="submit"
              disabled={changePassword.isPending}
              className="btn-primary flex items-center gap-2"
            >
              {changePassword.isPending ? (
                <Spinner size="sm" />
              ) : (
                "Update Password"
              )}
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
