import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiImage,
  FiKey,
  FiSave,
  FiTrash2,
  FiUpload,
  FiUser,
} from "react-icons/fi";
import Navigation from "./Navigation";
import { useSiteSettings } from "./context/SiteSettingsContext";
import { useAuth } from "./context/AuthContext";
import { changePassword, deleteProfile, getProfile, updateProfile } from "./api/auth";
import { useActivityTracker } from "./hooks/useActivityTracker";

const MAX_FILE_SIZE_BYTES = 1_000_000;

const initialPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const initialDeleteForm = {
  password: "",
  confirmText: "",
};

const formatTimestamp = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString();
};

const toReadableAction = (value = "") =>
  value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read image."));

    reader.readAsDataURL(file);
  });

const UserProfilePage = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useSiteSettings();
  const { user, updateUser, logout } = useAuth();

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
  });
  const [avatarDraft, setAvatarDraft] = useState(user?.profileImage || "");
  const [activityHistory, setActivityHistory] = useState([]);

  const [passwordForm, setPasswordForm] = useState(initialPasswordForm);
  const [deleteForm, setDeleteForm] = useState(initialDeleteForm);

  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useActivityTracker({
    action: "PROFILE_PAGE_VIEW",
    details: "Visited profile page.",
    route: "/profile",
  });

  const resetFeedback = () => {
    setError("");
    setSuccess("");
  };

  const hydrateProfile = useCallback(async () => {
    setIsLoadingProfile(true);

    try {
      const response = await getProfile();
      const profileUser = response?.data?.user;

      if (profileUser) {
        updateUser(profileUser);
        setProfileForm({
          firstName: profileUser.firstName || "",
          lastName: profileUser.lastName || "",
        });
        setAvatarDraft(profileUser.profileImage || "");
      }

      setActivityHistory(response?.data?.activityHistory || []);
    } catch (err) {
      const status = err?.response?.status;

      if (status === 401) {
        logout();
        navigate("/auth", { replace: true });
      } else {
        setError(err?.response?.data?.message || "Unable to load profile.");
      }
    } finally {
      setIsLoadingProfile(false);
    }
  }, [logout, navigate, updateUser]);

  useEffect(() => {
    hydrateProfile();
  }, [hydrateProfile]);

  useEffect(() => {
    if (!user) return;

    setProfileForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
    });
    setAvatarDraft(user.profileImage || "");
  }, [user]);

  const hasNameChanges = useMemo(() => {
    if (!user) return false;

    return profileForm.firstName.trim() !== (user.firstName || "") || profileForm.lastName.trim() !== (user.lastName || "");
  }, [profileForm.firstName, profileForm.lastName, user]);

  const hasAvatarChanges = useMemo(() => {
    return avatarDraft !== (user?.profileImage || "");
  }, [avatarDraft, user?.profileImage]);

  const handleProfileInput = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordInput = (event) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteInput = (event) => {
    const { name, value } = event.target;
    setDeleteForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUploadAvatar = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    resetFeedback();

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("Please choose an image smaller than 1MB.");
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setAvatarDraft(String(dataUrl));
      setSuccess("Profile picture selected. Save to apply changes.");
    } catch (err) {
      setError(err.message || "Unable to process image file.");
    }
  };

  const saveNameChanges = async (event) => {
    event.preventDefault();
    resetFeedback();

    if (!hasNameChanges) {
      setError("No name changes to save.");
      return;
    }

    const payload = {
      firstName: profileForm.firstName.trim(),
      lastName: profileForm.lastName.trim(),
    };

    setIsSavingProfile(true);

    try {
      const response = await updateProfile(payload);
      const nextUser = response?.data?.user;

      if (nextUser) {
        updateUser(nextUser);
      }

      setActivityHistory(response?.data?.activityHistory || []);
      setSuccess("Name updated successfully.");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update name.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const saveAvatarChanges = async () => {
    resetFeedback();

    if (!hasAvatarChanges) {
      setError("No profile picture changes to save.");
      return;
    }

    setIsSavingProfile(true);

    try {
      const response = await updateProfile({ profileImage: avatarDraft });
      const nextUser = response?.data?.user;

      if (nextUser) {
        updateUser(nextUser);
      }

      setActivityHistory(response?.data?.activityHistory || []);
      setSuccess("Profile picture updated successfully.");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update profile picture.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const savePasswordChanges = async (event) => {
    event.preventDefault();
    resetFeedback();

    setIsSavingPassword(true);

    try {
      await changePassword(passwordForm);
      setPasswordForm(initialPasswordForm);
      setSuccess("Password changed successfully.");
      await hydrateProfile();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to change password.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    resetFeedback();

    setIsDeletingAccount(true);

    try {
      await deleteProfile(deleteForm);
      logout();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to delete account.");
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className={`relative min-h-screen ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <Navigation isDarkMode={isDarkMode} />

      <main className="px-4 pb-12 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <header>
            <h1 className={`text-3xl font-bold sm:text-4xl ${isDarkMode ? "text-slate-50" : "text-emerald-950"}`}>Your Profile</h1>
            <p className={`mt-2 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
              Manage your account, security, profile picture, and see your recent activity.
            </p>
          </header>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">
              {success}
            </div>
          )}

          {isLoadingProfile ? (
            <div className={`mt-6 rounded-2xl border p-5 text-sm ${isDarkMode ? "border-slate-700/50 bg-slate-900/50 text-slate-200" : "border-emerald-300/50 bg-white/85 text-emerald-900"}`}>
              Loading profile details...
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
              <section className={`rounded-3xl border p-6 ${isDarkMode ? "border-slate-700/40 bg-slate-900/55" : "border-emerald-300/50 bg-white/90"}`}>
                <h2 className={`text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>Profile Picture</h2>
                <p className={`mt-1 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>Upload a clear image for your account avatar.</p>

                <div className="mt-5 flex flex-wrap items-center gap-5">
                  <div className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border ${isDarkMode ? "border-slate-600 bg-slate-800" : "border-emerald-300 bg-emerald-100"}`}>
                    {avatarDraft ? (
                      <img src={avatarDraft} alt="Profile avatar" className="h-full w-full object-cover" />
                    ) : (
                      <FiUser className={`h-10 w-10 ${isDarkMode ? "text-slate-300" : "text-emerald-700"}`} />
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${isDarkMode ? "bg-slate-800 text-slate-100" : "bg-emerald-100 text-emerald-900"}`}>
                      <FiUpload className="h-4 w-4" />
                      Upload Image
                      <input type="file" accept="image/*" onChange={handleUploadAvatar} className="hidden" />
                    </label>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={saveAvatarChanges}
                        disabled={!hasAvatarChanges || isSavingProfile}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold ${isDarkMode ? "bg-emerald-400 text-slate-950" : "bg-emerald-700 text-white"} disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        {isSavingProfile ? "Saving..." : "Save Picture"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setAvatarDraft("")}
                        disabled={!avatarDraft}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold ${isDarkMode ? "bg-slate-800 text-slate-100" : "bg-slate-200 text-slate-800"} disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <section className={`rounded-3xl border p-6 ${isDarkMode ? "border-slate-700/40 bg-slate-900/55" : "border-emerald-300/50 bg-white/90"}`}>
                <h2 className={`text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>Basic Information</h2>

                <form onSubmit={saveNameChanges} className="mt-4 grid gap-4">
                  <label className="text-sm">
                    <span className={`mb-1 block ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>First Name</span>
                    <input
                      name="firstName"
                      value={profileForm.firstName}
                      onChange={handleProfileInput}
                      className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-slate-600 bg-slate-950/55 text-slate-100" : "border-emerald-300 bg-white text-emerald-900"}`}
                    />
                  </label>

                  <label className="text-sm">
                    <span className={`mb-1 block ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>Last Name</span>
                    <input
                      name="lastName"
                      value={profileForm.lastName}
                      onChange={handleProfileInput}
                      className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-slate-600 bg-slate-950/55 text-slate-100" : "border-emerald-300 bg-white text-emerald-900"}`}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={!hasNameChanges || isSavingProfile}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${isDarkMode ? "bg-emerald-400 text-slate-950" : "bg-emerald-700 text-white"} disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <FiSave className="h-4 w-4" />
                    {isSavingProfile ? "Saving..." : "Update Name"}
                  </button>
                </form>
              </section>

              <section className={`rounded-3xl border p-6 ${isDarkMode ? "border-slate-700/40 bg-slate-900/55" : "border-emerald-300/50 bg-white/90"}`}>
                <h2 className={`inline-flex items-center gap-2 text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>
                  <FiKey className="h-4 w-4" />
                  Change Password
                </h2>

                <form onSubmit={savePasswordChanges} className="mt-4 grid gap-4">
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordInput}
                    placeholder="Current password"
                    className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-slate-600 bg-slate-950/55 text-slate-100" : "border-emerald-300 bg-white text-emerald-900"}`}
                    required
                  />

                  <input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordInput}
                    placeholder="New password"
                    className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-slate-600 bg-slate-950/55 text-slate-100" : "border-emerald-300 bg-white text-emerald-900"}`}
                    required
                  />

                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordInput}
                    placeholder="Confirm new password"
                    className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-slate-600 bg-slate-950/55 text-slate-100" : "border-emerald-300 bg-white text-emerald-900"}`}
                    required
                  />

                  <button
                    type="submit"
                    disabled={isSavingPassword}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${isDarkMode ? "bg-emerald-400 text-slate-950" : "bg-emerald-700 text-white"} disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <FiCheckCircle className="h-4 w-4" />
                    {isSavingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </section>

              <section className={`rounded-3xl border p-6 ${isDarkMode ? "border-rose-500/40 bg-rose-950/20" : "border-rose-300/60 bg-rose-50"}`}>
                <h2 className={`inline-flex items-center gap-2 text-lg font-semibold ${isDarkMode ? "text-rose-100" : "text-rose-900"}`}>
                  <FiAlertTriangle className="h-4 w-4" />
                  Delete Account
                </h2>
                <p className={`mt-2 text-sm ${isDarkMode ? "text-rose-200" : "text-rose-800"}`}>
                  This action is permanent. Type DELETE and confirm your password.
                </p>

                <form onSubmit={handleDeleteAccount} className="mt-4 grid gap-3">
                  <input
                    type="password"
                    name="password"
                    value={deleteForm.password}
                    onChange={handleDeleteInput}
                    placeholder="Current password"
                    className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-rose-500/40 bg-slate-950/45 text-slate-100" : "border-rose-300 bg-white text-rose-900"}`}
                    required
                  />

                  <input
                    type="text"
                    name="confirmText"
                    value={deleteForm.confirmText}
                    onChange={handleDeleteInput}
                    placeholder='Type "DELETE"'
                    className={`w-full rounded-xl border px-3 py-2 ${isDarkMode ? "border-rose-500/40 bg-slate-950/45 text-slate-100" : "border-rose-300 bg-white text-rose-900"}`}
                    required
                  />

                  <button
                    type="submit"
                    disabled={isDeletingAccount}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FiTrash2 className="h-4 w-4" />
                    {isDeletingAccount ? "Deleting..." : "Delete My Account"}
                  </button>
                </form>
              </section>

              <section className={`rounded-3xl border p-6 lg:col-span-2 ${isDarkMode ? "border-slate-700/40 bg-slate-900/55" : "border-emerald-300/50 bg-white/90"}`}>
                <h2 className={`inline-flex items-center gap-2 text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>
                  <FiClock className="h-4 w-4" />
                  Your Activity
                </h2>

                {activityHistory.length === 0 ? (
                  <div className={`mt-4 rounded-xl border border-dashed px-4 py-6 text-sm ${isDarkMode ? "border-slate-600 text-slate-300" : "border-emerald-300 text-emerald-900"}`}>
                    No activity yet.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-3">
                    {activityHistory.map((entry, index) => (
                      <article
                        key={`${entry.createdAt}-${entry.action}-${index}`}
                        className={`rounded-xl border px-4 py-3 ${isDarkMode ? "border-slate-700 bg-slate-950/45" : "border-emerald-200 bg-emerald-50"}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className={`font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>{toReadableAction(entry.action)}</p>
                          <span className={`text-xs ${isDarkMode ? "text-slate-400" : "text-emerald-800"}`}>{formatTimestamp(entry.createdAt)}</span>
                        </div>
                        <p className={`mt-1 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{entry.details}</p>
                        {entry.route && (
                          <p className={`mt-1 inline-flex items-center gap-2 text-xs ${isDarkMode ? "text-slate-400" : "text-emerald-800"}`}>
                            <FiImage className="h-3.5 w-3.5" />
                            Route: {entry.route}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserProfilePage;
