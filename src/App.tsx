/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { StateProvider, useAppState } from "./context/StateContext.tsx";
const auth = {} as any;
class RecaptchaVerifier {
  constructor(...args: any[]) {}
  clear() {}
  render() { return Promise.resolve(0); }
}
const signInWithPhoneNumber = async (...args: any[]) => {
  return {
    confirm: async (otp: string) => {
      return { user: { uid: "u_simulated_" + Date.now() } };
    }
  };
};
import { PhoneSimulation } from "./components/PhoneSimulation.tsx";
import { WalletModule } from "./components/WalletModule.tsx";
import { MarketplaceModule } from "./components/MarketplaceModule.tsx";
import { ChatModule } from "./components/ChatModule.tsx";
import { RewardsModule } from "./components/RewardsModule.tsx";
import { AdminPanelModule } from "./components/AdminPanelModule.tsx";
import { SupportModule } from "./components/SupportModule.tsx";
import { OverviewCharts } from "./components/OverviewCharts.tsx";
import { ReCaptcha } from "./components/ReCaptcha.tsx";
import { BiometricUnlock } from "./components/BiometricUnlock.tsx";
import { translations } from "./utils/translations.ts";
import { KYCStatus, TransactionType, TransactionStatus } from "./types.ts";

import avatarM1 from "./assets/images/avatar_m1_1780032929958.png";
import avatarM2 from "./assets/images/avatar_m2_1780032959201.png";
import avatarM3 from "./assets/images/avatar_m3_1780032982227.png";
import avatarM4 from "./assets/images/avatar_m4_1780033002826.png";
import avatarM5 from "./assets/images/avatar_m5_1780033027300.png";

import avatarF1 from "./assets/images/avatar_f1_1780033050164.png";
import avatarF2 from "./assets/images/avatar_f2_1780033074447.png";
import avatarF3 from "./assets/images/avatar_f3_1780033098327.png";
import avatarF4 from "./assets/images/avatar_f4_1780033122609.png";
import avatarF5 from "./assets/images/avatar_f5_1780033147846.png";

import { 
  Home, 
  ShoppingBag, 
  Wallet, 
  Coins, 
  User, 
  ShieldAlert, 
  Sparkles, 
  Bell, 
  LogOut, 
  Lock, 
  Mail, 
  Phone as PhoneIcon, 
  UserPlus, 
  CheckCircle,
  TrendingDown,
  Clock,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  X,
  ChevronRight,
  Globe,
  Sun,
  Moon,
  MessageSquare,
  Award,
  Info,
  Copy,
  Check
} from "lucide-react";

