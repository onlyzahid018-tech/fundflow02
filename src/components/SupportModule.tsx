/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  HelpCircle, 
  Ticket, 
  ChevronRight, 
  Check, 
  Plus, 
  Clock, 
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Lock,
  Search,
  Paperclip,
  X,
  Image as ImageIcon,
  Mail
} from "lucide-react";
import { useAppState } from "../context/StateContext.tsx";
import { SupportTicket } from "../types.ts";

export const SupportModule: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser, supportTickets, createSupportTicket, addTicketReply } = useAppState();

  const [activeTab, setActiveTab] = useState<"faq" | "tickets" | "live_chat">("faq");
  
  // FAQs list
  const faqs = [
    {
      q: "What is P2P Crowd Backing?",
      a: "Crowd backing lets valued customers back active marketplace sellers to support their product listings. Users receive their complete supported principal back plus loyalty cashback rewards automatically upon completion."
    },
    {
      q: "What are the cashback reward boundaries?",
      a: "The regular boundaries are determined by your activity levels. Active users receive faster clearances and expanded single-transaction withdraw boundaries."
    },
    {
      q: "Is there an onboarding referral program?",
      a: "Yes! Post your custom Google Play refer link to friends. When they register their wallets, reward commissions are credited securely to your balance."
    },
    {
      q: "How long do express cashouts take?",
      a: "Withdrawals are routed via UPI/reconciliation networks. Under standard parameters, safety clearing is approved in minutes. Accounts flagged with high risk profiles may experience manual review holds."
    },
    {
      q: "How are rewards generated?",
      a: "Commissions are rebates funded by product manufacturers and merchants for backing marketplace products. This creates an direct win-win supporting seller inventories."
    }
  ];

  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);

  // Dynamic user states for search and filters
  const [faqSearch, setFaqSearch] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState<"all" | "open" | "resolved">("all");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  const handleUploadTicketPhoto = () => {
    const unsplashPics = [
      "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400", // Desk / Laptop code screenshot
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=400", // Smart watch / receipt
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400", // Cargo parcel package label
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400", // Keyboard invoice receipt ledger
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400"  // Tech verification support
    ];
    const chosenImg = unsplashPics[Math.floor(Math.random() * unsplashPics.length)];
    setAttachedImage(chosenImg);
  };

  // New ticket state
  const [ticketCategory, setTicketCategory] = useState<"deposit" | "kyc" | "reward" | "bug" | "other">("deposit");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Selected ticket chat state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const selectedTicket = supportTickets.find((t) => t.id === selectedTicketId);

  // Live Help Chat State
  const [liveMessages, setLiveMessages] = useState<{ id: string; sender: "user" | "bot"; text: string; timestamp: string }[]>([
    { id: "m1", sender: "bot", text: "Welcome to the FundFlow Cashier Network Client Support Desk. How can an operations agent assist you today?", timestamp: new Date().toISOString() }
  ]);
  const [liveInput, setLiveInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const liveChatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    liveChatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveMessages, isTyping]);

  if (!currentUser) return null;

  const handleCreateTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    createSupportTicket(ticketCategory, ticketSubject, ticketMessage, attachedImage || undefined);
    setTicketSubject("");
    setTicketMessage("");
    setAttachedImage(null);
    setShowCreateForm(false);
    alert("Ticket generated securely. Review queue status in the list below!");
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !replyText.trim()) return;
    addTicketReply(selectedTicketId, replyText, false);
    setReplyText("");
  };

  const handleLiveChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveInput.trim()) return;

    const userText = liveInput;
    setLiveMessages((prev) => [...prev, { id: "u_" + Date.now(), sender: "user", text: userText, timestamp: new Date().toISOString() }]);
    setLiveInput("");
    setIsTyping(true);

    // Simulate AI system support agent response after 1.5s
    setTimeout(() => {
      let botResponse = "Our automated clearing desk has noted your input. If you have an active withdrawal hold or KYC request, please submit a Support Ticket in the next tab for tracking.";
      const query = userText.toLowerCase();

      if (query.includes("limit") || query.includes("boundary") || query.includes("withdraw")) {
        botResponse = "Withdraw limit is ₹10,000 per request. For KYC verified users, total cashout boundaries can reach ₹1,00,500. Under safety rules, multiple withdrawals without backing history triggers automated holds.";
      } else if (query.includes("kyc") || query.includes("aadhaar") || query.includes("verify")) {
        botResponse = "Provide your valid doc ID under the Profile page. Our security clearing networks instantly clear pending queue in 1-2 minutes.";
      } else if (query.includes("reward") || query.includes("back") || query.includes("cashback")) {
        botResponse = "Support product offers inside the Rewards section. These commissions are funded by merchants and credited automatically to your available balance.";
      } else if (query.includes("code") || query.includes("promo")) {
        botResponse = "Redeem launch bonus codes like 'FINTECHNEW' (₹250) or 'LOYALTY99' (₹1500) inside the Promo Code card in Rewards.";
      }

      setLiveMessages((prev) => [...prev, { id: "b_" + Date.now(), sender: "bot", text: botResponse, timestamp: new Date().toISOString() }]);
      setIsTyping(false);
    }, 1500);
  };

  const userTickets = supportTickets.filter((t) => t.userId === currentUser.uid);

  return (
    <div className="absolute inset-0 bg-[#020617] flex flex-col z-[45] font-sans selection:bg-cyan-500/10">
      
      {/* SUPPORT MODULE TOP NAV BAR */}
      <div className="p-3.5 bg-slate-950/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4.5 h-4.5 text-cyan-400" />
          <h2 className="text-xs font-black text-white uppercase tracking-widest">Help & Support Desk</h2>
        </div>
        <button 
          onClick={onClose}
          className="p-1 px-3 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-350 hover:text-white rounded-lg text-[9px] uppercase tracking-wider font-extrabold cursor-pointer transition-all"
        >
          Close Help
        </button>
      </div>

      {/* THREE HEADER MENU TABS */}
      <div className="flex bg-slate-950/40 p-1 border-b border-white/5 shrink-0 select-none leading-none">
        {([
          { id: "faq", label: "Expandable FAQs", icon: <HelpCircle className="w-3 h-3" /> },
          { id: "tickets", label: "Support Tickets", icon: <Ticket className="w-3 h-3" /> },
          { id: "live_chat", label: "24/7 AI Chat Assist", icon: <MessageSquare className="w-3 h-3" /> }
        ] as const).map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setSelectedTicketId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer leading-none ${
              activeTab === tab.id
                ? "bg-white/10 text-white shadow"
                : "text-slate-450 hover:text-white"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* MODULE CORE INNER SECTION */}
      <div className="flex-1 overflow-hidden flex flex-col p-4">
        
        {/* FAQs TAB VIEW COMPOSITIONS */}
        {activeTab === "faq" && (() => {
          const filteredFaqs = faqs.filter(
            (f) =>
              f.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
              f.a.toLowerCase().includes(faqSearch.toLowerCase())
          );
          return (
            <div className="flex-grow overflow-y-auto space-y-3.5 pb-4 select-none">
              <div className="text-center font-semibold max-w-xs mx-auto space-y-1 mb-2">
                <span className="text-[8px] font-mono tracking-widest font-black text-cyan-400 uppercase">Knowledge Base Accordion</span>
                <p className="text-[10px] text-slate-400 leading-normal font-sans">Learn about peer crowd activities, safety guidelines, referral commission coefficients, and withdrawal boundaries.</p>
              </div>

              {/* Dynamic search input */}
              <div className="relative max-w-sm mx-auto mb-3">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Query or search FAQ topics..."
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-[10px] text-white focus:outline-none focus:border-cyan-400 transition-all font-sans font-medium"
                />
                {faqSearch && (
                  <button 
                    type="button"
                    onClick={() => setFaqSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {filteredFaqs.length === 0 ? (
                  <div className="p-8 text-center text-[10px] text-slate-500 uppercase font-black tracking-wider bg-slate-900/10 border border-white/5 rounded-2xl">
                    No FAQs match your search query
                  </div>
                ) : (
                  filteredFaqs.map((f, idx) => {
                    const isExpanded = expandedFaqIndex === idx;

                    return (
                      <div 
                        key={idx}
                        className="bg-slate-900/40 border border-white/5 rounded-2xl hover:border-cyan-405/20 transition-all overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedFaqIndex(isExpanded ? null : idx)}
                          className="w-full text-left p-3.5 flex justify-between items-center cursor-pointer"
                        >
                          <span className="text-xs font-black text-slate-100 uppercase tracking-tight pr-4">{f.q}</span>
                          <ChevronRight className={`w-4 h-4 text-cyan-400 transition-transform duration-300 ${
                            isExpanded ? "rotate-90" : ""
                          }`} />
                        </button>
                        
                        {isExpanded && (
                          <div className="p-3.5 pt-0 border-t border-white/2 bg-black/15 text-[10px] text-slate-400 leading-relaxed font-semibold">
                            {f.a}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="bg-slate-900/50 border border-purple-500/25 rounded-2xl p-4 flex gap-3 mt-4 items-start">
                <Mail className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-left">
                  <span className="text-[8.5px] font-mono font-black text-purple-400 uppercase block tracking-wider">Official Support Desk</span>
                  <p className="text-[9.5px] text-zinc-350 leading-relaxed font-semibold">
                    For direct account assistance, query claims, and customer support, reach us at:
                  </p>
                  <a 
                    href="mailto:fundflowofficialbusiness@gmail.com" 
                    className="text-xs font-bold text-cyan-400 select-all hover:underline block pt-1 font-mono"
                  >
                    fundflowofficialbusiness@gmail.com
                  </a>
                </div>
              </div>

              <div className="bg-[#021d22]/50 border border-cyan-550/20 rounded-2xl p-4 flex gap-3 mt-4 items-start">
                <Lock className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[8.5px] font-mono font-black text-cyan-400 uppercase block tracking-wider">Verified Secure Platform</span>
                  <p className="text-[9.5px] text-slate-350 leading-relaxed font-semibold">To maintain a healthy peer support environment, we strictly avoid any gambling, money doubling, or betting reference lists. All marketplace operations represent legitimate crowdfunding and rewards rebates.</p>
                </div>
              </div>
            </div>
          );
        })()}

        {/* SUPPORT TICKETS INCIDENT DESK */}
        {activeTab === "tickets" && (
          <div className="flex-grow overflow-hidden flex flex-col h-full">
            
            {!selectedTicketId ? (
              /* TICKETS DASHBOARD LIST OR CREATE FORM */
              <div className="flex-grow flex flex-col overflow-hidden h-full">
                
                {!showCreateForm ? (
                  /* INBOX VIEW */
                  <div className="flex-grow flex flex-col overflow-hidden h-full">
                    <div className="flex justify-between items-center select-none shrink-0 mb-3">
                      <h4 className="text-[10px] font-mono tracking-widest font-black text-slate-450 uppercase">Active Incidents Queue</h4>
                      <button
                        type="button"
                        onClick={() => setShowCreateForm(true)}
                        className="flex items-center gap-1.25 p-1 px-3 bg-gradient-to-tr from-cyan-400 to-purple-600 text-[9px] font-black uppercase text-white rounded-lg cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Log Ticket</span>
                      </button>
                    </div>

                    {/* Status Filter Buttons */}
                    <div className="flex gap-2 mb-3 select-none shrink-0 border-b border-white/5 pb-1.5 overflow-x-auto scrollbar-none">
                      {(["all", "open", "resolved"] as const).map((status) => {
                        const count = status === "all" 
                          ? userTickets.length 
                          : userTickets.filter(t => t.status === status).length;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setTicketStatusFilter(status)}
                            className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                              ticketStatusFilter === status
                                ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/15"
                                : "bg-white/5 text-slate-400 border border-white/5 hover:text-white"
                            }`}
                          >
                            {status} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex-grow overflow-y-auto space-y-2.5 pb-4">
                      {(() => {
                        const filteredUserTickets = userTickets.filter((t) => {
                          if (ticketStatusFilter === "all") return true;
                          return t.status === ticketStatusFilter;
                        });

                        if (filteredUserTickets.length === 0) {
                          return (
                            <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-900/25 border border-white/5 rounded-[32px]">
                              <MessageSquare className="w-8 h-8 text-slate-500 mb-2" />
                              <p className="text-[10px] text-slate-400 font-bold uppercase select-none">No tickets found for status {ticketStatusFilter}</p>
                              <p className="text-[9px] text-slate-500 leading-relaxed max-w-xs mt-1 font-semibold select-none">Have deposit delays, Aadhaar verification delays, or commission rebates questions? Log a support ticket.</p>
                            </div>
                          );
                        }

                        return filteredUserTickets.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => setSelectedTicketId(t.id)}
                            className="p-3.5 bg-slate-900/45 border border-white/5 hover:border-cyan-405/20 rounded-[24px] cursor-pointer transition-all flex flex-col gap-1.5 select-none"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h5 className="text-xs font-black text-slate-100 uppercase tracking-tight">{t.subject}</h5>
                                  <span className={`text-[7px] font-mono font-black uppercase px-1 rounded ${
                                    t.status === "open" ? "bg-cyan-500 text-slate-950 animate-pulse" : "bg-neutral-800 text-slate-400"
                                  }`}>
                                    {t.status}
                                  </span>
                                </div>
                                <span className="text-[8.5px] text-slate-400 uppercase font-mono mt-0.5 block font-bold">Category: {t.category} • Ref Code: {t.id.substring(7)}</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-500" />
                            </div>

                            <p className="text-[10px] text-slate-350 truncate font-semibold bg-black/20 p-2 rounded-xl border border-white/2">{t.message}</p>
                            
                            {t.imageUrl && (
                              <div className="flex items-center gap-1.5 text-[8.5px] text-[#22d3ee] font-mono font-bold uppercase tracking-wider">
                                <ImageIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                <span>Attachment Included 📷</span>
                              </div>
                            )}

                            <div className="flex justify-between items-center text-[7.5px] text-slate-500 font-black uppercase mt-0.5">
                              <span>{t.replies.length} messages</span>
                              <span>{new Date(t.timestamp).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                ) : (
                  /* CREATE FORM VIEW */
                  <form onSubmit={handleCreateTicketSubmit} className="space-y-3.5 overflow-y-auto max-w-full">
                    <div className="flex justify-between items-center select-none shrink-0 border-b border-white/5 pb-2">
                      <h4 className="text-[10px] font-mono tracking-widest font-black text-slate-400 uppercase">File Settlement Ticket Report</h4>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCreateForm(false);
                          setAttachedImage(null);
                        }}
                        className="text-[9px] text-slate-400 hover:text-white uppercase font-black"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="space-y-1 select-none">
                      <label className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wide">Select Issue Category</label>
                      <select
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value as any)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-2 py-2 text-[10px] text-white focus:outline-none"
                      >
                        <option value="deposit">Deposit delay and verification delay</option>
                        <option value="reward">Cashback commission rewards rebates deviation</option>
                        <option value="bug">Application interface failure or error</option>
                        <option value="other">General administrative reconciliation request</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wide select-none">Incident Subject / Brief Description</label>
                      <input
                        type="text"
                        placeholder="e.g. Aadhaar level 2 documentation pending review status"
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white font-semibold focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wide select-none">Full Event Context Ledger Information</label>
                      <textarea
                        placeholder="Provide details of your UPI references, dates, and what you need cleared. Our security audits will trace logs immediately..."
                        value={ticketMessage}
                        onChange={(e) => setTicketMessage(e.target.value)}
                        className="w-full h-20 bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-medium text-white resize-none focus:outline-none focus:border-cyan-400 leading-normal"
                        required
                      />
                    </div>

                    {/* Image Attachment Row - mirroring chat attachment tool */}
                    <div className="space-y-1 select-none">
                      <label className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wide">Photo Attachment Evidence</label>
                      {attachedImage ? (
                        <div className="bg-slate-950 border border-white/10 rounded-xl p-2.5 flex items-center justify-between">
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/10">
                              <img src={attachedImage} className="w-full h-full object-cover" alt="Verification attachment preview" referrerPolicy="no-referrer" />
                            </div>
                            <div className="overflow-hidden">
                              <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase block">evidence_payload.jpg</span>
                              <span className="text-[7.5px] text-slate-500 block">Unsplash Verified Resource Link</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setAttachedImage(null)}
                            className="p-1 px-2.5 border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-[8px] font-black uppercase tracking-wider transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleUploadTicketPhoto}
                          className="w-full bg-slate-950 border border-dashed border-white/20 hover:border-cyan-500/40 rounded-xl py-3.5 flex flex-col items-center justify-center gap-1 text-slate-450 hover:text-white transition-all cursor-pointer"
                        >
                          <Paperclip className="w-4 h-4 text-cyan-400" />
                          <span className="text-[9.5px] font-black uppercase tracking-wider">Simulate Upload Image Receipt</span>
                          <span className="text-[8px] text-slate-550">Attach photographic screenshots or transaction invoices</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-tr from-[#06b6d4] to-[#8b5cf6] text-white font-black uppercase text-[10px] tracking-widest rounded-xl shadow cursor-pointer active:scale-95 transition-all"
                    >
                      Authenticate & Dispatch Ticket
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* DETAILED CHAT COMMUNICATE ALONG SUPPORT TICKET */
              <div className="flex-grow flex flex-col overflow-hidden bg-slate-950 border border-white/5 rounded-[28px] h-full p-3.5 relative">
                
                {/* SUB NAV HEADER */}
                <div className="border-b border-white/5 pb-2.5 mb-2.5 select-none flex justify-between items-start">
                  <div>
                    <span className="text-[8px] font-mono font-black uppercase text-cyan-400 block tracking-widest">Active Settlement Thread</span>
                    <h5 className="text-[11px] font-black text-white mt-0.5 uppercase tracking-tight">{selectedTicket?.subject}</h5>
                    <p className="text-[8.5px] text-slate-400 font-mono mt-0.5 uppercase">ID TRACKER REFERENCE: {selectedTicketId.substring(7)}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedTicketId(null)}
                    className="text-[9px] text-slate-400 uppercase font-black tracking-wider bg-white/5 border border-white/10 px-2 py-1 rounded-lg"
                  >
                    Exit Thread
                  </button>
                </div>

                {/* LOGS OVERFLOW VIEW */}
                <div className="flex-grow overflow-y-auto space-y-3 mb-3 pr-1 scrollbar-none">
                  {/* User original bug definition */}
                  <div className="bg-slate-900/40 p-3 rounded-2xl border border-white/5 space-y-1">
                    <span className="text-[8px] text-slate-450 font-extrabold font-mono uppercase">User Original Complaint Message</span>
                    <p className="text-[10px] text-slate-350 font-semibold leading-relaxed">{selectedTicket?.message}</p>
                    
                    {selectedTicket?.imageUrl && (
                      <div className="mt-2 w-full max-h-48 overflow-hidden rounded-xl border border-white/10 relative group shadow-lg">
                        <img 
                          src={selectedTicket.imageUrl} 
                          alt="Support Ticket Attachment Proof" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1.5 px-3 flex justify-between items-center text-[8px] font-mono text-cyan-400 uppercase font-black tracking-widest backdrop-blur-sm border-t border-white/5">
                          <span>Attached screenshot proof</span>
                          <span className="text-white">Active sandbox URL</span>
                        </div>
                      </div>
                    )}

                    <span className="text-[7.5px] text-slate-500 font-mono block text-right mt-1.5">Filed {new Date(selectedTicket?.timestamp || "").toLocaleDateString()}</span>
                  </div>

                  {/* Replies stream list */}
                  {selectedTicket?.replies.map((rp, ri) => (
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
                        rp.sender === "admin" ? "text-purple-400" : rp.sender === "system" ? "text-slate-500" : "text-cyan-400"
                      }`}>
                        {rp.sender}
                      </span>
                      <p className="text-[10px] text-slate-100 font-bold leading-normal">{rp.text}</p>
                      <span className="text-[7.5px] text-slate-500 font-mono block text-right mt-1">{new Date(rp.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>

                {/* COMPOSE REPLY AT BOTTOM CONTAINER */}
                {selectedTicket?.status === "open" ? (
                  <form onSubmit={handleReplySubmit} className="flex gap-1.5 shrink-0 pt-2 border-t border-white/5">
                    <input
                      type="text"
                      placeholder="Input additional event logs context..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white font-sans focus:outline-none"
                      required
                    />
                    <button
                      type="submit"
                      className="p-1 px-3.5 bg-gradient-to-tr from-cyan-400 to-purple-600 hover:opacity-95 text-white rounded-xl font-black text-[9px] uppercase tracking-wider"
                    >
                      Send
                    </button>
                  </form>
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl text-center text-[9px] font-black uppercase text-emerald-400 tracking-widest leading-none select-none">
                    ✓ Closed Resolution Complete
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 24/7 LIVE SUPPORT ASSIST CHAT DIALOG */}
        {activeTab === "live_chat" && (
          <div className="flex-grow flex flex-col overflow-hidden bg-slate-950 border border-white/5 rounded-[28px] h-full p-3.5 relative">
            <div className="border-b border-white/5 pb-2 mb-2 select-none flex justify-between items-center shrink-0">
              <div>
                <span className="text-[8px] font-mono font-black uppercase text-cyan-400 block tracking-widest">Active Connection</span>
                <span className="text-xs font-black text-white block uppercase tracking-tight">Express Support Desk</span>
              </div>
              <span className="flex items-center gap-1 text-[8.5px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-1 px-2.5 rounded-full font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span>Active Agent</span>
              </span>
            </div>

            {/* CHAT LOGS */}
            <div className="flex-grow overflow-y-auto space-y-3 pr-1 scrollbar-none mb-3">
              {liveMessages.map((lm) => {
                const isMe = lm.sender === "user";

                return (
                  <div 
                    key={lm.id}
                    className={`flex flex-col max-w-[85%] ${
                      isMe ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <div className={`px-3 py-2 text-xs leading-relaxed font-semibold shadow-sm ${
                      isMe 
                        ? "bg-gradient-to-tr from-cyan-400 to-purple-600 text-white rounded-[18px] rounded-tr-none"
                        : "bg-white/5 border border-white/5 text-slate-100 rounded-[18px] rounded-tl-none"
                    }`}>
                      <p className="tracking-wide">{lm.text}</p>
                    </div>
                    <span className="text-[7.5px] text-slate-500 font-mono font-black uppercase block tracking-wider mt-1">
                      {new Date(lm.timestamp).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false })}
                    </span>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-center gap-1.5 text-[9px] text-cyan-400 font-bold bg-cyan-700/10 px-3 py-1.5 border border-cyan-500/20 rounded-full w-28 select-none tracking-wider font-mono uppercase animate-pulse">
                  <span>Typing assist...</span>
                </div>
              )}

              <div ref={liveChatBottomRef} />
            </div>

            {/* MESSAGE INPUT FOR DISPATCH */}
            <form onSubmit={handleLiveChatSubmit} className="mt-auto flex gap-2 pt-2 border-t border-white/5 shrink-0 select-none z-10">
              <input
                type="text"
                placeholder="Ask about withdrawal limits, KYC verify holds..."
                value={liveInput}
                onChange={(e) => setLiveInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2.5 text-[10px] text-white focus:outline-none focus:border-cyan-400"
                required
              />
              <button
                type="submit"
                className="p-2.5 bg-gradient-to-tr from-cyan-400 to-purple-600 text-white rounded-xl active:scale-95 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

      </div>

    </div>
  );
};
