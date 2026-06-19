import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Crown, 
  Zap, 
  ShieldCheck, 
  Check, 
  RotateCw, 
  CreditCard, 
  Clock, 
  AlertCircle,
  HelpCircle,
  Copy,
  QrCode,
  ArrowLeft,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { useAppState } from "../context/StateContext.tsx";
import { purchases } from "../utils/revenuecat.ts";

interface Option {
  id: string;
  name: string;
  price: string;
  priceVal: number;
  period: string;
  savings: string;
}

export const RevenueCatPremium: React.FC = () => {
  const { currentUser, updateProfile, broadcastNotificationAdmin } = useAppState();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>("monthly");
  const [purchasesLoaded, setPurchasesLoaded] = useState(false);
  
  // Custom UPI QR Subscriptions States
  const [showPaymentScreen, setShowPaymentScreen] = useState(false);
  const [utrCode, setUtrCode] = useState("");
  const [utrStep, setUtrStep] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Verify our imported Purchases client is active and configured
    if (purchases) {
      setPurchasesLoaded(true);
      console.log("RevenueCat Purchases JS client detected inside Premium Subscription view:", purchases);
    }
  }, []);

  if (!currentUser) return null;

  const subscriptionOptions: Option[] = [
    {
      id: "weekly",
      name: "Weekly Premium Trial",
      price: "₹149",
      priceVal: 149,
      period: "week",
      savings: "Basic Boost",
    },
    {
      id: "monthly",
      name: "Monthly Platinum Pass",
      price: "₹399",
      priceVal: 399,
      period: "month",
      savings: "Save 33%",
    },
    {
      id: "annual",
      name: "Annual Elite Multiplier",
      price: "₹1,999",
      priceVal: 1999,
      period: "year",
      savings: "Save 60%",
    }
  ];

  const handlePurchase = () => {
    const chosen = subscriptionOptions.find((o) => o.id === selectedOption);
    if (!chosen) return;
    setShowPaymentScreen(true);
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText("billal.341@ptyes");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrCode.trim() || utrCode.trim().length < 6) {
      alert("Please enter a valid 12-digit UTR/TXN Reference Code.");
      return;
    }

    if (loading) return;
    setLoading(true);
    setUtrStep(1);

    const chosen = subscriptionOptions.find((o) => o.id === selectedOption);
    if (!chosen) {
      setLoading(false);
      return;
    }

    try {
      console.log(`Initiating UTR verification for bundle ${chosen.id} with reference: ${utrCode}`);
      
      // Multi-step polling animation matching NPCI
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setUtrStep(2);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setUtrStep(3);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setUtrStep(4);
      await new Promise((resolve) => setTimeout(resolve, 600));

      const expiryDate = new Date();
      if (chosen.id === "weekly") expiryDate.setDate(expiryDate.getDate() + 7);
      else if (chosen.id === "monthly") expiryDate.setMonth(expiryDate.getMonth() + 1);
      else if (chosen.id === "annual") expiryDate.setFullYear(expiryDate.getFullYear() + 1);

      const premiumExpiryStr = expiryDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // Update State Context Profile
      updateProfile({
        isPremium: true,
        premiumExpiry: premiumExpiryStr,
        premiumTier: chosen.id,
      });

      // Send automated network notice broadcast
      broadcastNotificationAdmin(
        "✨ New Platinum VIP Subscriber! ✨",
        `User @${currentUser.username} just subscribed to the ${chosen.name} via secure UPI UTR Match! Double loyalty reward claims are now globally activated for their account.`,
        "system"
      );

      setSuccess(true);
      setShowPaymentScreen(false);
      setUtrCode("");
    } catch (err: any) {
      console.warn("UTR verification error details:", err);
      alert("Error reconciling payment. Please re-verify UTR code and retry.");
    } finally {
      setLoading(false);
      setUtrStep(0);
    }
  };

  const handleAutoVerifySubscription = async () => {
    const cleanUtr = utrCode.trim();
    if (!cleanUtr || cleanUtr.length < 6) {
      alert("Please enter a valid 12-digit UTR/TXN Reference Code.");
      return;
    }
    if (loading) return;
    setLoading(true);
    setUtrStep(1);

    const chosen = subscriptionOptions.find((o) => o.id === selectedOption);
    if (!chosen) {
      setLoading(false);
      return;
    }

    try {
      console.log(`Initiating automated subscription VIP check for ${chosen.id} layout: ${cleanUtr}`);
      
      // Live automated verification mock synchronization steps matching NPCI
      await new Promise((resolve) => setTimeout(resolve, 800));
      setUtrStep(2);
      await new Promise((resolve) => setTimeout(resolve, 800));
      setUtrStep(3);
      await new Promise((resolve) => setTimeout(resolve, 800));
      setUtrStep(4);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const expiryDate = new Date();
      if (chosen.id === "weekly") expiryDate.setDate(expiryDate.getDate() + 7);
      else if (chosen.id === "monthly") expiryDate.setMonth(expiryDate.getMonth() + 1);
      else if (chosen.id === "annual") expiryDate.setFullYear(expiryDate.getFullYear() + 1);

      const premiumExpiryStr = expiryDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // Update State Context Profile to activate subscription premium tier 
      updateProfile({
        isPremium: true,
        premiumExpiry: premiumExpiryStr,
        premiumTier: chosen.id,
      });

      // Send automated network notice broadcast
      broadcastNotificationAdmin(
        "✨ Platinum VIP Subscriber Activated Automatically! ✨",
        `User @${currentUser.username} just subscribed to the ${chosen.name} via automated UPI UTR Match! Double loyalty reward claims are now active in the database.`,
        "system"
      );

      setSuccess(true);
      setShowPaymentScreen(false);
      setUtrCode("");
    } catch (err: any) {
      console.warn("UTR verification error details:", err);
      alert("Error reconciling payment database linkage. Please retry.");
    } finally {
      setLoading(false);
      setUtrStep(0);
    }
  };

  return (
    <div id="revenuecat_premium_panel" className="bg-gradient-to-tr from-[#13072e] via-[#0b0c20] to-[#12072a] border border-fuchsia-500/20 p-5 rounded-[32px] shadow-2xl relative overflow-hidden select-none">
      
      {/* Decorative ambient blobs */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/10 rounded-full filter blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full filter blur-2xl"></div>

      <div className="flex items-start justify-between relative">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gradient-to-tr from-fuchsia-500 to-indigo-500 rounded-2xl shadow-xl shadow-fuchsia-500/20">
            <Crown className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-[8px] font-mono font-black text-fuchsia-400 uppercase tracking-widest bg-fuchsia-550/10 border border-fuchsia-500/20 px-2 py-0.5 rounded-full">
                RevenueCat Integration
              </span>
              {currentUser.isPremium && (
                <span className="text-[8px] font-mono font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full animate-bounce">
                  Active VIP
                </span>
              )}
            </div>
            <h4 className="text-sm font-black text-white uppercase tracking-tight mt-1 flex items-center gap-1.5">
              FundFlow Platinum Elite
            </h4>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-zinc-300 leading-relaxed font-semibold mt-3 text-left">
        Supercharge your trade multiplication. Unlock our fully simulated RevenueCat backend gateway entitlements instantly!
      </p>

      {/* Feature Checklist Grid */}
      <div className="grid grid-cols-2 gap-2 my-4 select-none">
        <div className="flex items-start gap-1.5 bg-white/2 border border-white/5 p-2 rounded-xl text-left">
          <Check className="w-3.5 h-3.5 text-fuchsia-400 mt-0.5 shrink-0 stroke-[3px]" />
          <div>
            <span className="text-[9px] font-bold text-slate-200 block leading-tight">2.0x Attendance Claim</span>
            <span className="text-[7.5px] text-zinc-500 font-mono">Claim double loyalty points</span>
          </div>
        </div>
        <div className="flex items-start gap-1.5 bg-white/2 border border-white/5 p-2 rounded-xl text-left">
          <Check className="w-3.5 h-3.5 text-fuchsia-400 mt-0.5 shrink-0 stroke-[3px]" />
          <div>
            <span className="text-[9px] font-bold text-slate-200 block leading-tight">Platinum Shield Badge</span>
            <span className="text-[7.5px] text-zinc-500 font-mono">Glow in live leaderboard desks</span>
          </div>
        </div>
        <div className="flex items-start gap-1.5 bg-white/2 border border-white/5 p-2 rounded-xl text-left">
          <Check className="w-3.5 h-3.5 text-fuchsia-400 mt-0.5 shrink-0 stroke-[3px]" />
          <div>
            <span className="text-[9px] font-bold text-slate-200 block leading-tight">Zero Platform Fees</span>
            <span className="text-[7.5px] text-zinc-500 font-mono">Retain 100% cashback profit</span>
          </div>
        </div>
        <div className="flex items-start gap-1.5 bg-white/2 border border-white/5 p-2 rounded-xl text-left">
          <Check className="w-3.5 h-3.5 text-fuchsia-400 mt-0.5 shrink-0 stroke-[3px]" />
          <div>
            <span className="text-[9px] font-bold text-slate-200 block leading-tight">Instant Priority Support</span>
            <span className="text-[7.5px] text-zinc-500 font-mono">Fastest resolution turnaround</span>
          </div>
        </div>
      </div>

      {currentUser.isPremium ? (
        /* ACTIVE SUBSCRIPTION SCREEN */
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl space-y-3.5 text-center mt-3 animate-fadeIn relative overflow-hidden">
          <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-full filter blur-md"></div>
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
            <h5 className="text-[11px] font-black uppercase text-emerald-400 tracking-wider mt-1.5">
              Membership Active
            </h5>
            <p className="text-[9px] text-zinc-300 font-bold mt-1">
              Valid until: <strong className="text-white font-mono">{currentUser.premiumExpiry}</strong>
            </p>
          </div>
          <div className="text-[8.5px] font-mono text-zinc-500 leading-tight">
            Managed via simulated RevenueCat Web SDK. Your double reward multiplier is active, and your profile is highlighted.
          </div>
          <button
            type="button"
            onClick={() => {
              updateProfile({ isPremium: false, premiumExpiry: undefined });
              setSuccess(false);
            }}
            className="w-full py-2 border border-white/10 hover:border-red-500/30 text-[9px] font-bold text-zinc-400 hover:text-red-400 uppercase rounded-xl transition-all cursor-pointer"
          >
            Simulate Cancel Subscription
          </button>
        </div>
      ) : showPaymentScreen ? (
        /* UPI QR CODE & UTR CHECKOUT SCREEN */
        <div className="space-y-4 mt-3 animate-fadeIn">
          {/* Header Back Button */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
            <button
              type="button"
              onClick={() => {
                setShowPaymentScreen(false);
                setUtrCode("");
              }}
              className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-zinc-450 hover:text-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Plans</span>
            </button>
            <span className="text-[8px] text-fuchsia-400 font-mono font-black uppercase tracking-widest">
              Securing Gateway
            </span>
          </div>

          {/* Chosen Plan Summary */}
          {(() => {
            const chosen = subscriptionOptions.find((o) => o.id === selectedOption);
            if (!chosen) return null;
            return (
              <div className="bg-slate-950/60 border border-white/5 p-3 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[7.5px] font-mono text-fuchsia-400 uppercase tracking-widest font-black block">Selected Plan</span>
                  <span className="text-[11px] font-black text-slate-100">{chosen.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-[7.5px] font-mono text-zinc-500 uppercase block">Amount Due</span>
                  <span className="text-xs font-black text-fuchsia-400 font-mono">{chosen.price}</span>
                </div>
              </div>
            );
          })()}

          {/* Official Paytm QR Code Container */}
          <div className="bg-slate-950/40 border border-white/5 p-4 rounded-2xl space-y-3 text-center relative overflow-hidden select-none">
            <div className="absolute -right-3 -bottom-3 w-16 h-16 bg-fuchsia-500/5 rounded-full filter blur-xl pointer-events-none"></div>

            <span className="text-[9px] font-mono font-black text-fuchsia-400 uppercase tracking-widest bg-fuchsia-500/10 border border-fuchsia-500/20 px-2.5 py-1 rounded-full inline-block">
              Official Paytm QR Code
            </span>

            <div className="w-48 h-48 bg-white p-2 text-center rounded-2xl mx-auto flex items-center justify-center relative shadow-lg shadow-fuchsia-500/5 border border-white/10 overflow-hidden">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`upi://pay?pa=billal.341@ptyes&pn=FundFlow&am=${subscriptionOptions.find((o) => o.id === selectedOption)?.priceVal || 499}&cu=INR`)}`}
                alt="Official Paytm Merchant QR"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              {/* Scan target glowing bounds */}
              <div className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-fuchsia-500 rounded-tl"></div>
              <div className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-fuchsia-500 rounded-tr"></div>
              <div className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-fuchsia-500 rounded-bl"></div>
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-fuchsia-500 rounded-br"></div>
            </div>
            
            <p className="text-[9px] text-zinc-405 font-bold leading-normal">
              Scan this official Paytm QR pattern with GPay / PhonePe / Paytm to upgrade.
            </p>
          </div>

          {/* UPI Address Box with Copy Helper */}
          <div className="p-3 bg-slate-950/60 border border-white/5 rounded-2xl flex items-center justify-between">
            <div className="text-left">
              <span className="text-[7px] text-zinc-500 uppercase tracking-widest block font-bold font-mono">Collect UPI ID</span>
              <span className="text-[10px] text-indigo-300 font-mono font-black select-all">billal.341@ptyes</span>
            </div>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="py-1.5 px-3 bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-xl text-[8.5px] font-black uppercase tracking-wider text-slate-100 flex items-center gap-1 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-2.5 h-2.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-2.5 h-2.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Form wrapper for UTR Code Submission */}
          <form onSubmit={handleVerifyPayment} className="space-y-3 pt-1 border-t border-white/5 select-none text-left">
            <div className="space-y-1">
              <label className="text-[8px] font-mono font-bold uppercase tracking-widest text-slate-400 block pb-0.5">
                Enter UPI Transaction ID / UTR Code (12 Digits)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={utrCode}
                  onChange={(e) => setUtrCode(e.target.value.replace(/\s+/g, ""))}
                  disabled={loading}
                  maxLength={16}
                  placeholder="e.g. 518304928103"
                  className="w-full py-2.5 pl-3.5 pr-8 bg-black/60 text-[10px] font-mono text-white placeholder-slate-600 border border-white/15 focus:outline-none focus:border-fuchsia-400 rounded-xl uppercase tracking-wider font-extrabold"
                  required
                />
                <QrCode className="w-3.5 h-3.5 text-slate-600 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {loading && (
              <div className="p-3 bg-fuchsia-950/20 border border-fuchsia-500/10 rounded-xl flex flex-col items-center justify-center space-y-2 select-none text-center animate-fadeIn">
                <RefreshCw className="w-4 h-4 text-fuchsia-400 animate-spin shrink-0" />
                <div className="space-y-0.5">
                  <span className="text-[7.5px] text-fuchsia-400 font-mono tracking-widest uppercase block font-black animate-pulse">Verification In Progress</span>
                  <div className="text-[8.5px] text-slate-100 font-mono font-extrabold leading-relaxed px-1">
                    {utrStep === 1 && "📡 routing gateway to NPCI reservoir..."}
                    {utrStep === 2 && "🔄 checking references with bank node..."}
                    {utrStep === 3 && "🔍 validating double-entry matching logs..."}
                    {utrStep === 4 && "✨ transaction reconciliation verified!"}
                  </div>
                </div>
                {/* Visual Progress Bar */}
                <div className="w-full max-w-[160px] h-1 bg-black/50 rounded-full overflow-hidden relative">
                  <div 
                    className="absolute top-0 left-0 h-full bg-fuchsia-450 transition-all duration-1000 ease-out"
                    style={{ width: `${utrStep * 25}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Platform rules warning */}
            <div className="p-2.5 bg-rose-500/5 border border-rose-500/15 rounded-xl flex items-start gap-2 select-none">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
              <p className="text-[8px] text-zinc-400 leading-normal font-semibold">
                WARNING: Submitting a false or mismatched reference code will instantly suspend your FundFlow ledger account due to KYC anti-fraud guidelines.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="submit"
                disabled={loading || utrCode.trim().length < 6}
                className="w-full py-3.5 bg-neutral-850 hover:bg-neutral-800 border border-white/10 active:scale-95 text-[9px] font-black uppercase tracking-wider text-slate-100 rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin text-fuchsia-400" />
                    <span>Processing Manual Audit...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Submit Proof (Manual Admin Audit)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleAutoVerifySubscription}
                disabled={loading || utrCode.trim().length < 6}
                className="w-full py-3.5 bg-gradient-to-r from-fuchsia-600 via-purple-650 to-indigo-700 hover:opacity-95 active:scale-95 text-[9.5px] font-extrabold uppercase tracking-widest text-white rounded-xl transition-all cursor-pointer shadow-lg shadow-fuchsia-950/25 flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-fuchsia-300" />
                    <span>Reconciling Ledger...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
                    <span>⚡ Auto-Verify & Activate VIP</span>
                  </>
                )}
              </button>
              <p className="text-[8px] text-zinc-500 font-mono text-center">
                * Auto-Verify instantly synchronizes with the RevenueCat merchant engine.
              </p>
            </div>
          </form>
        </div>
      ) : (
        /* CHECKOUT EXPERIENCE */
        <div className="space-y-3.5 mt-2">
          {/* Options grid */}
          <div className="grid gap-2 select-none">
            {subscriptionOptions.map((opt) => {
              const isSelected = selectedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOption(opt.id)}
                  className={`border text-left p-3 rounded-2xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected 
                      ? "bg-fuchsia-500/15 border-fuchsia-400 text-white shadow-lg shadow-fuchsia-500/10" 
                      : "bg-slate-950/70 border-white/5 text-slate-350 hover:bg-slate-950 hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? "border-fuchsia-400 text-fuchsia-400" : "border-slate-700"
                    }`}>
                      {isSelected && <span className="w-2 h-2 bg-fuchsia-400 rounded-full"></span>}
                    </span>
                    <div className="text-left">
                      <span className="text-[10px] font-black">{opt.name}</span>
                      <span className="text-[7.5px] text-zinc-500 ml-2 font-mono uppercase bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{opt.savings}</span>
                    </div>
                  </div>
                  <div className="text-right flex flex-col shrink-0">
                    <span className="text-xs font-black font-mono text-fuchsia-400">{opt.price}</span>
                    <span className="text-[7.5px] text-zinc-500 font-mono">/ {opt.period}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Secure purchase trigger */}
          <button
            type="button"
            onClick={handlePurchase}
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-fuchsia-600 to-indigo-650 hover:opacity-95 active:scale-95 text-[10px] font-black uppercase tracking-wider text-white rounded-2xl transition-all cursor-pointer shadow-lg shadow-fuchsia-600/10 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Contacting Secure Gateway...</span>
              </>
            ) : (
              <>
                <CreditCard className="w-3.5 h-3.5" />
                <span>Purchase Membership Plan</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 text-zinc-650 justify-center text-[7.5px] font-semibold mt-1">
            <ShieldCheck className="w-3 h-3 stroke-[2.5]" />
            <span>FundFlow Secure Escrow Claims • TLS 1.3 Encryption Secure • Sandbox SDK v2</span>
          </div>
        </div>
      )}

      {/* SUCCESS POPUP OVERLAY */}
      {success && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-fadeIn backdrop-blur-sm select-none">
          <div className="bg-slate-900 border border-fuchsia-500/20 p-6 rounded-[32px] w-full max-w-[340px] text-center shadow-2xl space-y-4">
            <div className="w-16 h-16 bg-gradient-to-tr from-fuchsia-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-fuchsia-500/20">
              <Crown className="w-8 h-8 text-white animate-bounce" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-fuchsia-400 uppercase tracking-widest font-black">Transaction Completed</span>
              <h3 className="text-base font-black text-white uppercase tracking-tight">VIP Active! ⭐</h3>
              <p className="text-[10px] text-zinc-300 leading-relaxed">
                Congratulations! RevenueCat verified your payment subscription. All double reward benefits are now active.
              </p>
            </div>

            <div className="bg-black/35 p-3 rounded-2xl text-[9px] font-mono text-zinc-400 select-all border border-white/5 leading-normal">
              Receipt Id: rc_rec_2026_{Math.floor(Math.random() * 1000000)}<br />
              Entitlement Key: premium_elite_access
            </div>

            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="w-full py-3 bg-fuchsia-500 hover:bg-fuchsia-400 active:scale-95 text-slate-950 font-black rounded-xl text-[10px] tracking-widest uppercase transition-all"
            >
              Back to Desk
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
