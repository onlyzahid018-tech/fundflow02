/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  Paperclip, 
  Check, 
  CheckCheck,
  ChevronLeft,
  Sparkles,
  Info,
  RefreshCw
} from "lucide-react";
import { useAppState } from "../context/StateContext.tsx";
import { translations } from "../utils/translations.ts";
import { ChatThread } from "../types.ts";

export const ChatModule: React.FC = () => {
  const { 
    currentUser, 
    chats, 
    chatMessages, 
    sendMessage, 
    products, 
    users, 
    language 
  } = useAppState();

  const t = translations[language];

  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom on thread focus
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, activeThreadId]);

  if (!currentUser) return null;

  const activeThread = chats.find((c) => c.id === activeThreadId);
  const activeMessages = activeThreadId ? chatMessages[activeThreadId] || [] : [];

  // Identify who we are chatting with
  const getThreadPartner = (thread: ChatThread) => {
    const partnerId = thread.participantIds.find((id) => id !== currentUser.uid) || "";
    const partnerMeta = users.find((u) => u.uid === partnerId);
    return {
      uid: partnerId,
      name: partnerMeta?.name || "Marketplace Merchant",
      username: partnerMeta?.username || "vendor",
      avatar: partnerMeta?.profileImage || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
      online: true // Mock online status for instant engagement
    };
  };

  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeThreadId) return;

    const currentText = text;
    setText(""); // Clear input

    // 1. Send the message
    sendMessage(activeThreadId, currentText);

    // 2. Fetch from our full-stack server-side Gemini endpoint
    const partner = getThreadPartner(activeThread!);
    const prod = products.find((p) => p.id === activeThread?.productId);
    
    try {
      const response = await fetch("/api/chat-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: currentText,
          sellerName: partner.name,
          productName: prod?.title || "listing Item",
          price: prod?.price || 1500,
          history: activeMessages.slice(-6).map((m) => ({
            role: m.senderId === currentUser.uid ? "user" : "model",
            text: m.text
          }))
        })
      });

      if (response.ok) {
        const bodyData = await response.json();
        console.log("Full-stack secured Gemini reply:", bodyData.reply);
      }
    } catch (e) {
      console.warn("Express backend /api/chat-ai unreachable. Defaulting to local context handler:", e);
    }
  };

  // Mock sending a photographic receipt or shipment slip for secure transactions
  const handleUploadFakePhoto = () => {
    if (!activeThreadId) return;
    const unsplashPics = [
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=200", // Smart watch photo
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=200", // package box tracking card
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=200"  // Keyboard cargo invoice
    ];
    const chosenImg = unsplashPics[Math.floor(Math.random() * unsplashPics.length)];
    sendMessage(activeThreadId, "Attached product receipt/photo for verification.", chosenImg);
  };

  return (
    <div className="flex-1 overflow-hidden flex flex-col h-full relative selection:bg-cyan-500/10">
      
      {!activeThreadId ? (
        /* CONVERSATION INBOX THREADS CHROME */
        <div className="flex-grow overflow-y-auto px-4 py-2 space-y-4 flex flex-col">
          <div className="flex items-center gap-2 mb-1 shrink-0">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-black text-slate-200 uppercase tracking-widest">{t.chatsTitle}</h2>
          </div>

          {chats.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-slate-900/30 border border-white/5 rounded-[32px] select-none my-auto">
              <MessageSquare className="w-8 h-8 text-slate-500 mb-2 animate-bounce" />
              <p className="text-xs text-slate-350 font-bold">Your interaction inbox is empty.</p>
              <p className="text-[10px] text-slate-500 leading-relaxed mt-1.5 max-w-xs font-semibold">Contact sellers inside the Offers tab to start bargaining or support discussions.</p>
            </div>
          ) : (
            <div className="space-y-2.5 flex-grow overflow-y-auto pb-4">
              {chats.map((chat) => {
                const partner = getThreadPartner(chat);
                const isTyping = chat.isTyping?.[partner.uid];
                const unread = chat.unreadCount?.[currentUser.uid] || 0;

                return (
                  <div
                    key={chat.id}
                    onClick={() => {
                      // Mark unread as zero
                      chat.unreadCount[currentUser.uid] = 0;
                      setActiveThreadId(chat.id);
                    }}
                    className="p-3.5 bg-slate-900/40 border border-white/5 hover:border-cyan-500/20 rounded-[28px] flex items-center justify-between cursor-pointer transition-all active:scale-98 select-none"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {/* Avatar with status indicator */}
                      <div className="relative shrink-0">
                        <img 
                          src={partner.avatar} 
                          alt={partner.name} 
                          className="w-10 h-10 rounded-[14px] object-cover border border-white/5"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950"></span>
                      </div>

                      <div className="overflow-hidden">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black text-slate-100 uppercase tracking-tight truncate">{partner.name}</h4>
                          <span className="text-[8px] text-slate-450 font-bold uppercase tracking-wider font-mono">@{partner.username}</span>
                        </div>
                        
                        <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5">
                          {isTyping ? (
                            <span className="text-cyan-400 font-extrabold tracking-wide uppercase animate-pulse">{t.typing}</span>
                          ) : (
                            chat.lastMessageText
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 ml-2">
                      <span className="text-[8px] text-slate-400 font-mono font-bold tracking-wider block mb-1">
                        {new Date(chat.lastMessageTime).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false
                        })}
                      </span>

                      {unread > 0 && (
                        <span className="text-[9px] font-black font-mono bg-cyan-500/20 text-cyan-400 border border-cyan-400/30 px-2 py-0.5 rounded-full inline-block">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ACTIVE CHAT DIALOG THREAD SCREEN */
        <div className="flex-grow flex flex-col h-full bg-[#020617] overflow-hidden relative">
          
          {/* TOP THREAD HEADER PARTNER CARD */}
          <div className="p-3.5 bg-[#020617] border-b border-white/5 flex items-center justify-between shrink-0 z-10">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setActiveThreadId(null)}
                className="p-1.5 bg-slate-950 hover:opacity-90 active:scale-95 text-slate-300 rounded-[14px] border border-white/10 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2.5">
                <img
                  src={getThreadPartner(activeThread!).avatar}
                  alt={getThreadPartner(activeThread!).name}
                  className="w-9 h-9 rounded-[14px] object-cover shrink-0 border border-white/5"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-tight">{getThreadPartner(activeThread!).name}</h4>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    <span className="text-[8px] text-slate-400 font-extrabold tracking-wider uppercase">{t.online}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Smart assist notice and info */}
            <div className="flex items-center gap-1 text-[8px] bg-cyan-700/20 text-cyan-400 border border-cyan-500/30 px-2.5 py-1 rounded-full font-black uppercase tracking-widest select-none">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Gemini Smart</span>
            </div>
          </div>

          {/* ITEM CONTEXT CARD BANNER */}
          {activeThread?.productId && (
            <div className="bg-slate-900/30 border-b border-white/5 p-2.5 flex items-center justify-between shrink-0 px-4 select-none">
              <div className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Topic:</span>
                <span className="text-[10px] text-white font-black truncate max-w-[120px] uppercase tracking-tight">{activeThread.productTitle}</span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">P2P Secure Escrow</span>
            </div>
          )}

          {/* MESSAGES LOGS LIST */}
          <div className="flex-grow overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
            {activeMessages.map((msg, index) => {
              const isMe = msg.senderId === currentUser.uid;

              return (
                <div
                  key={msg.id || index}
                  className={`flex flex-col max-w-[80%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                >
                  {/* Photo Attachment payload */}
                  {msg.imageUrl && (
                    <div className="w-44 h-28 bg-slate-800 rounded-2xl overflow-hidden border border-white/10 mb-1.5 shadow-lg">
                      <img 
                        src={msg.imageUrl} 
                        alt="attachment receipt" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  {/* text balloon wrapper */}
                  <div
                    className={`px-3.5 py-2.5 text-xs leading-relaxed font-semibold shadow-md ${
                      isMe
                        ? "bg-gradient-to-tr from-cyan-400 to-purple-600 text-white rounded-[20px] rounded-tr-none shadow-cyan-950/20"
                        : "bg-white/5 border border-white/5 text-slate-100 rounded-[20px] rounded-tl-none"
                    }`}
                  >
                    <p className="tracking-wide">{msg.text}</p>
                  </div>

                  {/* meta ticks info */}
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[8px] text-slate-450 font-mono font-bold tracking-wider">
                      {new Date(msg.timestamp).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false
                      })}
                    </span>
                    {isMe && (
                      msg.seen ? (
                        <CheckCheck className="w-3.5 h-3.5 text-cyan-400" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-slate-500" />
                      )
                    )}
                  </div>
                </div>
              );
            })}

            {/* Seller typing simulator banner placeholder */}
            {activeThread.isTyping?.[getThreadPartner(activeThread).uid] && (
              <div className="flex items-center gap-2 text-[9px] text-cyan-400 font-bold bg-cyan-700/10 px-3 py-1.5 rounded-full border border-cyan-500/20 inline-block w-36 select-none animate-pulse uppercase tracking-wider font-mono">
                <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />
                <span>Typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT FORM DESKTOP */}
          <form 
            onSubmit={handleSendMessageSubmit}
            className="p-3.5 bg-[#020617] border-t border-white/5 flex items-center gap-2 shrink-0 z-10"
          >
            {/* Attachment paperclip with mock invoice photo trigger */}
            <button
              type="button"
              onClick={handleUploadFakePhoto}
              title="Upload verified transaction invoice"
              className="p-2.5 bg-slate-950 border border-white/10 hover:text-white rounded-[14px] text-slate-400 cursor-pointer hover:bg-slate-910 transition-all active:scale-90"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="flex-1 bg-slate-950 border border-white/10 rounded-[14px] px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-cyan-400 focus:bg-slate-950 transition-all font-sans"
              placeholder={t.placeholderMsg}
              required
            />

            <button
              type="submit"
              className="p-2.5 bg-gradient-to-tr from-cyan-400 to-purple-600 hover:opacity-90 active:scale-95 rounded-[14px] text-white shadow-md cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
};
