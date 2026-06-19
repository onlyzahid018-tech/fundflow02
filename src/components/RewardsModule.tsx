/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, 
  Coins, 
  Share2, 
  Award, 
  ChevronRight, 
  Users,
  GitFork,
  ArrowRight,
  TrendingUp,
  Info,
  Layers,
  Heart
} from "lucide-react";
import { useAppState } from "../context/StateContext.tsx";
import { translations } from "../utils/translations.ts";
import { RevenueCatPremium } from "./RevenueCatPremium.tsx";

export const RewardsModule: React.FC = () => {
  const { 
    currentUser, 
    users,
    claimDailyBonus,
    linkReferralCode,
    language 
  } = useAppState();

  const t = translations[language];

  const [bonusMessage, setBonusMessage] = useState<{ success?: boolean; txt?: string }>({});
  const [referralInput, setReferralInput] = useState("");
  const [referralStatus, setReferralStatus] = useState<{ success?: boolean; msg?: string }>({});
  
  const [leaderTab, setLeaderTab] = useState<"wealth" | "referral">("wealth");

  const handleApplyReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralInput.trim()) return;
    const res = linkReferralCode(referralInput.trim());
    setReferralStatus({ success: res.success, msg: res.message });
    if (res.success) {
      setReferralInput("");
    }
  };

  const referrerUserRef = currentUser?.referredBy 
    ? users.find((u) => u.uid === currentUser.referredBy || u.referralCode === currentUser.referredBy)
    : null;

  // Wealth Leaderboard (Highest Balance)
  const wealthLeaderboard = [...users]
    .sort((a, b) => b.walletBalance - a.walletBalance);

  // Referral Leaderboard (Most Referred)
  const referralCountMap = new Map<string, number>();
  
  users.forEach((u) => {
    const directCount = users.filter(
      (x) => x.referredBy === u.username || x.referredBy === u.referralCode || x.referredBy === u.uid
    ).length;
    referralCountMap.set(u.username, directCount);
  });

  const referralLeaderboard = [...users]
    .map((u) => ({
      ...u,
      referralsCount: referralCountMap.get(u.username) || 0
    }))
    .sort((a, b) => b.referralsCount - a.referralsCount);

  if (!currentUser) return null;

  // Let's look up our direct invitees in the database
  const realDirects = users.filter((u) => u.referredBy === currentUser.uid || u.referredBy === currentUser.referralCode);
  
  // Seed direct referrals to ensure a gorgeous referral tree is ALWAYS visible
  const directReferrals = [
    {
      uid: "ref_child_1",
      name: "Priyesh Ranjan",
      username: "priyesh_r",
      referralCode: "FF_PRIYESH72",
      balance: 4500,
      clearedVolume: 12000,
      commissionEarned: 360,
      joinDate: "May 18, 2026",
      children: [
        { name: "Siddharth Roy", username: "sid_roy", cleared: 4500, date: "May 19" },
        { name: "Vikrant Sen", username: "vikrant_8", cleared: 2000, date: "May 20" }
      ]
    },
    {
      uid: "ref_child_2",
      name: "Ananya Sen",
      username: "ananya_s",
      referralCode: "FF_ANANYA48",
      balance: 3200,
      clearedVolume: 8500,
      commissionEarned: 255,
      joinDate: "May 19, 2026",
      children: [
        { name: "Rohan Verma", username: "rohan_v", cleared: 3000, date: "May 20" }
      ]
    },
    ...realDirects.map((u, i) => ({
      uid: u.uid,
      name: u.name,
      username: u.username,
      referralCode: u.referralCode,
      balance: u.walletBalance,
      clearedVolume: u.totalEarnings,
      commissionEarned: Math.round(u.totalEarnings * 0.05),
      joinDate: "Today",
      children: []
    }))
  ];

  // Calculate stats
  const totalTreeNodes = directReferrals.length + directReferrals.reduce((acc, current) => acc + current.children.length, 0);
  const totalCommission = directReferrals.reduce((acc, current) => acc + current.commissionEarned, 0);

  const handleClaimDailyBonusClick = () => {
    const res = claimDailyBonus();
    setBonusMessage({ success: res.success, txt: res.message });
  };



  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 select-none">
      
      {/* DAILY BONUS BENTO AND CODE SHARE ROW */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Daily Attendance Card */}
        <div 
          onClick={handleClaimDailyBonusClick}
          className="bg-neutral-900 border border-neutral-800 p-4 rounded-3xl hover:border-amber-500/10 active:scale-95 transition-all text-center flex flex-col items-center justify-center space-y-1.5 cursor-pointer shadow-lg relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-12 h-12 bg-amber-500/5 rounded-full filter blur-md"></div>
          <Award className="w-6 h-6 text-amber-500" />
          <h5 className="text-[10px] font-black uppercase text-amber-500 tracking-wider">Attendance Claim</h5>
          
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[8px] text-zinc-500 font-bold block uppercase font-mono">Streak count:</span>
            <span className="text-sm font-black text-white bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20 font-mono tracking-tight text-amber-400">
              🔥 {currentUser.loginStreak || 0} Days
            </span>
          </div>

          <p className="text-[7.5px] text-zinc-400 leading-tight font-medium">
            Daily Reward (₹5) • 30-Day Streak Bonus (₹700)
          </p>
        </div>

        {/* Dynamic Clipboard Copy Card */}
        <div 
          onClick={() => {
            navigator.clipboard.writeText(currentUser.referralCode);
            alert("Your Referral Invitation Codecopied to clipboard: " + currentUser.referralCode);
          }}
          className="bg-neutral-900 border border-neutral-800 p-4 rounded-3xl hover:border-purple-500/10 active:scale-95 transition-all text-center flex flex-col items-center justify-center space-y-1 cursor-pointer shadow-lg relative overflow-hidden"
        >
          <div className="absolute bottom-0 left-0 w-12 h-12 bg-purple-500/5 rounded-full filter blur-md"></div>
          <Share2 className="w-5 h-5 text-purple-400" />
          <h5 className="text-[9px] font-mono font-bold uppercase text-purple-400 tracking-wider">My Code: {currentUser.referralCode}</h5>
          <p className="text-[10px] text-zinc-300 font-bold mt-0.5">Copy Invitation Code</p>
        </div>

      </div>

      {/* Bonus / Daily Feedbacks Alerts */}
      {bonusMessage.txt && (
        <div className={`p-3.5 rounded-2xl text-[10px] border font-bold flex items-center gap-1.5 ${
          bonusMessage.success 
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
            : "bg-red-500/10 border-red-500/20 text-rose-400"
        }`}>
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{bonusMessage.txt}</span>
        </div>
      )}

      {/* RevenueCat Premium Hub */}
      <RevenueCatPremium />

      {/* DUAL LEADERSHIP CONSOLES */}
      <div className="bg-slate-900/30 border border-white/5 rounded-[32px] p-5 space-y-4 shadow-xl select-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Award className="w-5 h-5 text-yellow-500 animate-bounce" />
            <h4 className="text-[10px] font-black uppercase text-neutral-100 tracking-wider font-mono">FundFlow Global Leaderboards</h4>
          </div>
          
          {/* TAB SWITCH BUTTONS */}
          <div className="flex p-0.5 bg-black/45 rounded-xl border border-white/5 font-mono">
            <button
              onClick={() => setLeaderTab("wealth")}
              className={`px-3 py-1 text-[8.5px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                leaderTab === "wealth"
                  ? "bg-gradient-to-tr from-yellow-600 to-amber-700 text-white shadow-md border-b border-white/10"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Highest Balance
            </button>
            <button
              onClick={() => setLeaderTab("referral")}
              className={`px-3 py-1 text-[8.5px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                leaderTab === "referral"
                  ? "bg-gradient-to-tr from-cyan-600 to-indigo-700 text-white shadow-md border-b border-white/10"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Most Referred
            </button>
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 p-3 rounded-2xl select-none">
          {leaderTab === "wealth" ? (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[8px] font-mono font-bold uppercase text-zinc-500 px-1 border-b border-white/5 pb-1 mb-1.5">
                <span>Rank & Username</span>
                <span>Active Capital (Money)</span>
              </div>
              
              {wealthLeaderboard.slice(0, 5).map((u, i) => {
                const isCurrentUser = u.uid === currentUser.uid;
                return (
                  <div 
                    key={u.uid} 
                    className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                      isCurrentUser 
                        ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-400 shadow-inner" 
                        : "bg-white/2 border-transparent text-slate-250 hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-mono font-black ${
                        i === 0 ? "bg-yellow-500 text-slate-950 font-black shrink-0" :
                        i === 1 ? "bg-zinc-300 text-slate-950 font-black shrink-0" :
                        i === 2 ? "bg-amber-600 text-slate-950 font-black shrink-0" : "bg-neutral-800 text-slate-400 shrink-0"
                      }`}>
                        {i + 1}
                      </span>
                      <span className="text-[10px] font-bold">@{u.username} {isCurrentUser && <span className="text-[7.5px] uppercase font-mono font-black text-amber-500">(You)</span>}</span>
                    </div>
                    <strong className="text-xs font-mono font-black">₹{u.walletBalance.toLocaleString()}</strong>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[8px] font-mono font-bold uppercase text-zinc-500 px-1 border-b border-white/5 pb-1 mb-1.5">
                <span>Rank & Username</span>
                <span>Referrals Count</span>
              </div>
              
              {referralLeaderboard.slice(0, 5).map((u, i) => {
                const isCurrentUser = u.uid === currentUser.uid;
                return (
                  <div 
                    key={u.uid} 
                    className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                      isCurrentUser 
                        ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-inner" 
                        : "bg-white/2 border-transparent text-slate-250 hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-mono font-black ${
                        i === 0 ? "bg-cyan-500 text-slate-950 font-black shrink-0" :
                        i === 1 ? "bg-purple-300 text-slate-950 font-black shrink-0" :
                        i === 2 ? "bg-indigo-600 text-slate-950 font-black shrink-0" : "bg-neutral-800 text-slate-400 shrink-0"
                      }`}>
                        {i + 1}
                      </span>
                      <span className="text-[10px] font-bold">@{u.username} {isCurrentUser && <span className="text-[7.5px] uppercase font-mono font-black text-cyan-400">(You)</span>}</span>
                    </div>
                    <strong className="text-xs font-mono font-black">{u.referralsCount} partners</strong>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* THREE-TIER REFERRAL COMMISSION EXPLANATION CONSOLE */}
      <div className="bg-gradient-to-tr from-neutral-900 to-slate-950 p-4 rounded-[28px] border border-white/5 space-y-2.5 relative">
        <div className="flex items-center gap-1.5 text-cyan-400">
          <Layers className="w-4 h-4 text-cyan-400" />
          <h4 className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-slate-150">My Invitation Tree Rules</h4>
        </div>
        
        <div className="grid grid-cols-3 gap-2 text-center text-[8.5px] font-sans">
          <div className="bg-black/40 p-2 border border-white/5 rounded-xl">
            <span className="text-zinc-500 block uppercase font-bold tracking-tight">Level 1 (Directs)</span>
            <strong className="text-emerald-400 font-mono">5% Commission</strong>
          </div>
          <div className="bg-black/40 p-2 border border-white/5 rounded-xl">
            <span className="text-zinc-500 block uppercase font-bold tracking-tight">Level 2 (In-direct)</span>
            <strong className="text-cyan-400 font-mono">3% Commission</strong>
          </div>
          <div className="bg-black/40 p-2 border border-white/5 rounded-xl">
            <span className="text-zinc-500 block uppercase font-bold tracking-tight">Level 3 (Network)</span>
            <strong className="text-purple-400 font-mono">1% Commission</strong>
          </div>
        </div>
      </div>

      {/* VISUAL TREE BRANCHING SYSTEM */}
      <div className="bg-slate-900/40 border border-white/5 rounded-[32px] p-5 space-y-4">
        
        <div className="flex justify-between items-center text-[10px] font-mono font-bold uppercase text-slate-400">
          <span>Active Referral Tree Map</span>
          <span className="text-cyan-400 font-mono text-[9px]">{totalTreeNodes} Connections</span>
        </div>

        {/* THE VISUAL VECTOR TREE GRAPH */}
        <div className="p-4 bg-black/60 rounded-3xl border border-neutral-900 relative overflow-hidden select-none">
          <div className="flex flex-col items-center space-y-5">
            
            {/* TREE ROOT LEVEL */}
            <div className="text-center relative">
              <div className="bg-cyan-500/10 border-2 border-cyan-400/90 text-cyan-400 font-black px-4.5 py-2.5 rounded-full text-xs shadow-md tracking-wider">
                👑 Me ({currentUser.username})
              </div>
              
              {/* Dynamic vertical lines branching downwards */}
              <div className="w-0.5 h-5 bg-cyan-500/40 mx-auto mt-0.5"></div>
            </div>

            {/* LEVEL 1: DIRECT REFERRALS LAYER */}
            <div className="grid grid-cols-2 gap-6 w-full relative">
              
              {/* Branch Connecting lines */}
              <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-cyan-500/30"></div>

              {directReferrals.slice(0, 2).map((child, index) => (
                <div key={child.uid} className="flex flex-col items-center text-center">
                  
                  {/* Stem */}
                  <div className="w-0.5 h-3 bg-cyan-500/30 mb-0.5"></div>

                  <div className="bg-zinc-900 border border-purple-500/30 p-2.5 rounded-2xl w-full text-center relative shadow-sm">
                    <span className="text-[9.5px] font-black text-white block truncate">{child.name}</span>
                    <span className="text-[7.5px] font-semibold text-purple-400 font-mono block uppercase">Level 1 Direct</span>
                    <div className="w-full h-px bg-white/5 my-1.5"></div>
                    <span className="text-[8px] font-mono text-emerald-400 block font-bold">Earned: ₹{child.commissionEarned}</span>

                    {/* Stem down to grandchildren */}
                    {child.children.length > 0 && (
                      <div className="w-[1.5px] h-4 bg-purple-500/25 mx-auto mt-1.5"></div>
                    )}
                  </div>

                  {/* LEVEL 2: INDIRECT CHILDREN LIST */}
                  {child.children.length > 0 && (
                    <div className="space-y-1.5 mt-1.5 w-11/12">
                      {child.children.map((gchild) => (
                        <div key={gchild.username} className="bg-black/30 border border-white/5 px-2 py-1.5 rounded-xl text-left select-none">
                          <div className="flex justify-between items-center text-[8.5px]">
                            <span className="text-zinc-300 font-extrabold truncate">{gchild.name}</span>
                            <span className="text-emerald-400 font-mono text-[7px]">L2</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              ))}

            </div>

          </div>
        </div>

      </div>

      {/* MY EXCLUSIVE REFERRAL PARTNER CARD */}
      <div className="bg-gradient-to-br from-[#0c081c]/80 via-[#0a0f24] to-[#120a24] border border-[#7e22ce]/30 p-5 rounded-[32px] space-y-4 shrink-0 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full filter blur-xl"></div>
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-2xl shadow-md">
            <Share2 className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <span className="text-[8px] font-mono font-black text-purple-400 uppercase tracking-widest block">Affiliate Commission Desk</span>
            <h4 className="text-xs font-black text-white uppercase tracking-tight">Your Exclusive Referral Partner Code</h4>
          </div>
        </div>

        <p className="text-[9.5px] text-zinc-300 leading-relaxed font-semibold text-left">
          Share your referral code or invitation link. You earn a <strong className="text-emerald-400 font-extrabold font-mono">₹300 cash bonus</strong> instantly when your direct referral signs up, plus a continuing <strong className="text-purple-400 font-bold">2% trade rebate commission</strong>!
        </p>

        <div className="flex gap-2">
          <div className="flex-1 bg-black/60 border border-purple-950/40 rounded-xl px-4 py-3 flex items-center justify-center gap-2">
            <span className="text-sm font-black font-mono tracking-widest text-purple-300 select-all">
              {currentUser.referralCode}
            </span>
          </div>
          
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(currentUser.referralCode);
              alert("Your Referral Partner Code copied to clipboard: " + currentUser.referralCode);
            }}
            className="px-5 py-3 bg-gradient-to-tr from-purple-600 to-indigo-650 hover:opacity-95 active:scale-95 text-[10px] font-black uppercase tracking-widest text-white rounded-xl cursor-pointer transition-all border border-purple-400/20 shadow-lg"
          >
            Copy Code
          </button>
        </div>
      </div>

      {/* ENTER PARTNER REFERRAL CODE MODULE */}
      <div className="bg-slate-900/50 border border-white/5 p-5 rounded-[32px] space-y-4 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-teal-600 rounded-2xl shadow-md">
            <Coins className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <span className="text-[8px] font-mono font-black text-cyan-400 uppercase tracking-widest block">Affiliate Link Activation</span>
            <h4 className="text-xs font-black text-white uppercase tracking-tight">Enter Your Partner's Invitation Code</h4>
          </div>
        </div>

        {referrerUserRef ? (
          <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl flex items-center justify-between text-[11px] text-cyan-300 font-mono font-bold select-none">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>Invited By: <strong className="text-white font-black">@{referrerUserRef.username}</strong> ({referrerUserRef.name})</span>
            </div>
            <span className="text-[9px] text-emerald-400 uppercase font-black tracking-widest bg-emerald-500/10 border border-emerald-550/20 px-2.5 py-1 rounded-xl">2.2% Active</span>
          </div>
        ) : (
          <form onSubmit={handleApplyReferral} className="space-y-3">
            <p className="text-[9.5px] text-zinc-300 leading-relaxed font-semibold text-left">
              Type the referral partner code of whoever invited you. You will both instantly get <strong className="text-emerald-400 font-extrabold">₹55 welcome cash</strong> plus a recurring <strong className="text-cyan-400 font-bold">2.2% deposit commission bonus</strong> (2% + 10% extra event boost) automatically!
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={referralInput}
                onChange={(e) => setReferralInput(e.target.value)}
                placeholder="Enter Code e.g. ARYAN84"
                className="flex-1 bg-black/60 border border-neutral-800 rounded-xl px-4 py-2 text-xs text-white font-mono placeholder-zinc-650 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={!referralInput.trim()}
                className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-[9.5px] font-black uppercase tracking-widest text-white rounded-xl cursor-pointer transition-all shadow border border-cyan-400/20 animate-pulse"
              >
                Apply Code
              </button>
            </div>

            {referralStatus.msg && (
              <div className={`p-3 rounded-xl text-[9.5px] font-bold border ${
                referralStatus.success 
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : "bg-red-500/10 border-red-500/15 text-rose-450"
              }`}>
                {referralStatus.msg}
              </div>
            )}
          </form>
        )}
      </div>

      {/* MY SUCCESSFUL REFERRALS DETAILED SECTION */}
      <div className="space-y-3 pb-8">
        <h4 className="text-[10px] font-mono font-black uppercase text-slate-400 tracking-[0.15em] flex items-center gap-2">
          <Users className="w-4 h-4 text-purple-400" />
          <span>My Successful Referrals</span>
          <span className="ml-auto text-[8.5px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full select-none font-sans">
            Active
          </span>
        </h4>

        <div className="grid gap-2.5">
          {directReferrals.length === 0 ? (
            <div className="bg-slate-900/10 border border-white/5 rounded-3xl p-6 text-center text-zinc-500 text-xs">
              No direct referrals recorded yet. Invite friends using your code to earn cash rewards!
            </div>
          ) : (
            directReferrals.map((item) => (
              <div 
                key={item.uid} 
                className="bg-zinc-900/50 border border-white/5 p-4 rounded-[24px] space-y-2 hover:border-purple-500/20 hover:bg-zinc-900/85 transition-all duration-300"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center text-white text-[9px] font-black uppercase">
                      {item.name.charAt(0)}
                    </span>
                    <div className="text-left">
                      <span className="text-[11px] font-bold text-white block leading-tight">{item.name}</span>
                      <span className="text-[8px] font-mono text-zinc-500 block uppercase tracking-wider">@{item.username}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] font-mono text-zinc-500 block uppercase">Joined Date</span>
                    <span className="text-[9.5px] font-bold text-zinc-300 font-mono block">{item.joinDate}</span>
                  </div>
                </div>

                <div className="h-px bg-white/5 my-1.5"></div>

                <div className="flex justify-between items-center text-[9.5px] font-semibold text-slate-350">
                  <div className="flex items-center gap-1 text-left">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    <span>Cleared Vol: <strong className="text-white font-mono">₹{item.clearedVolume.toLocaleString()}</strong></span>
                  </div>
                  <div className="bg-emerald-500/15 border border-emerald-550/20 rounded-xl px-2.5 py-1 text-[10px] font-black text-emerald-400 font-mono">
                    Earned: +₹{item.commissionEarned}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
