"use client";
import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/sidebar";
import {
  updateUser,
  updatePassword,
  verifyToken,
} from "@/lib/api-clients/auth";
import {
  FiLoader,
  FiUser,
  FiMail,
  FiLock,
  FiShield,
  FiCheck,
} from "react-icons/fi";

const defaultAvatar =
  "https://ui-avatars.com/api/?name=User&background=23293a&color=ff7043";

export default function AccountPage() {
  // Mock user info, replace with real fetch if available
  const [user, setUser] = useState({
    fullName: "",
    avatarUrl: "",
    email: "",
  });
  const [profile, setProfile] = useState(user);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(false);

  const [pw, setPw] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  // Toast logic
  useEffect(() => {
    if (profileError || profileSuccess) {
      const t = setTimeout(() => {
        setProfileError(null);
        setProfileSuccess(false);
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [profileError, profileSuccess]);
  useEffect(() => {
    if (pwError || pwSuccess) {
      const t = setTimeout(() => {
        setPwError(null);
        setPwSuccess(false);
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [pwError, pwSuccess]);

  // Fetch current user info on mount
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await verifyToken();
        console.log(res);
        if (res && res.data) {
          setUser({
            fullName: res.data.user.fullName || "",
            avatarUrl: res.data.user.avatarUrl || "",
            email: res.data.user.email || "",
          });
          setProfile({
            fullName: res.data.user.fullName || "",
            avatarUrl: res.data.user.avatarUrl || "",
            email: res.data.user.email || "",
          });
        }
      } catch (e) {
        // fallback to default
      }
    }
    fetchUser();
  }, []);

  // Profile update handler
  const handleProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(false);
    try {
      const res = await updateUser(profile);
      if (res.error) throw new Error(res.message);
      setProfileSuccess(true);
      setUser(profile);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Password update handler
  const handlePassword = async (e) => {
    e.preventDefault();
    setPwLoading(true);
    setPwError(null);
    setPwSuccess(false);
    if (!pw.current || !pw.new || !pw.confirm) {
      setPwError("All fields are required");
      setPwLoading(false);
      return;
    }
    if (pw.new !== pw.confirm) {
      setPwError("New passwords do not match");
      setPwLoading(false);
      return;
    }
    try {
      const res = await updatePassword(pw.current, pw.new, pw.confirm);
      if (res.error) throw new Error(res.message);
      setPwSuccess(true);
      setPw({ current: "", new: "", confirm: "" });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  // Add file input handler for avatar upload
  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile((prev) => ({ ...prev, avatarUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen px-12 py-10 overflow-y-auto">
        <header className="mb-10 relative">
          <h2 className="text-3xl font-extrabold tracking-tight mb-2 bg-clip-text bg-gradient-to-r">
            Account
          </h2>
          <p className="text-gray-400 text-base max-w-lg">
            Manage your profile and password
          </p>
        </header>
        <div className="flex flex-col gap-10 w-full">
          {/* Profile Update Section */}
          <section className="w-full bg-[#1e2233] rounded-lg shadow-xl border border-[#353a4d] py-10 px-6 md:px-10 mb-2 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400/10 to-[#ff7043]/10 rounded-bl-full pointer-events-none"></div>
            <h3 className="text-2xl font-bold mb-6 text-orange-400 flex items-center gap-2">
              <FiUser className="text-orange-400" /> Profile
            </h3>
            <div className="flex flex-col sm:flex-row items-start gap-8 mb-6">
              <label
                htmlFor="avatar-upload"
                className="cursor-pointer group relative flex-shrink-0"
              >
                <div className="relative w-28 h-28 rounded-full overflow-hidden group-hover:ring-4 group-hover:ring-orange-500/50 transition-all duration-300">
                  <img
                    src={profile.avatarUrl || defaultAvatar}
                    alt="Avatar"
                    className="w-full h-full rounded-full border-4 border-[#ff7043] object-cover shadow-lg group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-[#23293a] text-xs text-gray-300 px-3 py-1.5 rounded-full shadow-md group-hover:bg-orange-500 group-hover:text-white transition-all duration-300 transform group-hover:-translate-y-2">
                  Change
                </span>
              </label>
              <div className="flex flex-col gap-2 mt-4 sm:mt-0 sm:ml-4">
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">
                  {user?.fullName || "Your Name"}
                </div>
                <div className="text-gray-400 text-base flex items-center gap-2">
                  <FiMail className="text-orange-400" />
                  {user?.email || "user@example.com"}
                </div>
              </div>
            </div>
            <div className="w-full border-t border-[#353a4d] my-6"></div>
            <form
              onSubmit={handleProfile}
              className="w-full flex flex-col gap-5 mt-6"
            >
              <div>
                <label className="block text-gray-400 mb-2 flex items-center gap-2">
                  <FiUser className="text-orange-400" /> Full Name
                </label>
                <div className="relative">
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile({ ...profile, fullName: e.target.value })
                    }
                    placeholder="Enter your full name"
                    required
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <FiUser />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-gray-400 mb-2 flex items-center gap-2">
                  <FiMail className="text-orange-400" /> Email
                </label>
                <div className="relative">
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                    type="email"
                    placeholder="Enter your email address"
                    required
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <FiMail />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-[#ff7043] to-[#ff5722] hover:from-[#ff5722] hover:to-[#ff7043] text-white px-6 py-3.5 rounded-lg font-bold mt-4 focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
                disabled={profileLoading}
              >
                {profileLoading ? (
                  <FiLoader className="animate-spin inline-block mr-2" />
                ) : (
                  <FiCheck className="inline-block mr-2" />
                )}
                Save Changes
              </button>
              {profileError && (
                <div className="text-red-400 text-sm text-center mt-2">
                  {profileError}
                </div>
              )}
            </form>
          </section>
          {/* Password Update Section */}
          <section className="w-full bg-[#1e2233] rounded-lg shadow-xl border border-[#353a4d] py-10 px-6 md:px-10 backdrop-blur-sm relative overflow-hidden">
            <form
              onSubmit={handlePassword}
              className="w-full flex flex-col gap-5"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400/10 to-[#ff7043]/10 rounded-bl-full pointer-events-none"></div>
              <h3 className="text-2xl font-bold mb-6 text-orange-400 flex items-center gap-2">
                <FiLock className="text-orange-400" /> Change Password
              </h3>
              <div>
                <label className="block text-gray-400 mb-2 flex items-center gap-2">
                  <FiShield className="text-orange-400" /> Current Password
                </label>
                <div className="relative">
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    value={pw.current}
                    onChange={(e) => setPw({ ...pw, current: e.target.value })}
                    type="password"
                    placeholder="Enter your current password"
                    required
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <FiShield />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-gray-400 mb-2 flex items-center gap-2">
                  <FiLock className="text-orange-400" /> New Password
                </label>
                <div className="relative">
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    value={pw.new}
                    onChange={(e) => setPw({ ...pw, new: e.target.value })}
                    type="password"
                    placeholder="Enter your new password"
                    required
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <FiLock />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1.5 ml-1">
                  Password must be at least 8 characters long
                </p>
              </div>
              <div>
                <label className="block text-gray-400 mb-2 flex items-center gap-2">
                  <FiLock className="text-orange-400" /> Confirm New Password
                </label>
                <div className="relative">
                  <input
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#23293a] border border-[#353a4d] text-white focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 transition placeholder-gray-500"
                    value={pw.confirm}
                    onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                    type="password"
                    placeholder="Confirm your new password"
                    required
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <FiLock />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={pwLoading}
                className="bg-gradient-to-r from-[#ff7043] to-[#ff5722] hover:from-[#ff5722] hover:to-[#ff7043] text-white px-6 py-3.5 rounded-lg font-bold mt-4 focus:outline-none focus:ring-2 focus:ring-[#ff7043]/50 shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 w-full disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:transform-none"
              >
                {pwLoading ? (
                  <FiLoader className="animate-spin inline-block mr-2" />
                ) : (
                  <FiLock className="inline-block mr-2" />
                )}
                Change Password
              </button>
              {pwError && (
                <div className="text-red-400 text-sm text-center mt-2">
                  {pwError}
                </div>
              )}
            </form>
          </section>
        </div>
        {/* Toast Notifications */}
        {profileSuccess && (
          <div className="fixed bottom-5 left-5 z-50 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center gap-2 border border-green-400/30">
            <FiCheck className="text-white" /> Profile updated successfully!
          </div>
        )}
        {profileError && showToast(profileError)}
        {pwSuccess && (
          <div className="fixed bottom-5 left-5 z-50 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center gap-2 border border-green-400/30">
            <FiCheck className="text-white" /> Password updated successfully!
          </div>
        )}
        {pwError && showToast(pwError)}
      </main>
    </div>
  );
}

// Helper for error toast
function showToast(msg) {
  return (
    <div className="fixed bottom-5 right-5 z-50 bg-red-600 text-white px-6 py-3 rounded-lg shadow-2xl animate-fade-in-out pointer-events-none min-w-[220px] flex items-center justify-center">
      {msg}
    </div>
  );
}

/* Add this animation to your global CSS or Tailwind config:
@keyframes fade-in-out {
  0% { opacity: 0; transform: translateY(20px); }
  10% { opacity: 1; transform: translateY(0); }
  90% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(20px); }
}
.animate-fade-in-out {
  animation: fade-in-out 1.5s both;
}
*/
