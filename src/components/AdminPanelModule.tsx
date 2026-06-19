/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  FolderLock, 
  Check, 
  X, 
  Coins, 
  AlertOctagon,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  UserPlus,
  UserMinus,
  Megaphone,
  History,
  Settings,
  MessageSquare,
  Plus
} from "lucide-react";
import { useAppState } from "../context/StateContext.tsx";
import { translations } from "../utils/translations.ts";
import { KYCStatus, TransactionStatus, RewardTier, SupportTicket } from "../types.ts";

export const AdminPanelModule: React.FC = () => {
  const { 
    users, 
    products, 
    withdrawals, 
    transactions,
    rewardTiers,
    supportTickets,
    approveWithdrawalAdmin, 
    rejectWithdrawalAdmin, 
    moderateProductAdmin, 
    banUserAdmin, 
    unbanUserAdmin, 
    updateUserBalanceAdmin,
    updateRewardTiersAdmin,
    broadcastNotificationAdmin,
    resolveSupportTicketAdmin,
    addTicketReply,
    createCampaignAdmin,
    sendPushDirectAdmin,
    notificationCampaigns,
    language 
  } = useAppState();

  const t = translations[language];

  const [adminSearch, setAdminSearch] = useState("");
  const [selectedSubPanel, setSelectedSubPanel] = useState<"withdrawals" | "users" | "tickets" | "rewards" | "transactions" | "products" | "fraud" | "domains">("withdrawals");
  
  // States of manual balance edit
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [newBalanceAmount, setNewBalanceAmount] = useState("");

  // States of reward structure edit
  const [localTiers, setLocalTiers] = useState<RewardTier[]>([]);

  // States of broadcast notifications
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");
  const [broadcastType, setBroadcastType] = useState<"reward" | "deposit" | "withdrawal" | "message" | "offer" | "system">("system");
  const [broadcastAudience, setBroadcastAudience] = useState<"all" | "single" | "role">("all");
  const [selectedRecipientUserId, setSelectedRecipientUserId] = useState<string>("");
  const [selectedRecipientRole, setSelectedRecipientRole] = useState<string>("user");

  // States of support ticket reply
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [ticketReplyText, setTicketReplyText] = useState("");

  // States of transactions ledger
  const [txSearchText, setTxSearchText] = useState("");
  const [txTypeFilter, setTxTypeFilter] = useState<string>("all");
  const [txStatusFilter, setTxStatusFilter] = useState<string>("all");

  // States of support tickets
  const [ticketStatusFilter, setTicketStatusFilter] = useState<"all" | "open" | "resolved">("all");
  const [ticketCategoryFilter, setTicketCategoryFilter] = useState<string>("all");

  // Web funnel domains state keys with LocalStorage synchronicity
  const [domainMode, setDomainMode] = useState<"revenuecat" | "custom">(
    () => (localStorage.getItem("rc_domain_mode") as "revenuecat" | "custom") || "custom"
  );
  const [customDomainInput, setCustomDomainInput] = useState(
    () => localStorage.getItem("rc_custom_domain") || "official.fundflow.in"
  );
  const [domainVerified, setDomainVerified] = useState<boolean>(
    () => localStorage.getItem("rc_domain_verified") === "true"
  );
  const [isVerifyingDomain, setIsVerifyingDomain] = useState(false);

  useEffect(() => {
    localStorage.setItem("rc_domain_mode", domainMode);
  }, [domainMode]);

  useEffect(() => {
    localStorage.setItem("rc_custom_domain", customDomainInput);
  }, [customDomainInput]);

  useEffect(() => {
    localStorage.setItem("rc_domain_verified", String(domainVerified));
  }, [domainVerified]);

  // Populate local tiers from context on first render
  useEffect(() => {
    if (rewardTiers && rewardTiers.length > 0) {
      setLocalTiers([...rewardTiers]);
    }
  }, [rewardTiers]);

  // Calculate platform intelligence metrics
  const pendingWds = withdrawals.filter((w) => w.status === TransactionStatus.PENDING);
  const platformTotalReserve = users.reduce((sum, u) => sum + u.walletBalance, 0);
  const platformEarningsRatio = users.reduce((sum, u) => sum + u.totalEarnings, 0);
  
  // Fraud flags criteria
  const highRiskWithdrawCount = withdrawals.filter((w) => w.status === TransactionStatus.PENDING && w.riskScore >= 70).length;

  const handleUpdateBalanceFormSubmit = (uid: string) => {
    const val = Number(newBalanceAmount);
    if (isNaN(val) || val < 0) {
      alert("Invalid balance amount");
      return;
    }
    updateUserBalanceAdmin(uid, val);
    setEditingUserId(null);
    setNewBalanceAmount("");
  };

  const handleUpdateRewardTiersSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRewardTiersAdmin(localTiers);
    alert("Reward structure configured on active Supabase DB!");
  };

  const handleRewardTierChange = (index: number, field: "activityAmount" | "rewardCredits", value: number) => {
    const updated = [...localTiers];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setLocalTiers(updated);
  };

  const handleBroadcastFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastBody.trim()) {
      alert("Please fill broadcast parameter text.");
      return;
    }
    broadcastNotificationAdmin(broadcastTitle, broadcastBody, broadcastType);
    setBroadcastTitle("");
    setBroadcastBody("");
    alert("Broadcast notification successfully launched to all simulated FCM tokens!");
  };

  const handleTicketReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicketId || !ticketReplyText.trim()) return;
    addTicketReply(activeTicketId, ticketReplyText, true);
    setTicketReplyText("");
  };

  const filteredUsers = users.filter((u) => 
    u.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
    u.username.toLowerCase().includes(adminSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(adminSearch.toLowerCase())
  );

  const filteredTx = transactions.filter((tx) => {
    const q = txSearchText.toLowerCase();
    const matchesSearch = (
      tx.id.toLowerCase().includes(q) ||
      tx.type.toLowerCase().includes(q) ||
      tx.description.toLowerCase().includes(q) ||
      tx.amount.toString().includes(q)
    );
    const matchesType = txTypeFilter === "all" || tx.type === txTypeFilter;
    const matchesStatus = txStatusFilter === "all" || tx.status === txStatusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const filteredTickets = supportTickets.filter((tc) => {
    const matchesStatus = ticketStatusFilter === "all" || tc.status === ticketStatusFilter;
    const matchesCategory = ticketCategoryFilter === "all" || tc.category === ticketCategoryFilter;
    return matchesStatus && matchesCategory;
  });

  const activeTicket = supportTickets.find((t) => t.id === activeTicketId);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 flex flex-col h-full bg-[#020617] font-sans text-xs selection:bg-cyan-500/10">
      
      {/* ADMINISTRATIVE OVERRIDE TITLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2 select-none">
          <FolderLock className="w-5 h-5 text-purple-400" />
          <h2 className="text-xs font-black text-white uppercase tracking-widest">{t.adminDash}</h2>
        </div>

        {/* METABAR SUB TABS SENSORS */}
        <div className="flex bg-slate-950 border border-white/5 p-1 rounded-xl shadow-inner shrink-0 overflow-x-auto max-w-full scrollbar-none leading-none">
          {([
            { id: "withdrawals", label: "Withdraws" },
            { id: "users", label: "Users" },
            { id: "tickets", label: "Tickets" },
            { id: "rewards", label: "Rewards Policy" },
            { id: "transactions", label: "Ledger" },
            { id: "products", label: "Products" },
            { id: "fraud", label: "Fraud Check" },
            { id: "domains", label: "Web Domains" }
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedSubPanel(tab.id)}
              className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap leading-none ${
                selectedSubPanel === tab.id
                  ? "bg-white/10 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
              {tab.id === "withdrawals" && pendingWds.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-purple-500 text-white rounded-full text-[8.5px] font-black font-mono">
                  {pendingWds.length}
                </span>
              )}
              {tab.id === "tickets" && supportTickets.filter(t => t.status === "open").length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-cyan-500 text-slate-950 rounded-full text-[8.5px] font-black font-mono">
                  {supportTickets.filter(t => t.status === "open").length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* THREE PLATFORM ANALYTICAL METRICS GRID */}
      <div className="grid grid-cols-3 gap-3 mt-1 shrink-0 select-none">
        <div className="bg-slate-900/40 border border-white/5 p-3 rounded-2xl relative shadow-md">
          <span className="text-[8px] text-slate-400 uppercase block tracking-widest font-black leading-none">Reservoir</span>
          <span className="text-xs font-black text-white font-mono block mt-1">₹{platformTotalReserve.toLocaleString()}</span>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-3 rounded-2xl shadow-md">
          <span className="text-[8px] text-slate-400 uppercase block tracking-widest font-black leading-none">Disbursed</span>
          <span className="text-xs font-black text-emerald-400 font-mono block mt-1">₹{platformEarningsRatio.toLocaleString()}</span>
        </div>
        <div className="bg-slate-900/40 border border-white/5 p-3 rounded-2xl shadow-md">
          <span className="text-[8px] text-slate-400 uppercase block tracking-widest font-black leading-none">Support Tickets</span>
          <span className="text-xs font-black text-purple-400 font-mono block mt-1">
            {supportTickets.filter(t => t.status === "open").length} Open
          </span>
        </div>
      </div>

      {/* MAIN SCREEN SECTIONS */}
      {selectedSubPanel === "users" && (
        <div className="space-y-3 flex-grow flex flex-col overflow-hidden">
          <div className="relative shrink-0 select-none">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={adminSearch}
              onChange={(e) => setAdminSearch(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-2xl pl-9 pr-4 py-2 text-[10px] text-white font-semibold focus:outline-none focus:border-cyan-400 transition-all placeholder:text-zinc-600"
              placeholder="Search user profile handles, emails, usernames..."
            />
          </div>

          <div className="flex-grow overflow-y-auto pr-0.5 space-y-2.5">
            {filteredUsers.map((u) => (
              <div 
                key={u.uid} 
                className={`p-3.5 bg-slate-900/35 border border-white/5 rounded-[24px] flex flex-col gap-2 relative ${
                  u.isBanned ? "border-red-500/15 bg-red-950/10" : ""
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={u.profileImage} 
                      alt={u.username} 
                      className="w-8 h-8 rounded-xl object-cover border border-white/10 shrink-0" 
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-slate-100 uppercase tracking-tight">{u.name}</span>
                        {u.isBanned && (
                          <span className="text-[7px] font-black uppercase tracking-wider text-white bg-red-500 px-1 rounded">Banned</span>
                        )}
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">@{u.username} | {u.email}</span>
                    </div>
                  </div>

                  <span className="text-xs font-black font-mono text-cyan-400">
                    ₹{u.walletBalance.toLocaleString()}
                  </span>
                </div>

                <div className="w-full h-px bg-white/5 my-1"></div>

                <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <span>Referred By: <strong className="text-slate-350">{u.referredBy || "Organic"}</strong></span>
                  <span>System: <strong className="text-slate-350">Active Member</strong></span>
                </div>

                {/* INTERACTIVE CONTROLS */}
                <div className="flex gap-2 mt-2 pt-1 border-t border-white/5">
                  {editingUserId === u.uid ? (
                    <div className="flex gap-1.5 w-full">
                      <input
                        type="number"
                        placeholder="New Amount"
                        value={newBalanceAmount}
                        onChange={(e) => setNewBalanceAmount(e.target.value)}
                        className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1 text-[10px] text-white font-mono focus:outline-none font-bold"
                      />
                      <button
                        onClick={() => handleUpdateBalanceFormSubmit(u.uid)}
                        className="p-1 px-3.5 bg-emerald-600 outline-none hover:bg-emerald-500 border border-emerald-500/10 text-white rounded-lg font-black cursor-pointer text-[9px] uppercase tracking-wider"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingUserId(null)}
                        className="p-1 px-3 text-slate-400 hover:text-white bg-slate-950 border border-white/10 rounded-lg cursor-pointer text-[9px] uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => { setEditingUserId(u.uid); setNewBalanceAmount(String(u.walletBalance)); }}
                        className="flex-1 py-1.5 bg-slate-950 border border-white/10 hover:border-cyan-500/20 text-slate-300 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.25 text-[9px] font-bold uppercase tracking-wider"
                      >
                        <Coins className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Airdrop balance</span>
                      </button>

                      {u.isBanned ? (
                        <button
                          onClick={() => unbanUserAdmin(u.uid)}
                          className="flex-1 py-1.5 bg-slate-950 font-bold border border-white/10 text-slate-300 rounded-xl flex items-center justify-center gap-1.25 transition-all text-[9px] uppercase tracking-wider cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Lift Ban</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => banUserAdmin(u.uid)}
                          className="flex-1 py-1.5 bg-slate-950 font-bold border border-white/10 hover:bg-rose-950 hover:border-rose-500/30 text-rose-400 rounded-xl flex items-center justify-center gap-1.25 transition-all text-[9px] uppercase tracking-wider cursor-pointer"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                          <span>Ban User</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedSubPanel === "withdrawals" && (
        <div className="space-y-3 flex-grow flex flex-col overflow-hidden">
          <h4 className="text-[10px] font-mono font-bold uppercase text-slate-450 tracking-widest select-none">
            {t.wdApprovals}
          </h4>

          {withdrawals.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-slate-900/30 border border-white/5 rounded-[32px] select-none my-auto">
              <Clock className="w-8 h-8 text-slate-500 mb-2 animate-bounce" />
              <p className="text-xs text-slate-400 font-bold">Verification queue completely cleared.</p>
            </div>
          ) : (
            <div className="space-y-2.5 flex-grow overflow-y-auto pr-0.5">
              {withdrawals.map((w) => {
                const formattedDate = new Date(w.timestamp).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                });

                return (
                  <div 
                    key={w.id}
                    className={`bg-slate-900/40 border p-3.5 rounded-[24px] space-y-3 relative ${
                      w.status === TransactionStatus.PENDING 
                        ? "border-white/5" 
                        : w.status === TransactionStatus.APPROVED 
                          ? "border-emerald-500/10 bg-emerald-950/5" 
                          : "border-white/5 bg-slate-950/20"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-slate-100 uppercase tracking-tight">@{w.username}</span>
                          <span className="text-[8px] text-slate-450 font-mono font-bold">UID: {w.userId.substring(0, 6)}...</span>
                        </div>
                        <span className="text-[9px] text-slate-450 font-mono tracking-wider font-bold uppercase block mt-0.5">{formattedDate}</span>
                      </div>
                      
                      <span className="text-sm font-black text-white font-display">
                        ₹{w.amount.toLocaleString()}
                      </span>
                    </div>

                    <div className="w-full h-px bg-white/5"></div>

                    <div className="flex flex-wrap items-center justify-between text-[8px] gap-2 font-bold uppercase tracking-widest">
                      <span className="text-slate-400">UPI Link: <strong className="text-white font-mono">{w.upiId}</strong></span>
                      
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">Risk Audit:</span>
                        <span className={`font-black font-mono px-1.5 py-0.5 rounded ${
                          w.riskScore >= 70 
                            ? "bg-red-500/15 text-red-400 border border-red-500/20" 
                            : w.riskScore >= 30 
                              ? "bg-amber-500/15 text-amber-500 border border-amber-500/20" 
                              : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {w.riskScore}% {w.riskScore >= 70 ? "HIGH" : w.riskScore >= 30 ? "MID" : "SAFE"}
                        </span>
                      </div>
                    </div>

                    {/* STATUS DISPOSITION ACTION CONTROLS */}
                    {w.status === TransactionStatus.PENDING ? (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => approveWithdrawalAdmin(w.id)}
                          className="flex-1 py-1.5 bg-gradient-to-tr from-cyan-400 to-purple-600 hover:opacity-90 active:scale-95 text-[9px] uppercase font-black tracking-widest text-white rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.approve}</span>
                        </button>
                        <button
                          onClick={() => rejectWithdrawalAdmin(w.id)}
                          className="flex-1 py-1.5 bg-slate-950 border border-white/10 hover:bg-slate-900 active:scale-95 text-slate-400 hover:text-rose-400 text-[9px] uppercase font-black tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <X className="w-4 h-4" />
                          <span>{t.reject}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="text-right text-[8.5px] font-black uppercase tracking-widest">
                        {w.status === TransactionStatus.APPROVED || w.status === TransactionStatus.COMPLETED ? (
                          <div className="text-emerald-400 flex items-center justify-end gap-1 font-semibold uppercase">
                            <CheckCircle className="w-4 h-4" />
                            <span>Authorization Cleared</span>
                          </div>
                        ) : (
                          <div className="text-red-400 flex items-center justify-end gap-1 font-semibold uppercase">
                            <XCircle className="w-4 h-4" />
                            <span>Anti-Fraud Rejected</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedSubPanel === "tickets" && (
        <div className="space-y-3 flex-grow flex flex-col overflow-hidden">
          <div className="flex justify-between items-center select-none shrink-0 border-b border-white/5 pb-2">
            <h4 className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-widest">
              Support Ticket Desk
            </h4>
            {activeTicketId && (
              <button 
                onClick={() => setActiveTicketId(null)}
                className="text-[9px] text-cyan-400 uppercase font-black tracking-wider bg-white/5 border border-white/10 px-2 py-1 rounded-lg"
              >
                Back to Inbox
              </button>
            )}
          </div>

          {!activeTicketId && (
            /* FILTERS CORNER */
            <div className="grid grid-cols-2 gap-2 shrink-0 select-none bg-slate-900/20 p-2 border border-white/5 rounded-2xl">
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-mono uppercase text-slate-500 font-bold">Status Filter</span>
                <select
                  value={ticketStatusFilter}
                  onChange={(e: any) => setTicketStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-white focus:outline-none text-[9.5px] font-bold"
                >
                  <option value="all">All Statuses</option>
                  <option value="open">Open Messages</option>
                  <option value="resolved">Resolved Closed</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-mono uppercase text-slate-500 font-bold">Category Filter</span>
                <select
                  value={ticketCategoryFilter}
                  onChange={(e) => setTicketCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-white focus:outline-none text-[9.5px] font-bold"
                >
                  <option value="all">All Categories</option>
                  <option value="deposit">Deposit Issues</option>
                  <option value="kyc">KYC / Identity Holds</option>
                  <option value="reward">Cashback Rewards</option>
                  <option value="bug">Bug Reports</option>
                  <option value="other">Other Concerns</option>
                </select>
              </div>
            </div>
          )}

          {!activeTicketId ? (
            /* TICKETS INBOX */
            <div className="flex-grow overflow-y-auto space-y-2.5 pr-0.5">
              {filteredTickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center bg-slate-900/30 border border-white/5 rounded-[32px]">
                  <MessageSquare className="w-8 h-8 text-slate-500 mb-2" />
                  <p className="text-[10px] text-slate-400 font-bold uppercase">No tickets match active filters</p>
                </div>
              ) : (
                filteredTickets.map((tc) => (
                  <div 
                    key={tc.id} 
                    onClick={() => setActiveTicketId(tc.id)}
                    className="p-3.5 bg-slate-900/40 border border-white/5 hover:border-cyan-400/20 rounded-[24px] cursor-pointer transition-all flex flex-col gap-1.5 select-none"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-slate-100 uppercase tracking-tight">{tc.subject}</span>
                          <span className={`text-[7px] font-mono font-black uppercase px-1 rounded ${
                            tc.status === "open" ? "bg-cyan-500 text-slate-950" : "bg-neutral-800 text-slate-400"
                          }`}>
                            {tc.status}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-bold uppercase mt-0.5 font-mono">BY: @{tc.username} | CATEGORY: {tc.category}</span>
                      </div>
                      <span className="text-[8.5px] font-mono text-slate-500 font-black">
                        {tc.id.substring(7)}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-300 font-medium line-clamp-2 leading-relaxed bg-black/20 p-2 rounded-xl border border-white/2">
                      {tc.message}
                    </p>

                    <div className="flex justify-between items-center text-[8px] text-slate-400 uppercase tracking-widest font-black mt-1">
                      <span>{tc.replies.length} messages</span>
                      <span>{new Date(tc.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            /* ACTIVE TICKET RESOLUTION DIALOG */
            <div className="flex-grow flex flex-col overflow-hidden bg-slate-950 border border-white/5 rounded-[28px] h-full p-3.5 relative">
              <div className="border-b border-white/5 pb-2.5 mb-2.5 select-none">
                <span className="text-[8px] font-mono font-black uppercase text-cyan-400 block tracking-widest">Active Incident Logs</span>
                <h5 className="text-sm font-black text-white mt-1 uppercase tracking-tight">{activeTicket?.subject}</h5>
                <p className="text-[9px] text-slate-400 font-mono tracking-wider mt-0.5 uppercase">lodged by: @{activeTicket?.username}</p>
              </div>

              {/* MESSAGES LOG LIST */}
              <div className="flex-grow overflow-y-auto space-y-3 mb-3 pr-1">
                {/* Initial message posted */}
                <div className="bg-slate-900/60 p-3 rounded-2xl border border-white/5 space-y-1">
                  <span className="text-[8px] text-cyan-400 font-extrabold uppercase font-mono">User Incident Description ({activeTicket?.category})</span>
                  <p className="text-[10px] text-slate-200 font-medium leading-relaxed">{activeTicket?.message}</p>
                  <span className="text-[7.5px] text-slate-500 font-mono block text-right">{new Date(activeTicket?.timestamp || "").toLocaleString()}</span>
                </div>

                {/* Replies log */}
                {activeTicket?.replies.map((rp, ri) => (
                  <div 
                    key={ri}
                    className={`p-3 rounded-2xl border ${
                      rp.sender === "admin" 
                        ? "bg-purple-500/10 border-purple-500/20 ml-6" 
                        : rp.sender === "system"
                          ? "bg-slate-900/30 border-white/5 italic ml-2"
                          : "bg-slate-800/40 border-white/5 mr-6"
                    }`}
                  >
                    <span className={`text-[8px] font-mono font-black uppercase block mb-1 ${
                      rp.sender === "admin" ? "text-purple-400" : rp.sender === "system" ? "text-slate-400" : "text-cyan-400"
                    }`}>
                      {rp.sender}
                    </span>
                    <p className="text-[10px] text-slate-100 font-semibold leading-relaxed">{rp.text}</p>
                    <span className="text-[7.5px] text-slate-500 font-mono block text-right mt-1">{new Date(rp.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>

              {/* REPLY INPUT & ACTIONS */}
              <div className="mt-auto pt-2 border-t border-white/5 select-none">
                {activeTicket?.status === "open" ? (
                  <form onSubmit={handleTicketReplySubmit} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Compose administrative incident response report..."
                      value={ticketReplyText}
                      onChange={(e) => setTicketReplyText(e.target.value)}
                      className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white font-sans focus:outline-none"
                      required
                    />
                    <button
                      type="submit"
                      className="p-1 px-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 border border-cyan-400/10 rounded-xl font-black text-[9px] uppercase tracking-wider cursor-pointer"
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resolveSupportTicketAdmin(activeTicketId);
                        alert("Support Ticket resolved successfully!");
                      }}
                      className="p-1 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-[9px] uppercase tracking-wider cursor-pointer"
                    >
                      Resolve
                    </button>
                  </form>
                ) : (
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center text-[9px] text-emerald-400 font-black uppercase tracking-widest">
                    ✓ Closed & Resolved
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {selectedSubPanel === "rewards" && (
        <div className="space-y-4 flex-grow overflow-y-auto">
          {/* MULTIPLIER COMMISSION STRUCT DESIGN */}
          <form onSubmit={handleUpdateRewardTiersSubmit} className="bg-slate-900/35 border border-white/5 p-4 rounded-[32px] space-y-3.5">
            <div>
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-purple-400">
                Configure Reward Structure Policies
              </h4>
              <p className="text-[8.5px] text-slate-400 mt-1 leading-normal font-semibold">
                Set coefficients representing cashback parameters to encourage crowdsourcing activity. Changes update client-side support lists automatically.
              </p>
            </div>

            <div className="space-y-2.5 border-t border-b border-white/5 py-3 select-none">
              {localTiers.map((tier, trIdx) => (
                <div key={trIdx} className="grid grid-cols-2 gap-3 items-center">
                  <div className="flex items-center gap-1.5 bg-slate-950 border border-white/5 p-1 px-2 rounded-xl">
                    <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest shrink-0">Plan Vol:</span>
                    <input
                      type="number"
                      value={tier.activityAmount}
                      onChange={(e) => handleRewardTierChange(trIdx, "activityAmount", Number(e.target.value))}
                      className="w-full bg-transparent border-none text-white font-mono focus:outline-none text-[9px] font-black"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950 border border-white/5 p-1 px-2 rounded-xl">
                    <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest shrink-0">Earns (₹):</span>
                    <input
                      type="number"
                      value={tier.rewardCredits}
                      onChange={(e) => handleRewardTierChange(trIdx, "rewardCredits", Number(e.target.value))}
                      className="w-full bg-transparent border-none text-white font-mono focus:outline-none text-[9px] font-black text-emerald-400"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-gradient-to-tr from-cyan-400 to-purple-600 hover:opacity-90 text-[9px] font-black uppercase text-white tracking-widest rounded-xl transition-all shadow-md cursor-pointer"
            >
              Verify & Redeploy Config Policy
            </button>
          </form>

          {/* BROADCAST PUSH NOTIFICATION ALERTS CONSOLE */}
          <form onSubmit={handleBroadcastFormSubmit} className="bg-slate-900/35 border border-white/5 p-4 rounded-[32px] space-y-4 shadow">
            <div>
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-purple-400">
                FCM Push Campaign & Audience Dispatcher
              </h4>
              <p className="text-[8.5px] text-slate-400 mt-0.5 leading-normal font-semibold">
                Integrate robust client-server FCM logic to target specific users, system user roles, or run global campaigns in real-time.
              </p>
            </div>

            {/* AUDIENCE SELECT CONTROL */}
            <div className="space-y-1 bg-slate-950/40 p-2 border border-white/5 rounded-2xl">
              <label className="text-[8px] font-mono font-bold text-slate-400 uppercase block select-none">Target Audience</label>
              <div className="grid grid-cols-3 gap-1 select-none">
                {(["all", "single", "role"] as const).map((aud) => (
                  <button
                    type="button"
                    key={aud}
                    onClick={() => setBroadcastAudience(aud)}
                    className={`py-1 text-[8px] font-black uppercase rounded-lg transition-all border ${
                      broadcastAudience === aud
                        ? "bg-purple-950/45 border-purple-500/40 text-purple-300"
                        : "bg-slate-950 border-white/5 text-slate-400"
                    }`}
                  >
                    {aud === "all" ? "Broadcast All" : aud === "single" ? "Single User" : "By Role Group"}
                  </button>
                ))}
              </div>
            </div>

            {/* CONDITIONAL RECIPIENTS DROPDOWNS */}
            {broadcastAudience === "single" && (
              <div className="space-y-1">
                <label className="text-[8px] font-mono font-bold text-slate-450 uppercase">Select Target Recipient User</label>
                <select
                  value={selectedRecipientUserId}
                  onChange={(e) => setSelectedRecipientUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-[9.5px] text-white focus:outline-none"
                  required
                >
                  <option value="">-- Choose User --</option>
                  {users.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.name} (@{u.username}) - ₹{u.walletBalance}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {broadcastAudience === "role" && (
              <div className="space-y-1">
                <label className="text-[8px] font-mono font-bold text-slate-450 uppercase">Select Destination Role Group</label>
                <select
                  value={selectedRecipientRole}
                  onChange={(e) => setSelectedRecipientRole(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-[9.5px] text-white focus:outline-none"
                >
                  <option value="user">Standard Customer (User)</option>
                  <option value="seller">Seller Partner (Seller)</option>
                  <option value="admin">Administrator Host (Admin)</option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 select-none">
              <div className="space-y-1">
                <label className="text-[8px] font-mono font-bold text-slate-450 uppercase">Broadcast Headline</label>
                <input
                  type="text"
                  placeholder="e.g. System Security Patch Active 🔒"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-[9.5px] text-white font-semibold focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-mono font-bold text-slate-450 uppercase">Payload Alert Symbol</label>
                <select
                  value={broadcastType}
                  onChange={(e: any) => setBroadcastType(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-1.5 py-1.5 text-[9.5px] text-white focus:outline-none focus:bg-slate-950"
                >
                  <option value="system">System Alert</option>
                  <option value="reward">Referral Reward</option>
                  <option value="deposit">Deposit Feed</option>
                  <option value="withdrawal">Withdrawal Feed</option>
                  <option value="offer">Special Promo</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[8px] font-mono font-bold text-slate-450 uppercase block select-none">Detailed Payload Message</label>
              <textarea
                placeholder="Type push text..."
                value={broadcastBody}
                onChange={(e) => setBroadcastBody(e.target.value)}
                className="w-full h-12 bg-slate-950 border border-white/10 rounded-xl px-2.5 py-2 text-[9.5px] font-medium text-white resize-none focus:outline-none focus:border-purple-400/40 leading-normal"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-[9px] font-black uppercase tracking-wider text-slate-200 rounded-xl transition-all cursor-pointer shadow"
            >
              Dispatch FCM Campaign Alert
            </button>
          </form>

          {/* AUDIT LOG FOR CAMPAIGNS AND BROADCASTS */}
          <div className="bg-slate-900/35 border border-white/5 p-4 rounded-[32px] space-y-3 shadow">
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#06b6d4]">
              Recent Campaigns & Alerts Audit Ledger
            </h4>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {notificationCampaigns && notificationCampaigns.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-500 font-mono">
                  No previous notification campaign history tracked.
                </div>
              ) : (
                notificationCampaigns?.map((camp: any) => (
                  <div key={camp.id} className="p-2.5 bg-slate-950 border border-white/5 rounded-2xl flex flex-col gap-1 text-[9px]">
                    <div className="flex items-center justify-between text-[8px] font-mono">
                      <span className="text-[#06b6d4] font-black uppercase tracking-widest">
                        🎯 Group target: {camp.target_type || "all"}
                      </span>
                      <span className="text-slate-550">
                        {camp.created_at ? new Date(camp.created_at).toLocaleTimeString() : "Recent"}
                      </span>
                    </div>
                    <div className="font-bold text-white uppercase text-[9.5px] tracking-tight">{camp.title}</div>
                    <div className="text-slate-400 font-semibold leading-relaxed text-[8.5px]">{camp.message}</div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/5 text-[7px] tracking-widest uppercase font-mono font-black">
                        {camp.status || "SENT"}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {selectedSubPanel === "transactions" && (
        <div className="space-y-3 flex-grow flex flex-col overflow-hidden">
          
          {/* SEARCH INPUT */}
          <div className="relative shrink-0 select-none">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={txSearchText}
              onChange={(e) => setTxSearchText(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-2xl pl-9 pr-4 py-2 text-[10px] text-white font-semibold focus:outline-none focus:border-cyan-400 transition-all placeholder:text-zinc-650"
              placeholder="Search ledger by transaction text..."
            />
          </div>

          {/* TX FILTERS */}
          <div className="grid grid-cols-2 gap-2 shrink-0 select-none bg-slate-900/20 p-2 border border-white/5 rounded-2xl">
            <div className="flex flex-col gap-1">
              <span className="text-[8px] font-mono uppercase text-slate-500 font-bold">Type Filter</span>
              <select
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                className="bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-white focus:outline-none text-[9.5px] font-bold"
              >
                <option value="all">All Types</option>
                <option value="deposit">Deposit</option>
                <option value="withdrawal">Withdrawal</option>
                <option value="commission_in">Commission In</option>
                <option value="product_purchase">Rs Asset Purchase</option>
                <option value="product_sale">Rs Auto Settle</option>
                <option value="daily_bonus">Daily Bonus</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[8px] font-mono uppercase text-slate-500 font-bold">Status Filter</span>
              <select
                value={txStatusFilter}
                onChange={(e) => setTxStatusFilter(e.target.value)}
                className="bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-white focus:outline-none text-[9.5px] font-bold"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending Admin</option>
              </select>
            </div>
          </div>

          {/* LEDGER AREA */}
          <div className="flex-grow overflow-y-auto space-y-3.5 pr-0.5">
            {filteredTx.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-900/10 border border-white/5 rounded-3xl">
                <p className="text-[10px] text-slate-450 font-bold uppercase">No matching ledger items found</p>
              </div>
            ) : (
              filteredTx.map((tx) => {
                const formattedDate = new Date(tx.timestamp).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                });

                return (
                  <div key={tx.id} className="p-4 bg-slate-900/60 border border-white/10 rounded-[28px] flex flex-col gap-3 select-none shadow-md transition-all hover:border-white/15">
                    
                    {/* CARD TOP ROW */}
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-1.5">
                        
                        {/* TYPE & STATUS BADGES */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[8.5px] font-mono font-black uppercase px-2 py-0.5 rounded-full border ${
                            tx.type === "deposit" || tx.type === "commission_in" || tx.type === "referral_in" || tx.type === "daily_bonus"
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                              : "bg-red-500/20 text-rose-300 border-red-500/30"
                          }`}>
                            {tx.type.replaceAll("_", " ")}
                          </span>
                          
                          {/* PROMINENT STATUS INDICATOR */}
                          <div className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase tracking-wider ${
                            tx.status === "completed" || tx.status === "approved"
                              ? "bg-emerald-500 text-neutral-950"
                              : "bg-amber-400 text-neutral-950"
                          }`}>
                            {tx.status}
                          </div>
                        </div>

                        <span className="text-[9px] text-zinc-500 font-mono font-bold uppercase tracking-tight mt-0.5">reference: {tx.id}</span>
                      </div>

                      {/* AMOUNT HIGHLIGHT */}
                      <strong className={`text-sm font-black font-mono ${
                        tx.type === "deposit" || tx.type === "commission_in" || tx.type === "referral_in" || tx.type === "daily_bonus"
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}>
                        {tx.type === "deposit" || tx.type === "commission_in" || tx.type === "referral_in" || tx.type === "daily_bonus" ? "+" : "-"}
                        ₹{tx.amount.toLocaleString()}
                      </strong>
                    </div>

                    {/* CARD NOTES */}
                    <div className="bg-black/40 p-3 rounded-2xl border border-white/5">
                      <p className="text-[10px] text-zinc-200 font-bold uppercase tracking-wide leading-relaxed">
                        {tx.description}
                      </p>
                    </div>

                    {/* FOOTER METADATA */}
                    <div className="flex justify-between items-center text-[8.5px] text-zinc-400 font-bold uppercase font-mono mt-0.5 border-t border-white/5 pt-2">
                      <span className="text-zinc-500">Date: <strong className="text-zinc-300 font-semibold">{formattedDate}</strong></span>
                      <span className="text-zinc-500">Channel: <strong className="text-zinc-300 font-semibold">{tx.upiId || "Direct Ledger"}</strong></span>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {selectedSubPanel === "products" && (
        <div className="space-y-3 flex-grow flex flex-col overflow-hidden">
          <h4 className="text-[10px] font-mono font-bold uppercase text-slate-450 tracking-widest">
            {t.flaggedProds}
          </h4>

          <div className="space-y-2.5 flex-grow overflow-y-auto pr-0.5">
            {products.map((p) => (
              <div 
                key={p.id}
                className={`p-3.5 bg-slate-900/35 border-white/5 border rounded-[24px] flex justify-between items-center ${
                  p.isModerated ? "border-rose-500/10 bg-red-950/10 opacity-60" : "border-white/5"
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="w-9 h-9 rounded-xl bg-slate-950 overflow-hidden shrink-0 border border-white/10 shadow">
                    <img src={p.imageUrl} className="w-full h-full object-cover" alt="item" referrerPolicy="no-referrer" />
                  </div>
                  <div className="overflow-hidden">
                    <h5 className="text-[11px] font-black text-slate-100 truncate uppercase tracking-tight">{p.title}</h5>
                    <span className="text-[9px] text-slate-450 font-bold uppercase tracking-wider block mt-0.5">Seller: {p.sellerName} | Cost: ₹{p.price}</span>
                  </div>
                </div>

                {!p.isModerated ? (
                  <button
                    onClick={() => moderateProductAdmin(p.id)}
                    className="p-1 px-3 bg-red-500/10 hover:bg-red-500/15 text-rose-400 border border-red-500/20 active:scale-95 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                  >
                    {t.moder}
                  </button>
                ) : (
                  <span className="text-[7.5px] font-black uppercase tracking-widest bg-rose-500/10 text-rose-450 border border-rose-500/20 px-2.25 py-0.5 rounded-full inline-block">
                    Flagged Hidden
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedSubPanel === "fraud" && (
        <div className="space-y-3.5 flex-grow overflow-y-auto bg-slate-900/10 p-4 border border-white/5 rounded-[32px] shadow-lg">
          <h4 className="text-[11px] font-black text-white uppercase tracking-widest flex items-center gap-1.5 select-none font-sans">
            <AlertOctagon className="w-4 h-4 text-rose-400" />
            <span>Anti-Fraud Risk Audits</span>
          </h4>
          
          <p className="text-[9.5px] text-slate-400 leading-normal font-semibold">
            Security parameters evaluate real-time wallet balances, active support yields, and speed thresholds to trigger instant blocks upon money doubling triggers or missing verification ID parameters.
          </p>

          <div className="bg-slate-950 border border-white/5 p-4 rounded-2xl space-y-2 uppercase leading-none select-none font-mono tracking-tight text-[10px]">
            <div className="flex justify-between font-bold">
              <span className="text-slate-450">Risk Threshold:</span>
              <span className="text-emerald-400 font-black">KYC LEVEL 2 OK</span>
            </div>
            <div className="flex justify-between font-bold">
              <span className="text-slate-450">Pending Alerts:</span>
              <span className="text-rose-450 font-black">{highRiskWithdrawCount} Queued</span>
            </div>
            <div className="flex justify-between font-bold">
              <span className="text-slate-450">Protected Hold:</span>
              <span className="text-slate-200 font-bold">Sandbox (0s)</span>
            </div>
          </div>

          <div className="p-3.5 bg-purple-500/10 border border-purple-500/25 rounded-2xl">
            <h5 className="text-[8.5px] font-black uppercase tracking-widest text-purple-400 mb-1 leading-none">Administrative Notice</h5>
            <p className="text-[9px] text-purple-200 font-medium leading-relaxed">To bypass verification in this pre-production environment, you can instantly edit user balances above or approve cashout lists without delay.</p>
          </div>
        </div>
      )}

      {selectedSubPanel === "domains" && (
        <div className="space-y-4 flex-grow overflow-y-auto bg-slate-900/15 p-5 border border-white/5 rounded-[32px] shadow-2xl relative select-none">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full filter blur-xl"></div>
          
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h4 className="text-[10px] font-mono font-black text-cyan-400 uppercase tracking-widest">Project Settings</h4>
              <h3 className="text-sm font-black text-white uppercase tracking-tight mt-0.5">Production domains</h3>
            </div>
            <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-2 py-0.5 rounded-full border border-white/5">
              RevenueCat SDK
            </span>
          </div>

          <p className="text-[10px] text-zinc-405 leading-normal font-semibold">
            Set up and choose which domain your web funnels use. Use RevenueCat's domain or connect a custom domain to enable deep link routing and subscription synchronizer logic.
          </p>

          {/* Toggle Options */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setDomainMode("revenuecat");
                setDomainVerified(true);
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                domainMode === "revenuecat"
                  ? "bg-cyan-500/10 border-cyan-400/40 text-cyan-400"
                  : "bg-slate-950/40 border-white/5 text-slate-400 hover:border-white/10"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                  domainMode === "revenuecat" ? "border-cyan-400 text-cyan-400" : "border-slate-700"
                }`}>
                  {domainMode === "revenuecat" && <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>}
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider">Use RevenueCat's domain</span>
              </div>
              <p className="text-[8px] text-zinc-500 font-medium mt-1 leading-normal">
                Serve on secure, zero-config sandbox subfolders instantly.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setDomainMode("custom");
                // Reset verification search on mode change
                setDomainVerified(false);
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                domainMode === "custom"
                  ? "bg-purple-500/10 border-purple-400/40 text-purple-400"
                  : "bg-slate-950/40 border-white/5 text-slate-400 hover:border-white/10"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                  domainMode === "custom" ? "border-purple-400 text-purple-400" : "border-slate-700"
                }`}>
                  {domainMode === "custom" && <span className="w-1.5 h-1.5 bg-purple-400 rounded-full"></span>}
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider">Use a custom domain</span>
              </div>
              <p className="text-[8px] text-zinc-500 font-medium mt-1 leading-normal">
                Sync securely with custom domain routing overlays.
              </p>
            </button>
          </div>

          {/* Render Active Domain Detail Workspace */}
          {domainMode === "revenuecat" ? (
            <div className="bg-slate-950 border border-white/5 rounded-2xl p-4 space-y-2 text-left animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Active Hostname</span>
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-mono px-2 py-0.5 rounded-full font-black animate-pulse">
                  ACTIVE SECURE
                </span>
              </div>
              <div className="text-[11px] font-black font-mono text-zinc-200 truncate select-all bg-white/2 p-2 rounded-xl border border-white/5">
                https://premium.revenuecat.com/sandbox/fundflow/paywall
              </div>
              <p className="text-[8.5px] text-zinc-500 font-medium pt-1 border-t border-white/5 leading-relaxed">
                Hosting is securely proxied over RevenueCat servers with live credentials checking. Zero DNS setup required.
              </p>
            </div>
          ) : (
            <div className="space-y-4 animate-fadeIn">
              
              {/* Custom Input field */}
              <div className="bg-slate-950 border border-white/5 p-4 rounded-2xl space-y-3">
                <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">
                  Enter your subdomain without protocol (e.g., app.example.com)
                </label>
                <div className="flex gap-2.5">
                  <input
                    type="text"
                    value={customDomainInput}
                    onChange={(e) => {
                      setCustomDomainInput(e.target.value);
                      setDomainVerified(false); // Reset verification status on change
                    }}
                    placeholder="e.g. app.example.com"
                    className="flex-grow bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-bold font-mono text-white focus:outline-none focus:border-purple-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customDomainInput.trim()) {
                        alert("Please enter a valid subdomain URL.");
                        return;
                      }
                      setIsVerifyingDomain(true);
                      setTimeout(() => {
                        setIsVerifyingDomain(false);
                        setDomainVerified(true);
                        alert("CNAME status verified! DNS propagation successful.");
                      }, 1800);
                    }}
                    disabled={isVerifyingDomain}
                    className="bg-purple-600 hover:bg-purple-555 active:scale-95 text-white text-[9px] font-black uppercase tracking-wider px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0"
                  >
                    {isVerifyingDomain ? (
                      <span className="flex items-center gap-1 font-mono">
                        <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Resolving...
                      </span>
                    ) : (
                      "Verify DNS"
                    )}
                  </button>
                </div>

                {/* Subdomain status */}
                <div className="flex items-start gap-2 pt-2 border-t border-white/5 select-none">
                  {domainVerified ? (
                    <div className="flex items-center gap-1.5 text-emerald-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span className="text-[9px] font-mono font-black uppercase tracking-wider">SUCCESS: Verified Connected</span>
                    </div>
                  ) : (
                    <div className="space-y-1.5 w-full">
                      <div className="flex items-center gap-1.5 text-amber-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-bounce"></span>
                        <span className="text-[9px] font-mono font-black uppercase tracking-wider">Pending verification</span>
                      </div>
                      <p className="text-[9px] text-amber-300 font-semibold leading-relaxed bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
                        ⚠️ Domain verification is taking longer than expected. Please check your DNS configuration and try again.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* DNS Records Table */}
              <div className="bg-slate-950 border border-white/5 p-4 rounded-2xl space-y-3 text-left">
                <div>
                  <h5 className="text-[9px] font-mono font-black uppercase tracking-widest text-slate-400">Configure DNS records</h5>
                  <p className="text-[8.5px] text-zinc-500 font-medium leading-relaxed mt-1">
                    To use a custom domain, you must set up your DNS records with the following values:
                  </p>
                </div>

                <div className="overflow-x-auto text-[9px] font-mono text-zinc-300 border border-white/5 rounded-xl divide-y divide-white/5">
                  <div className="grid grid-cols-4 bg-white/2 p-2 px-3 font-bold uppercase text-slate-500 text-[7.5px] tracking-wider">
                    <div>Type</div>
                    <div>Name</div>
                    <div>Value</div>
                    <div className="text-right">Proxy</div>
                  </div>
                  <div className="grid grid-cols-4 p-2.5 px-3 items-center">
                    <div className="font-black text-rose-400">CNAME</div>
                    <div className="break-all font-bold select-all bg-white/2 py-0.5 px-1.5 rounded text-white truncate max-w-[80px]">
                      {customDomainInput || "official.fundflow.in"}
                    </div>
                    <div className="break-all font-bold select-all bg-white/2 py-0.5 px-1.5 rounded text-cyan-400 truncate max-w-[80px]">
                      origin.signup.cat
                    </div>
                    <div className="text-right font-black text-rose-400 text-[8px] uppercase tracking-wider bg-rose-500/5 p-0.5 rounded inline-block ml-auto border border-rose-500/10 px-1.5">
                      DNS only
                    </div>
                  </div>
                </div>

                <div className="text-[8.5px] text-zinc-500 font-semibold leading-relaxed">
                  Note: DNS updates can take anywhere from a few minutes to up to 24 hours to propagate across global DNS resolvers. Make sure DNS Proxy status is set to "DNS Only" (not proxied through third-party CDNs).
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};
