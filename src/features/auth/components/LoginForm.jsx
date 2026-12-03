import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import googleIcon from "../../../assets/google.png";
import Button from "../../../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import AuthInput from "./AuthInput";
import toast from "react-hot-toast";

export default function LoginForm() {
  const [errors, setErrors] = useState({});
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear the field error when the user starts correcting it.
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.preventDefault();
    if (loading) return;
    const validationErrors = {};
    if (!form.email) {
      validationErrors.email = "Email is required";
    }
    if (!form.password) {
      validationErrors.password = "Password is required";
    }
    setErrors(validationErrors);
    setError("");

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      const user = await login(form);

      if (user.role !== "ADMIN") {
        try {
          await logout();
        } catch (err) {
          console.error("Backend logout failed:", err);
        }

        toast.error("You don't have permission to access the admin dashboard.");
        return;
      }

      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center sm:text-left">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#345C48]">
          Welcome Back
        </p>

        <h1 className="mt-4 text-3xl font-michroma cursor-pointer font-bold text-[#202923]">
          Sign in
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#647067]">
          Continue to your Easy Tinh admin account.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      <button
        type="button"
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#DFE5DF] bg-white text-sm font-bold text-[#202923] transition hover:border-[#345C48]/60 hover:bg-[#F3F5F2]"
      >
        <img
          src={googleIcon}
          alt=""
          className="h-5 w-5 cursor-pointer object-contain"
        />
        Login with Google
      </button>

      <div className="my-7 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#DFE5DF]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#94A3B8]">
          Or login with email
        </span>
        <div className="h-px flex-1 bg-[#DFE5DF]" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AuthInput
          label="Email Address"
          icon={Mail}
          name="email"
          type="email"
          placeholder="admin@easytinh.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <AuthInput
          label="Password"
          icon={LockKeyhole}
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          rightControl={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-[#94A3B8] transition hover:text-[#202923]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          }
        />

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#647067]">
            <input
              type="checkbox"
              className="h-4 w-4 cursor-pointer rounded border-[#B4C8B8] text-[#345C48] focus:ring-[#345C48]"
            />
            Remember me
          </label>

          <button
            type="button"
            className="cursor-pointer font-bold text-[#345C48] transition hover:text-[#244333]"
          >
            Forgot Password?
          </button>
        </div>

        <Button
          type="submit"
          loading={loading}
          className="h-12 w-full rounded-xl bg-[#345C48] text-sm font-extrabold text-white shadow-none hover:bg-[#244333]"
        >
          Sign In
        </Button>
      </form>
    </div>
  );
}
