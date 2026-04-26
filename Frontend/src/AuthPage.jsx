import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiArrowRight, FiCheckCircle, FiEye, FiEyeOff, FiLock, FiMail, FiUser } from "react-icons/fi";
import { loginUser, signupUser } from "./api/auth.js";
import { useAuth } from "./context/AuthContext.jsx";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  identifier: "",
  password: "",
  confirmPassword: "",
};

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState(initialForm);

  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isAuthLoading } = useAuth();

  const redirectPath = location.state?.from?.pathname || "/gallery";

  useEffect(() => {
    if (!isAuthLoading && isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthLoading, isAuthenticated, navigate, redirectPath]);

  const subtitle = useMemo(
    () =>
      isLogin
        ? "Access your profile, projects, and community updates."
        : "Create your account and become part of the Moons community.",
    [isLogin]
  );

  const resetFeedback = () => {
    setError("");
    setSuccess("");
  };

  const toggleMode = (mode) => {
    setIsLogin(mode === "login");
    setFormData(initialForm);
    resetFeedback();
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    resetFeedback();
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const payload = {
          emailOrUsername: formData.identifier.trim(),
          password: formData.password,
        };

        const response = await loginUser(payload);
        login(response.data);
        setSuccess("Login successful. Redirecting...");

        setTimeout(() => navigate(redirectPath, { replace: true }), 400);
      } else {
        if (formData.password.length < 8) {
          throw new Error("Password must be at least 8 characters long.");
        }

        if (formData.password !== formData.confirmPassword) {
          throw new Error("Password and confirm password must match.");
        }

        const payload = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          password: formData.password,
          username: `${formData.firstName}${formData.lastName}`.toLowerCase().replace(/\s+/g, ""),
        };

        await signupUser(payload);
        setSuccess("Account created successfully. Please login to continue.");
        setIsLogin(true);
        setFormData((prev) => ({ ...initialForm, identifier: payload.email }));
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-10 sm:px-6">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isLogin
              ? "url(https://i.pinimg.com/736x/99/50/f2/9950f2cb3243f7091e73020212ab2689.jpg)"
              : "url(https://i.pinimg.com/736x/75/06/6c/75066c010f5e93d186cce8584270a14d.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isLogin ? "bg-slate-950/75" : "bg-emerald-950/40"}`} />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-300/35 bg-slate-900/50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
            <FiCheckCircle className="h-3.5 w-3.5" />
            Secure Access
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-slate-50 sm:text-5xl lg:text-6xl">
            {isLogin ? "Welcome Back" : "Create Your Account"}
          </h1>
          <p className="mt-4 max-w-xl text-sm text-slate-200 sm:text-base">{subtitle}</p>
        </div>

        <div className="rounded-3xl border border-slate-500/35 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-full bg-slate-950/60 p-1">
            <button
              type="button"
              onClick={() => toggleMode("login")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${isLogin ? "bg-emerald-400 text-slate-950" : "text-slate-300"}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => toggleMode("signup")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${!isLogin ? "bg-emerald-400 text-slate-950" : "text-slate-300"}`}
            >
              Sign Up
            </button>
          </div>

          {error && <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-100">{error}</div>}
          {success && <div className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField icon={FiUser} name="firstName" label="First Name" value={formData.firstName} onChange={handleInputChange} placeholder="John" required />
                <InputField icon={FiUser} name="lastName" label="Last Name" value={formData.lastName} onChange={handleInputChange} placeholder="Doe" required />
              </div>
            )}

            {isLogin ? (
              <InputField
                icon={FiMail}
                name="identifier"
                label="Email or Username"
                value={formData.identifier}
                onChange={handleInputChange}
                placeholder="name@example.com"
                required
              />
            ) : (
              <InputField
                icon={FiMail}
                name="email"
                label="Email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="name@example.com"
                required
              />
            )}

            <PasswordField
              label="Password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              show={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
              placeholder={isLogin ? "Enter your password" : "At least 8 characters"}
            />

            {!isLogin && (
              <PasswordField
                label="Confirm Password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                show={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((prev) => !prev)}
                placeholder="Confirm your password"
              />
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
              <FiArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ icon: Icon, label, ...props }) => (
  <label className="block text-sm">
    <span className="mb-1.5 block text-slate-200">{label}</span>
    <span className="relative block">
      <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        {...props}
        className="w-full rounded-xl border border-slate-600/60 bg-slate-950/55 py-3 pl-10 pr-3 text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
      />
    </span>
  </label>
);

const PasswordField = ({ label, show, onToggle, ...props }) => (
  <label className="block text-sm">
    <span className="mb-1.5 block text-slate-200">{label}</span>
    <span className="relative block">
      <FiLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        {...props}
        type={show ? "text" : "password"}
        className="w-full rounded-xl border border-slate-600/60 bg-slate-950/55 py-3 pl-10 pr-10 text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
        required
      />
      <button type="button" onClick={onToggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" aria-label="Toggle password visibility">
        {show ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
      </button>
    </span>
  </label>
);

export default AuthPage;