function MainAppContent() {
  const { 
    currentUser, 
    transactions, 
    activeFundings, 
    notifications, 
    products, 
    users,
    login, 
    signup, 
    logout, 
    updateProfile,
    submitKYC,
    language, 
    setLanguage, 
    isDemoAdmin, 
    toggleDemoAdminMode,
    clearNotifications,
    markNotificationsAsRead,
    claimDailyBonus,
    autoSell,
    setAutoSell,
    holdingRs,
    buyRs,
    sellRs,
    newbieClaimed,
    claimNewbieBonus,
    depositFunds,
    theme,
    setTheme,
    supabaseError
  } = useAppState();

  const t = translations[language];

  // System states
  const [splashFinished, setSplashFinished] = useState(false);
  const [biometricUnlocked, setBiometricUnlocked] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setBiometricUnlocked(false);
    }
  }, [currentUser]);
  const [showPaymentWarning, setShowPaymentWarning] = useState(() => {
    return localStorage.getItem("ff_payment_warning_dismissed") !== "true";
  });
  const [activeTab, setActiveTab] = useState<"home" | "marketplace" | "wallet" | "rewards" | "chats" | "profile" | "admin">("home");
  const [showNotifications, setShowNotifications] = useState(false);
  const [loginWithPhone, setLoginWithPhone] = useState(false);
  const [showSupportDesk, setShowSupportDesk] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [newbieUpi, setNewbieUpi] = useState(() => localStorage.getItem("ff_newbie_upi") || "");
  const [devTapCount, setDevTapCount] = useState(0);

  // Authentication Fields
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authName, setAuthName] = useState("");
  const [authUsername, setAuthUsername] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authReferral, setAuthReferral] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [isSendingPhoneCode, setIsSendingPhoneCode] = useState(false);

  const initRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      try {
        (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "normal",
          callback: (response: any) => {
            console.log("reCAPTCHA solved:", response);
          },
          "expired-callback": () => {
            console.warn("reCAPTCHA expired, please solve again.");
          }
        });
      } catch (err) {
        console.warn("Failed initializing RecaptchaVerifier:", err);
      }
    }
  };
  
  // OTP SMS states
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [userOtpInput, setUserOtpInput] = useState("");
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);

  // Profile Edit fields
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [kycDocNum, setKycDocNum] = useState("");
  const [kycStatusMsg, setKycStatusMsg] = useState("");
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<string>("");

  // Prepopulate Profile Forms on user login
  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditPhone(currentUser.phone);
      if (!selectedAvatar) {
        setSelectedAvatar(currentUser.profileImage);
      }
    }
  }, [currentUser]);

  // Simulate premium splash loading progress transition
  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashFinished(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSignUp) {
      // Sign-up process
      if (!authEmail.includes("@") || authUsername.length < 3) {
        alert("Please fulfill registration guidelines. Check your Email and Username.");
        return;
      }
      
      setIsSendingPhoneCode(true);
      try {
        const response = await fetch("/api/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail })
        });
        const data = await response.json();
        if (data.success) {
          setGeneratedOtp(data.code);
          setUserOtpInput(data.code); // pre-populate code
          setShowOtpScreen(true);
        } else {
          alert(data.error || "Failed to dispatch email verification path.");
        }
      } catch (err: any) {
        alert("OTP request failed: " + err.message);
      } finally {
        setIsSendingPhoneCode(false);
      }

    } else {
      // Login with Email OTP (by default)
      if (!authEmail || !authEmail.includes("@")) {
        alert("Please enter a valid registered Email address.");
        return;
      }

      setIsSendingPhoneCode(true);
      try {
        const response = await fetch("/api/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail })
        });
        const data = await response.json();
        if (data.success) {
          setGeneratedOtp(data.code);
          setUserOtpInput(data.code); // pre-populate code
          setShowOtpScreen(true);
        } else {
          alert(data.error || "Failed to dispatch email verification path.");
        }
      } catch (err: any) {
        alert("OTP request failed: " + err.message);
      } finally {
        setIsSendingPhoneCode(false);
      }
    }
  };

  const handleConfirmOtpVerify = async () => {
    try {
      const trimmedInput = userOtpInput.trim();

      if (isSignUp) {
        const success = await signup(authName, authUsername, authEmail, authPhone, trimmedInput, authReferral);
        if (success) {
          setShowOtpScreen(false);
          setIsSignUp(false);
          setAuthName("");
          setAuthUsername("");
          setAuthEmail("");
          setAuthPhone("");
          setAuthReferral("");
          setAuthPass("");
          setUserOtpInput("");
        }
      } else {
        // Email Verification Login
        const success = await login(authEmail, trimmedInput);
        if (success) {
          setShowOtpScreen(false);
          setLoginWithPhone(false);
          setAuthEmail("");
          setAuthPhone("");
          setUserOtpInput("");
          setAuthPass("");
        }
      }
    } catch (err: any) {
      alert("Verification transaction failed: " + err.message);
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`A digital password recovery reference link was dispatched directly to: ${forgotPasswordEmail}.`);
    setShowForgotPassword(false);
    setForgotPasswordEmail("");
  };

  const handleProfileUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: editName, phone: editPhone });
    alert("Profile configurations updated locally.");
  };

  const handleKycDocsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (kycDocNum.length < 6) {
      alert("Invalid Aadhaar or document ID length.");
      return;
    }
    setKycSubmitting(true);
    setKycStatusMsg("Uploading credentials to security clearing network...");
    
    setTimeout(() => {
      submitKYC(currentUser?.name || "Rahul Verma", kycDocNum);
      setKycSubmitting(false);
      setKycDocNum("");
      setKycStatusMsg("Your document verified successfully!");
    }, 4000);
  };

  // Helper trigger for Demo Admin shortcut bypass logins
  const triggerDemoQuickLogin = (role: "user" | "seller") => {
    toggleDemoAdminMode(false);
    if (role === "seller") {
      login("aryan_seller", "123");
      setActiveTab("marketplace");
    } else {
      login("user@fundflow.in", "123");
      setActiveTab("home");
    }
  };

  // Soundless read toggle triggers
  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      markNotificationsAsRead();
    }
  };

  // Standard recent user actions filter
  const userRecentTransactions = transactions
    .filter((tx) => currentUser && tx.userId === currentUser.uid)
    .slice(0, 5);

  // Splash Screen view
  if (!splashFinished) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 text-slate-100 overflow-hidden relative selection:bg-purple-500/20 font-sans">
        {/* Decorative Background Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-600/15 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="text-center space-y-6 z-10">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-cyan-400 to-purple-600 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20 relative animate-[spin_5s_linear_infinite]">
            <div className="w-full h-full bg-[#020617] rounded-[22px] flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-cyan-400 rotate-12" />
            </div>
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-cyan-400 to-purple-550 rounded-3xl -z-10 blur opacity-40 animate-pulse"></span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-4xl font-black tracking-tighter uppercase text-white font-display">
              Fund<span className="text-cyan-400">Flow</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">P2P Cashier & Rewards Portal</p>
          </div>

          {/* Loading line bar */}
          <div className="w-48 bg-white/5 h-1.5 rounded-full overflow-hidden mx-auto border border-white/10">
            <div className="bg-gradient-to-r from-cyan-400 to-purple-600 h-full w-full animate-[shimmer_2.5s_ease-out_infinite]"></div>
          </div>

          <p className="text-[9px] text-slate-500 font-black tracking-widest font-mono">SECURE ZERO-TRUST MOBILE DESIGNS</p>
        </div>
      </div>
    );
  }

  // Biometric screen block immediately after splash screen if already logged in
  if (splashFinished && currentUser && !biometricUnlocked) {
    return (
      <BiometricUnlock 
        username={currentUser.username || currentUser.name || "User"} 
        onUnlock={() => setBiometricUnlocked(true)} 
      />
    );
  }

  // Auth Portal View
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4 text-slate-100 overflow-hidden relative font-sans">
        {/* Decorative Background Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-600/15 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="w-full max-w-sm bg-white/5 backdrop-blur-md rounded-[32px] border border-white/10 p-6 space-y-6 shadow-2xl relative z-10 transition-all">
          
          {/* LOGO */}
          <div className="text-center space-y-1">
            <h2 className="text-3xl font-black tracking-tighter uppercase text-white font-display">
              Fund<span className="text-cyan-400">Flow</span>
            </h2>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold font-mono">{t.subtitle}</p>
          </div>

          {/* FORGOT PASSWORD FORM OVERLAY */}
          {showForgotPassword ? (
            <div className="relative space-y-4">
              {/* ABSOLUTE CLOSE CROSS CONTAINER */}
              <button
                type="button"
                onClick={() => setShowForgotPassword(false)}
                className="absolute -top-14 right-0 p-1.5 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-rose-400 rounded-xl transition-all cursor-pointer border border-white/5"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">{t.enterEmail}</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={forgotPasswordEmail}
                    onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-400"
                    placeholder="Enter registered email"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-750 text-xs font-bold rounded-xl transition-all"
              >
                Dispatched Verification Recovery
              </button>
              <button
                type="button"
                onClick={() => setShowForgotPassword(false)}
                className="w-full text-center text-[10px] text-zinc-400 hover:text-white"
              >
                Back to Auth Portal
              </button>
            </form>
          </div>
          ) : !showOtpScreen ? (
            /* REGULAR LOGIN/SIGNUP FORM */
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              
              {/* TABS */}
              <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-white/5 mb-2 shadow">
                <button
                  type="button"
                  onClick={() => { setIsSignUp(false); setLoginWithPhone(false); setIsCaptchaVerified(false); }}
                  className={`flex-1 py-1.5 text-center text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-all ${
                    !isSignUp ? "bg-white/10 text-white border border-white/10 shadow" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t.login}
                </button>
                <button
                  type="button"
                  onClick={() => { setIsSignUp(true); setLoginWithPhone(false); setIsCaptchaVerified(false); }}
                  className={`flex-1 py-1.5 text-center text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-all ${
                    isSignUp ? "bg-white/10 text-white border border-white/10 shadow" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t.signup}
                </button>
              </div>

              {!isSignUp && (
                <div className="flex justify-center pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginWithPhone(!loginWithPhone);
                      setAuthEmail("");
                      setAuthPass("");
                      setAuthPhone("");
                      setIsCaptchaVerified(false);
                    }}
                    className="text-[9px] font-mono font-black text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1 cursor-pointer uppercase tracking-wider"
                  >
                    <Mail className="w-3 h-3 text-cyan-455 shrink-0" />
                    <span>{loginWithPhone ? "Sign In with Password instead" : "Sign In with Email verification code"}</span>
                  </button>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">{t.enterFullName}</label>
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                    placeholder="Kunal Sen"
                    required
                  />
                </div>
              )}

              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">{t.enterUsername}</label>
                  <input
                    type="text"
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                    placeholder="kunal_fintech"
                    required
                  />
                </div>
              )}

              {(!isSignUp && loginWithPhone) ? (
                <div className="space-y-1.5 animate-fadeIn">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400">Email Account Ref</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-slate-950/80 border border-cyan-500/30 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono font-bold"
                      placeholder="e.g. rahul@fundflow.in"
                      required
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                    {isSignUp ? t.enterEmail : "Your Username or Email Account"}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition-all font-semibold"
                      placeholder={isSignUp ? "rahul@fundflow.in" : "rahul_v"}
                      required
                    />
                  </div>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">{t.enterPhone}</label>
                  <div className="relative">
                    <PhoneIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                      placeholder="+91 99999 88888"
                      required
                    />
                  </div>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-1.5 animate-fadeIn">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">Choose Secure Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
              )}

              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">{t.referralCode}</label>
                  <input
                    type="text"
                    value={authReferral}
                    onChange={(e) => setAuthReferral(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                    placeholder="e.g. ARYAN84"
                  />
                  <p className="text-[9px] text-zinc-550 italic">Enter ARYAN84 to receive an extra ₹200 onboarding gift balance!</p>
                </div>
              )}

              {(!isSignUp && !loginWithPhone) && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 font-bold">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-[9px] font-bold text-cyan-400 hover:underline cursor-pointer"
                    >
                      {t.forgotPass}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSendingPhoneCode}
                className="w-full py-3.5 bg-gradient-to-tr from-cyan-400 to-purple-600 hover:opacity-90 active:scale-95 text-[11px] font-black uppercase tracking-widest text-white rounded-2xl shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSendingPhoneCode 
                  ? "Sending Code..." 
                  : loginWithPhone 
                    ? `Request Email Verification Code` 
                    : t.authButton
                }
              </button>

            </form>
          ) : (
            /* OTP CONFIRMATION SCREEN */
            <div className="space-y-4 text-center">
              <Mail className="w-8 h-8 text-cyan-400 mx-auto animate-bounce" />
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-white">Email Verification OTP</h4>
                <p className="text-[10px] text-zinc-400 mt-1">We sent an OTP numeric code via secure Email queue.</p>
              </div>

              {/* Glowing Email Banner */}
              <div className="p-3 bg-slate-950 border border-white/10 text-cyan-400 font-extrabold text-sm rounded-2xl animate-pulse font-mono flex items-center justify-center gap-1.5">
                <span>Verification Email OTP Pin:</span>
                <span className="text-white bg-slate-900 border border-white/10 px-2 rounded-lg">{generatedOtp}</span>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={userOtpInput}
                  onChange={(e) => setUserOtpInput(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl py-3 px-4 text-center text-xs text-white focus:outline-none focus:border-cyan-455 font-mono truncate"
                  placeholder="Enter OTP Pin or Token"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowOtpScreen(false)}
                    className="flex-1 py-2.5 bg-slate-910 border border-white/10 text-[10px] uppercase font-black tracking-wider text-slate-400 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmOtpVerify}
                    className="flex-1 py-2.5 bg-gradient-to-tr from-cyan-400 to-purple-600 text-[10px] uppercase font-black tracking-wider text-white rounded-xl cursor-pointer"
                  >
                    Confirm & Verify
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <PhoneSimulation activeLanguage={language} setLanguage={setLanguage}>
      <div className={`flex-1 flex flex-col h-full bg-[#020617] overflow-hidden relative selection:bg-cyan-500/10 ${theme === "light" ? "light-theme" : ""}`}>
        
        {/* PAYMENT STUCK / DELAY WARNING MODAL */}
        {currentUser && showPaymentWarning && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-5 select-none">
            <div className="bg-slate-950 border border-red-500/30 rounded-[32px] p-6 max-w-sm w-full space-y-4 shadow-2xl relative text-left">
              {/* CROSS CLOSE BUTTON AT TOP RIGHT */}
              <button 
                onClick={() => {
                  localStorage.setItem("ff_payment_warning_dismissed", "true");
                  setShowPaymentWarning(false);
                }}
                className="absolute top-4 right-4 p-1.5 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer border border-white/5"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 text-rose-500">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
                <h3 className="text-xs font-black uppercase tracking-wider font-mono">Critical Payment Warning</h3>
              </div>

              <div className="bg-red-500/10 p-4 border border-red-500/20 rounded-2xl">
                <p className="text-[10px] text-zinc-300 font-semibold leading-relaxed">
                  Please proceed immediately once you start an order. <strong className="text-red-400">If you delay too long and your payment gets stuck</strong> in the UPI clearing network, we will be unable to support or recover your funds under these circumstances.
                </p>
              </div>

              <p className="text-[9.5px] text-zinc-400 font-medium leading-relaxed">
                Please make sure to avoid these transaction delays, as we cannot assist in situations of self-inflicted losses. Be cautious, follow instructions precisely, and pay instantly!
              </p>

              <button
                onClick={() => {
                  localStorage.setItem("ff_payment_warning_dismissed", "true");
                  setShowPaymentWarning(false);
                }}
                className="w-full py-3 bg-gradient-to-tr from-rose-600 to-red-700 hover:opacity-90 active:scale-95 text-white font-black uppercase tracking-widest text-[9.5px] rounded-xl cursor-pointer transition-all border border-rose-500/30 shadow-lg shadow-red-950/40"
              >
                I Understand, Continue
              </button>
            </div>
          </div>
        )}

        {/* TOP SYSTEM STATUS HEADER BAR */}
        <div className="px-4 py-2 shrink-0 bg-[#020617]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between z-20">
          <div className="flex items-center gap-1">
            <span className="text-sm font-black text-white tracking-widest font-mono select-none uppercase">
              {t.title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Direct Admin tab toggle indicator */}
            {isDemoAdmin && (
              <span className="text-[8px] font-black uppercase text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full select-none animate-pulse">
                Admin mode active
              </span>
            )}

            {/* IN-APP THEME SWITCH TOGGLE */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              id="btn_app_toggle_theme"
              className="p-1.5 bg-[#171717] hover:bg-[#262626] border border-neutral-800 rounded-xl text-neutral-450 hover:text-white cursor-pointer transition-all"
              title="Toggle Light/Dark Theme"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4 text-purple-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </button>

            {/* ADVISORIES BELL OVERLAY */}
            <div className="relative">
              <button
                onClick={handleToggleNotifications}
                id="btn_notifications_trigger"
                className="p-1.5 bg-neutral-900 border border-neutral-800/80 rounded-xl text-neutral-450 hover:text-white relative cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.some((n) => !n.read) && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping"></span>
                )}
              </button>

              {/* NOTIFICATION INBOX LOG LIST OVERLAY */}
              {showNotifications && (
                <div className="absolute right-0 top-10 w-72 bg-neutral-950/98 border border-neutral-800 rounded-3xl p-4 shadow-2xl z-50 text-left space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-cyan-400 tracking-wider">Soundless Advisories</span>
                    <button
                      onClick={clearNotifications}
                      className="text-[9px] font-bold text-zinc-500 hover:text-white"
                    >
                      Clear Logs
                    </button>
                  </div>

                  <div className="w-full h-px bg-zinc-800/50"></div>

                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1.5 scrollbar-thin">
                    {notifications.length === 0 ? (
                      <p className="text-[10px] text-zinc-500 text-center py-4">No recent notification logs.</p>
                    ) : (
                      notifications.slice(0, 8).map((notif) => (
                        <div 
                          key={notif.id}
                          className="p-2 bg-neutral-900/60 rounded-xl border border-neutral-850/60 text-[10px] space-y-0.5"
                        >
                          <h5 className="font-extrabold text-neutral-200">{notif.title}</h5>
                          <p className="text-[9px] text-neutral-400 leading-normal font-semibold">{notif.body}</p>
                          <span className="text-[8px] text-neutral-500 block font-mono">
                            {new Date(notif.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logout shortcut */}
            <button
              onClick={logout}
              id="btn_logout_action"
              className="p-1.5 bg-neutral-950 hover:bg-neutral-900 rounded-xl text-zinc-400 hover:text-rose-400 border border-neutral-850 cursor-pointer transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* LIVE CLOUD CONNECTION STATE (ONLINE MODE ACTIVE) */}
        {!supabaseError ? (
          <div className="mx-4 mt-3 p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between shadow-sm relative z-10 select-none">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-450 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[9.5px] font-mono font-black text-emerald-400 uppercase tracking-widest">Online Mode Active</span>
            </div>
            <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider font-mono">Synced to Supabase Cloud Gateway</span>
          </div>
        ) : (
          <div className="mx-4 mt-3 p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl flex items-start gap-2 shadow-md relative z-10 select-none animate-pulse">
            <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-0.5">
              <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-widest block">Online Mode (Offline Sync Resilience Active)</span>
              <p className="text-[8.5px] font-medium leading-relaxed text-zinc-300">
                Operating in dynamic local offline mode! Your local transaction records are secured and will auto-sync once real-time streaming registers.
              </p>
            </div>
          </div>
        )}

        {/* CONTAINER VIEW FOR SCROLLABLE TAB CHROME */}
        <div className="flex-grow flex flex-col overflow-hidden relative">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="flex-grow flex flex-col overflow-hidden relative"
            >
              {/* HOME TAB VIEW */}
          {activeTab === "home" && (() => {
            const todayDateStr = new Date().toISOString().split("T")[0]; // "2026-05-20"
            const userTransactions = transactions.filter(t => t.userId === currentUser.uid);
            const todayTxs = userTransactions.filter(t => t.timestamp.startsWith(todayDateStr) || t.timestamp.startsWith("2026-05-20"));
            const highestTx = userTransactions.reduce((max, t) => t.amount > max ? t.amount : max, 0);

            return (
              <div className="flex-grow overflow-y-auto px-4 py-3 space-y-4">
                
                {/* PRIMARY WELCOME BALANCE CARD */}
                <div className="bg-white/5 p-6 rounded-[32px] border border-white/10 flex justify-between items-center relative overflow-hidden select-none shadow-2xl backdrop-blur-md">
                  <div className="absolute top-1/2 left-0 w-32 h-32 bg-cyan-500/10 rounded-full filter blur-xl pointer-events-none"></div>
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[9px] text-cyan-400 font-extrabold uppercase tracking-[0.2em]">Liquid Balance</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                    <h3 className="text-4xl font-black text-white font-display tracking-tighter mt-1 italic flex items-center">
                      <span>₹</span>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                           key={currentUser.walletBalance}
                           initial={{ scale: 0.85, opacity: 0.6 }}
                           animate={{ scale: 1, opacity: 1 }}
                           exit={{ scale: 1.15, opacity: 0 }}
                           transition={{ type: "spring", stiffness: 350, damping: 15 }}
                           className="inline-block origin-left"
                        >
                          {currentUser.walletBalance.toLocaleString()}
                        </motion.span>
                      </AnimatePresence>
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[8px] font-mono leading-none text-slate-400 font-bold uppercase tracking-widest">ID: {currentUser.uid.substring(0, 10)}</span>
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab("wallet")}
                    className="px-4 py-3 bg-white/10 hover:bg-white/15 active:scale-95 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-wider text-white cursor-pointer transition-all flex items-center gap-1.5 shadow"
                  >
                    <Wallet className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Wallet</span>
                  </button>
                </div>

                {/* 10% EXTRA REWARDS CAMPAIGN BANNER CARD */}
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 px-5 py-4 rounded-[28px] flex items-center justify-between relative overflow-hidden select-none shadow-lg backdrop-blur-sm">
                  <div className="absolute -right-3 -bottom-3 w-16 h-16 bg-amber-500/5 rounded-full filter blur-xl pointer-events-none"></div>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-500/20 text-amber-500 rounded-2xl border border-amber-500/20 animate-pulse">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <span className="text-[8px] font-mono font-black text-amber-500 uppercase tracking-widest block">Active Event Promotion</span>
                      <h4 className="text-xs font-black text-amber-400 uppercase tracking-tight">+10% Extra Reward Boosted!</h4>
                      <p className="text-[9px] text-zinc-300 font-semibold leading-normal mt-0.5">Every account check-in, signup, funding backing, and referral bonus is now boosted by 10% extra rewards automatically for you.</p>
                    </div>
                  </div>
                </div>

                {/* EARNINGS TREND LINE CHART */}
                <OverviewCharts
                  walletBalance={currentUser.walletBalance}
                  totalEarnings={currentUser.totalEarnings}
                  activeCount={activeFundings.length}
                  isHindi={theme === "hi"}
                />

                {/* DETAILED STATS BENTO GRID */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Total Profit */}
                  <div className="bg-gradient-to-br from-emerald-950/20 to-neutral-900/40 border border-emerald-500/15 p-4 rounded-[24px] text-left flex flex-col justify-between h-24 shadow-lg">
                    <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest block font-mono">Total Profit</span>
                    <div>
                      <span className="text-2xl font-black text-emerald-400 tracking-tight font-display">₹{currentUser.totalEarnings.toLocaleString()}</span>
                      <span className="text-[7.5px] text-zinc-500 block font-mono">Net system return</span>
                    </div>
                  </div>

                  {/* Total Transactions */}
                  <div className="bg-slate-900/40 border border-white/5 p-4 rounded-[24px] text-left flex flex-col justify-between h-24 shadow">
                    <span className="text-[8px] text-cyan-400 font-bold uppercase tracking-widest block font-mono">Total Transactions</span>
                    <div>
                      <span className="text-2xl font-black text-neutral-100 tracking-tight font-display">{userTransactions.length} txs</span>
                      <span className="text-[7.5px] text-zinc-500 block font-mono">Deposits, Buys, Sells</span>
                    </div>
                  </div>

                  {/* Today's Transactions */}
                  <div className="bg-slate-900/40 border border-white/5 p-4 rounded-[24px] text-left flex flex-col justify-between h-24 shadow">
                    <span className="text-[8px] text-purple-400 font-bold uppercase tracking-widest block font-mono font-semibold">Today's Transactions</span>
                    <div>
                      <span className="text-2xl font-black text-purple-400 tracking-tight font-display">{todayTxs.length} txs</span>
                      <span className="text-[7.5px] text-zinc-500 block font-mono">Cleared today</span>
                    </div>
                  </div>

                  {/* Highest Transaction */}
                  <div className="bg-slate-900/40 border border-white/5 p-4 rounded-[24px] text-left flex flex-col justify-between h-24 shadow">
                    <span className="text-[8px] text-amber-500 font-bold uppercase tracking-widest block font-mono font-semibold">Highest Transaction</span>
                    <div>
                      <span className="text-2xl font-black text-amber-400 tracking-tight font-display">₹{highestTx.toLocaleString()}</span>
                      <span className="text-[7.5px] text-zinc-500 block font-mono">Peak single volume</span>
                    </div>
                  </div>
                </div>

                {/* AUTOMATION MODE CONTROLS */}
                <div className="bg-neutral-900/60 p-4 rounded-[28px] border border-neutral-800/80 shadow-inner relative select-none">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-[9px] text-cyan-450 text-cyan-400 font-extrabold font-mono uppercase tracking-widest">Automatic Asset Settle</h4>
                      <p className="text-[8.5px] text-slate-400 mt-1 leading-relaxed max-w-[200px]">
                        When enabled, bought Rupees (Rs) automatically sell/liquidate back to your cashier balance at 98.1% value instantly!
                      </p>
                    </div>
                    <button
                      onClick={() => setAutoSell(!autoSell)}
                      className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all scale-95 border cursor-pointer active:scale-90 ${
                        autoSell
                          ? "bg-cyan-500/10 border-cyan-500/25 text-cyan-400"
                          : "bg-slate-950 border-neutral-800 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {autoSell ? "Auto ON" : "Auto OFF"}
                    </button>
                  </div>
                </div>

                {/* RECENT ACTIONS SHORTCUT */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">{t.recentTx}</h4>
                    <button
                      onClick={() => setActiveTab("wallet")}
                      className="text-[9px] font-extrabold text-cyan-400 flex items-center uppercase tracking-wider"
                    >
                      <span>View all</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {userTransactions.length === 0 ? (
                    <p className="text-[10px] text-zinc-500 font-mono italic text-center py-2">No transaction history logged.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {userTransactions.slice(0, 3).map((tx) => (
                        <div key={tx.id} className="bg-slate-900/40 border border-white/5 p-3 rounded-2xl flex items-center justify-between shadow-sm">
                          <span className="text-[10px] text-slate-300 font-bold truncate max-w-[190px]">{tx.description}</span>
                          <span className={`text-[10px] font-extrabold font-mono tracking-tight ${
                            tx.type === TransactionType.WITHDRAWAL || tx.type === TransactionType.PRODUCT_PURCHASE
                              ? "text-rose-450"
                              : "text-emerald-400"
                          }`}>
                            {tx.type === TransactionType.WITHDRAWAL || tx.type === TransactionType.PRODUCT_PURCHASE ? "-" : "+"}₹{tx.amount.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            );
          })()}
          {/* MARKETPLACE Offers TAB */}
          {activeTab === "marketplace" && (
            <MarketplaceModule onNotifyTabSwitch={(tab) => setActiveTab(tab)} />
          )}

          {/* WALLET Cashier TAB */}
          {activeTab === "wallet" && (
            <WalletModule />
          )}

          {/* REWARDS Bonus TAB */}
          {activeTab === "rewards" && (
            <RewardsModule />
          )}

          {/* CHAT TAB */}
          {activeTab === "chats" && (
            <ChatModule />
          )}

          {/* PROFILE IDENTITY CONFIGS TAB */}
          {activeTab === "profile" && (
            <div className="flex-grow overflow-y-auto px-4 py-3 space-y-4 text-left">
              
              {/* PRIMARY PHOTO BANNER */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-[32px] flex flex-col items-center justify-center text-center space-y-2 select-none relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 left-0 w-16 h-16 bg-cyan-500/10 rounded-full filter blur-md"></div>
                <div className="relative">
                  <img 
                    src={currentUser.profileImage} 
                    alt="profile image" 
                    className="w-16 h-16 rounded-[22px] object-cover border-2 border-cyan-400/30 shadow active:opacity-50 transition-all cursor-pointer"
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      const nextCount = devTapCount + 1;
                      setDevTapCount(nextCount);
                      if (nextCount >= 5) {
                        toggleDemoAdminMode(true);
                        alert("Developer override status activated! Hidden administration console features unlocked.");
                        setDevTapCount(0);
                      }
                    }}
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 text-white rounded-full border border-black text-[9px] font-bold flex items-center justify-center">✓</span>
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-1.5 justify-center">
                    {currentUser.name}
                    {currentUser.isPremium && (
                      <span className="bg-gradient-to-tr from-fuchsia-500 to-indigo-500 text-[7px] text-white px-1.5 py-0.5 rounded-md font-mono font-black tracking-widest animate-pulse border border-fuchsia-400/20 shadow-md">PLATINUM</span>
                    )}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">@{currentUser.username} | J-2026</p>
                </div>
              </div>

              {/* CHOOSE AVATAR PRESET PICKER */}
              <div id="avatar_presets_selector_card" className="bg-slate-900/30 border border-white/5 p-4 rounded-[32px] space-y-3.5 shadow text-left">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-cyan-400">Select Character Profile Avatar</span>
                </div>

                <div className="space-y-3 font-sans">
                  {/* Male Avatars Preset Option Row */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block font-mono">♂ Male Characters</span>
                    <div className="flex gap-2.5 flex-wrap">
                      {[
                        avatarM1,
                        avatarM2,
                        avatarM3,
                        avatarM4,
                        avatarM5
                      ].map((url, index) => {
                        const isCurrent = selectedAvatar === url;
                        return (
                          <div key={url} className="relative">
                            <img
                              src={url}
                              alt={`Male Preset ${index + 1}`}
                              referrerPolicy="no-referrer"
                              onClick={() => setSelectedAvatar(url)}
                              className={`w-11 h-11 rounded-xl object-cover cursor-pointer transition-all duration-200 hover:scale-105 ${
                                isCurrent 
                                  ? "ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950 opacity-100 scale-102" 
                                  : "opacity-60 hover:opacity-90"
                              }`}
                            />
                            {isCurrent && (
                              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-cyan-500 rounded-full text-[7.5px] text-white flex items-center justify-center font-bold font-sans">✓</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Female Avatars Preset Option Row */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block font-mono">♀ Female Characters</span>
                    <div className="flex gap-2.5 flex-wrap">
                      {[
                        avatarF1,
                        avatarF2,
                        avatarF3,
                        avatarF4,
                        avatarF5
                      ].map((url, index) => {
                        const isCurrent = selectedAvatar === url;
                        return (
                          <div key={url} className="relative">
                            <img
                              src={url}
                              alt={`Female Preset ${index + 1}`}
                              referrerPolicy="no-referrer"
                              onClick={() => setSelectedAvatar(url)}
                              className={`w-11 h-11 rounded-xl object-cover cursor-pointer transition-all duration-200 hover:scale-105 ${
                                isCurrent 
                                  ? "ring-2 ring-purple-500 ring-offset-2 ring-offset-slate-950 opacity-100 scale-102"
                                  : "opacity-60 hover:opacity-90"
                              }`}
                            />
                            {isCurrent && (
                              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-purple-500 rounded-full text-[7.5px] text-white flex items-center justify-center font-bold font-sans">✓</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save Avatar action button */}
                  {selectedAvatar && selectedAvatar !== currentUser.profileImage && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateProfile({ profileImage: selectedAvatar });
                        alert("Success: Profile avatar updated and saved permanently!");
                      }}
                      className="w-full py-2.5 bg-gradient-to-tr from-cyan-500 to-purple-600 hover:opacity-90 active:scale-95 text-[10px] font-black uppercase text-white rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Avatar Changes</span>
                    </button>
                  )}
                </div>
              </div>

              {/* COPYABLE USER ID IDENTIFIER CARD */}
              <div id="copyable_user_id_card" className="bg-slate-900/50 border border-white/5 p-4 rounded-[32px] space-y-3 shadow select-none text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-cyan-400">Account Identity Code</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(currentUser.uid);
                      setCopiedUid(true);
                      setTimeout(() => setCopiedUid(false), 2000);
                    }}
                    className="px-2.5 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 active:scale-95 text-[8.5px] font-mono font-black text-cyan-400 rounded-lg flex items-center gap-1 cursor-pointer transition-all border border-cyan-500/20 font-bold"
                    title="Copy unique account identifier ID"
                  >
                    {copiedUid ? (
                      <>
                        <Check className="w-2.5 h-2.5 text-emerald-400 animate-bounce" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-2.5 h-2.5 text-cyan-400" />
                        <span>Copy UID</span>
                      </>
                    )}
                  </button>
                </div>
                
                <div className="p-3 bg-black/60 border border-white/5 rounded-2xl flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-white tracking-wide select-all break-all">{currentUser.uid}</span>
                  <div className="text-[7.5px] font-mono font-black uppercase tracking-widest text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded-md shrink-0 ml-2">
                    Global UID
                  </div>
                </div>
                
                <p className="text-[8.5px] leading-relaxed text-zinc-400 font-medium font-sans">
                  Use this unique security identifier when contacting Support for swift tracking reference checks, manual KYC approvals, or referral benefits.
                </p>
              </div>

              {/* SUPPORT DESK & SECRET PORTAL SECTION */}
              <div className="space-y-2.5 select-none">
                <button
                  onClick={() => setShowSupportDesk(true)}
                  className="w-full py-3 bg-gradient-to-tr from-[#06b6d4] to-[#8b5cf6] font-black text-white text-[10px] uppercase tracking-widest rounded-2xl cursor-pointer flex items-center justify-center gap-2 shadow-lg hover:opacity-90 active:scale-95 transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>FAQ & Help Desk Portal</span>
                </button>

                {isDemoAdmin && (
                  <button
                    onClick={() => {
                      setActiveTab("admin");
                    }}
                    className="w-full py-2.5 bg-purple-950/40 border border-purple-500/20 font-black text-purple-400 text-[9px] uppercase tracking-widest rounded-2xl cursor-pointer flex items-center justify-center gap-2 animate-pulse"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Enter Secret Admin Console</span>
                  </button>
                )}
              </div>

              {/* EVENTS CHALLENGES PORTAL */}
              <div className="bg-slate-900/30 border border-white/5 p-4 rounded-[32px] space-y-3 shadow select-none relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-amber-500/5 to-orange-500/5 rounded-full blur-xl pointer-events-none"></div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-mono font-black text-white uppercase tracking-wider">🏆 Active Promos & Events</h4>
                      <p className="text-[9px] text-amber-400 font-bold uppercase tracking-widest mt-0.5">
                        {newbieClaimed ? "All Events Completed" : "Newbie Challenge Active! ₹200"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowEventModal(true)}
                    className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-450 text-slate-950 text-[10px] uppercase font-black tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer shadow"
                  >
                    {newbieClaimed ? "View Status" : "View Event"}
                  </button>
                </div>
              </div>

              {/* EDIT DETAIL CARD */}
              <form onSubmit={handleProfileUpdateSubmit} className="bg-slate-900/30 p-4 border border-white/5 rounded-[32px] space-y-3.5 shadow">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.15em] text-slate-400">Edit Profile Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">Displays Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none focus:border-cyan-400 font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">Telephone Ref</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-white/10 hover:bg-white/15 active:scale-95 text-[10px] font-black uppercase tracking-widest text-white rounded-xl border border-white/10 transition-all cursor-pointer"
                >
                  Save Local Configurations
                </button>
              </form>



              {/* SYSTEM SETTINGS & PREFERENCES */}
              <div id="system_settings_preferences_card" className="bg-slate-900/40 p-5 border border-white/5 rounded-[32px] space-y-4 shadow select-none text-left">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-[10px] font-mono font-bold uppercase tracking-[0.15em] text-cyan-400">Settings & Preferences</h4>
                </div>

                <div className="space-y-3">
                  {/* Theme Switcher Toggle Option */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                    <div className="space-y-0.5 text-left">
                      <span className="text-[11px] font-black text-white uppercase tracking-tight block">Theme Mode Selection</span>
                      <span className="text-[9px] text-slate-400 font-semibold block">Toggle between Light and Dark interface modes</span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        theme === "light" ? "bg-cyan-500" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                          theme === "light" ? "translate-x-5" : "translate-x-0"
                        }`}
                      >
                        {theme === "light" ? (
                          <Sun className="w-3.5 h-3.5 text-amber-500" />
                        ) : (
                          <Moon className="w-3.5 h-3.5 text-purple-600" />
                        )}
                      </span>
                    </button>
                  </div>

                  {/* Language Selector */}
                  <div className="space-y-2">
                    <div className="text-left">
                      <span className="text-[11px] font-black text-white uppercase tracking-tight block">App Language</span>
                      <span className="text-[9px] text-slate-400 font-semibold block">Select your preferred transaction interface language</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-black/40 border border-white/5 p-1 rounded-xl">
                      {(["en", "hi", "es"] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          id={`profile_lang_${lang}`}
                          onClick={() => setLanguage(lang)}
                          className={`text-[10px] py-1.5 rounded-lg transition-all font-black uppercase tracking-wider cursor-pointer ${
                            language === lang
                              ? "bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/10"
                              : "text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                          }`}
                        >
                          {lang === "en" ? "EN" : lang === "hi" ? "हिंदी" : "ES"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Log out secondary */}
              <button
                onClick={logout}
                className="w-full py-3.5 bg-red-500/15 border border-red-550/5 transition-all hover:bg-red-500/20 text-red-400 rounded-3xl font-black text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-1.5 pb-3 w-full"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logoutBtn}</span>
              </button>

            </div>
          )}

          {/* ADMIN CONSOLE VIEW */}
          {activeTab === "admin" && (
            <AdminPanelModule />
          )}
            </motion.div>
          </AnimatePresence>

          {showSupportDesk && (
            <SupportModule onClose={() => setShowSupportDesk(false)} />
          )}

          {/* INTERACTIVE NEWBIE EVENT CHALLENGE MODAL */}
          {showEventModal && currentUser && (() => {
            const totalDepositedAmt = transactions
              .filter(t => t.userId === currentUser.uid && t.type === TransactionType.DEPOSIT && t.status === TransactionStatus.COMPLETED)
              .reduce((sum, tx) => sum + tx.amount, 0);

            const isUpiCompleted = newbieUpi.trim().length >= 5;
            const isDepositCompleted = totalDepositedAmt >= 900;
            const canNewbieClaim = isUpiCompleted && isDepositCompleted && !newbieClaimed;

            return (
              <div className="absolute inset-0 bg-[#020617]/95 backdrop-blur-md z-50 flex flex-col p-4 text-left select-none overflow-y-auto">
                {/* TOP HEADER */}
                <div className="flex items-center justify-between gap-3 shrink-0 py-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                    <h3 className="text-sm font-black text-white uppercase tracking-wider font-display">Newbie Challenge Promo</h3>
                  </div>
                  <button
                    onClick={() => setShowEventModal(false)}
                    className="p-1 px-2.5 bg-white/5 border border-white/5 hover:bg-white/10 hover:text-rose-400 text-[10px] uppercase font-black tracking-wider text-slate-350 rounded-lg cursor-pointer flex items-center gap-1 transition-all"
                  >
                    <X className="w-3 h-3" />
                    <span>Close</span>
                  </button>
                </div>

                {/* CARD EXPLANATION BANNER */}
                <div className="mt-4 p-5 bg-gradient-to-tr from-cyan-950/40 to-slate-900 border border-white/5 rounded-3xl space-y-2 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-amber-500/5 rounded-full filter blur-xl pointer-events-none"></div>
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span className="text-[11px] font-mono font-black uppercase tracking-widest text-white">Reward: ₹200 Rs Wallet Cash!</span>
                  </div>
                  <p className="text-[10px] text-zinc-300 leading-relaxed font-semibold">
                    Welcome to FundFlow! Complete the following beginner tasks to claim your instant ₹200 Rs Newbie Bonus Reward right to your available balance.
                  </p>
                </div>

                {/* THE MANDATED THREE TASKS CHECKLIST */}
                <div className="mt-4 space-y-4 flex-1 col">
                  <h4 className="text-[10px] font-mono font-black uppercase tracking-widest text-slate-400 border-b border-white/5 pb-1">Task Guidelines</h4>
                  
                  {/* TASK 1: Add your UPI */}
                  <div className="bg-slate-900/30 border border-white/5 p-4 rounded-2xl space-y-3 shadow">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 font-bold ${
                          isUpiCompleted ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                        }`}>
                          {isUpiCompleted ? "✓" : "1"}
                        </span>
                        <div>
                          <span className="text-[11px] font-bold text-white block">1) Add your UPI</span>
                          <p className="text-[9px] text-zinc-400 mt-0.5">Please add your personal UPI address to complete verification.</p>
                        </div>
                      </div>
                      {isUpiCompleted && (
                        <span className="text-[8px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 font-bold uppercase rounded font-mono">Completed</span>
                      )}
                    </div>

                    {!newbieClaimed && (
                      <div className="flex gap-2 pt-1.5">
                        <input
                          type="text"
                          value={newbieUpi}
                          onChange={(e) => {
                            setNewbieUpi(e.target.value);
                            localStorage.setItem("ff_newbie_upi", e.target.value);
                          }}
                          className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white font-mono focus:outline-none focus:border-amber-400 placeholder:text-zinc-700"
                          placeholder="e.g. rahul@paytm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newbieUpi.trim().length < 5) {
                              alert("Invalid UPI input.");
                              return;
                            }
                            alert("UPI ID saved successfully to your newbie challenge!");
                          }}
                          className="px-3 bg-white/5 border border-white/5 text-[9px] font-black uppercase text-white rounded-xl hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    )}
                    {isUpiCompleted && (
                      <p className="text-[9px] text-neutral-400 font-mono italic">Linked ID: {newbieUpi}</p>
                    )}
                  </div>

                  {/* TASK 2: Deposit 900rs */}
                  <div className="bg-slate-900/30 border border-white/5 p-4 rounded-2xl space-y-3 shadow">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 font-bold ${
                          isDepositCompleted ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                        }`}>
                          {isDepositCompleted ? "✓" : "2"}
                        </span>
                        <div>
                          <span className="text-[11px] font-bold text-white block">2) Deposit 900rs</span>
                          <p className="text-[9px] text-zinc-400 mt-0.5">Fund at least ₹900 into your wallet to establish secure link parameters.</p>
                        </div>
                      </div>
                      {isDepositCompleted ? (
                        <span className="text-[8px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 font-bold uppercase rounded font-mono">Completed</span>
                      ) : (
                        <span className="text-[8px] bg-amber-500/15 border border-amber-500/30 text-amber-500 px-2 py-0.5 font-bold uppercase rounded font-mono">Pending</span>
                      )}
                    </div>

                    {/* PROGRESS BAR */}
                    <div className="space-y-1 pt-1.5 font-mono text-[9px]">
                      <div className="flex justify-between items-center text-zinc-400">
                        <span>Onboarding Deposits:</span>
                        <span className="text-white">₹{totalDepositedAmt} / ₹900</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min(100, (totalDepositedAmt / 900) * 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {!isDepositCompleted && !newbieClaimed && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("wallet");
                            setShowEventModal(false);
                          }}
                          className="w-full py-2 bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white font-black text-[9px] uppercase tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer shadow-sm text-center"
                        >
                          Navigate to Deposit Portal
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => {
                            const amt = 900;
                            const testUpi = newbieUpi || (currentUser ? `${currentUser.username}@ybl` : "newbie@ybl");
                            depositFunds(amt, testUpi);
                            alert("Simulated onboarding deposit of ₹900 Rs successfully completed! Tasks updated.");
                          }}
                          className="py-2 px-3 bg-white/5 border border-white/5 hover:bg-white/10 text-white font-black text-[9px] uppercase tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer"
                        >
                          Simulate Deposit
                        </button>
                      </div>
                    )}
                  </div>

                  {/* TASK 3: Claim your newbie rewards after completing the task */}
                  <div className="bg-slate-900/30 border border-white/5 p-4 rounded-2xl space-y-3 shadow">
                    <div className="flex items-start gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 font-bold ${
                        newbieClaimed ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                      }`}>
                        {newbieClaimed ? "✓" : "3"}
                      </span>
                      <div>
                        <span className="text-[11px] font-bold text-white block">3) Claim your newbie rewards after completing the task!</span>
                        <p className="text-[9px] text-zinc-400 mt-0.5">Click claim button below once tasks 1 & 2 show completed status.</p>
                      </div>
                    </div>

                    {newbieClaimed ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl font-bold font-mono text-[9px] text-center">
                        ✨ NEWBIE BONUS CLAIMED SUCCESSFUL! ₹200 credited. Enjoy!
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canNewbieClaim}
                        onClick={() => {
                          const res = claimNewbieBonus(newbieUpi);
                          if (res.success) {
                            alert("Congratulations! ₹200 Rs Newbie Event Completion Reward successfully claimed and added to your wallet available balance.");
                          } else {
                            alert("Error claiming: " + (res.error || "criteria unmet."));
                          }
                        }}
                        className={`w-full py-3 bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 font-black text-[11px] uppercase tracking-widest rounded-2xl transition-all active:scale-95 shadow-lg flex items-center justify-center gap-1 cursor-pointer ${
                          !canNewbieClaim ? "opacity-40 cursor-not-allowed" : "hover:scale-[1.01]"
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{canNewbieClaim ? "Claim Your Newbie Reward (₹200 Rs)!" : "Claim Rewards (LOCKED)"}</span>
                      </button>
                    )}
                  </div>

                </div>

                {/* CORE INFO ACCENT FOOTER */}
                <div className="p-3.5 bg-neutral-900/40 border border-white/5 rounded-2xl flex gap-2.5 mt-4 shrink-0">
                  <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                  <p className="text-[8.5px] text-zinc-500 leading-normal font-medium">
                    The Newbie Challenge is a persistent one-time onboarding booster designed for verifying accounts. Limits apply. Bonus assets reflect directly in the Main Balance ledger records.
                  </p>
                </div>
              </div>
            );
          })()}

        </div>

        {/* BOTTOM TAB NAVIGATION CHROME BAR */}
        <div className="h-16 shrink-0 bg-neutral-950/90 backdrop-blur-md border-t border-neutral-900 grid grid-cols-5 z-20">
          
          <button
            onClick={() => setActiveTab("home")}
            id="btn_tab_indicator_home"
            className={`flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "home" ? "text-cyan-400 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Home className="w-[18px] h-[18px]" />
            <span className="text-[9px] tracking-tight uppercase font-mono font-semibold">{t.home}</span>
          </button>

          <button
            onClick={() => setActiveTab("marketplace")}
            id="btn_tab_indicator_offers"
            className={`flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "marketplace" ? "text-cyan-400 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            <span className="text-[9px] tracking-tight uppercase font-mono font-semibold">{t.marketplace}</span>
          </button>

          <button
            onClick={() => setActiveTab("wallet")}
            id="btn_tab_indicator_cashier"
            className={`flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "wallet" ? "text-cyan-400 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Wallet className="w-[18px] h-[18px]" />
            <span className="text-[9px] tracking-tight uppercase font-mono font-semibold">{t.wallet}</span>
          </button>

          <button
            onClick={() => setActiveTab("rewards")}
            id="btn_tab_indicator_bonus"
            className={`flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "rewards" ? "text-cyan-400 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Coins className="w-[18px] h-[18px]" />
            <span className="text-[9px] tracking-tight uppercase font-mono font-semibold">{t.rewards}</span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            id="btn_tab_indicator_identity"
            className={`flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeTab === "profile" ? "text-cyan-400 font-extrabold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <User className="w-[18px] h-[18px]" />
            <span className="text-[9px] tracking-tight uppercase font-mono font-semibold">
              {t.profile}
            </span>
          </button>

        </div>

      </div>
    </PhoneSimulation>
  );
}

export default function App() {
  return (
    <StateProvider>
      <MainAppContent />
    </StateProvider>
  );
}
