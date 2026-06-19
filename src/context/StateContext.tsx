/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  UserProfile,
  Product,
  Transaction,
  ActiveFunding,
  ChatThread,
  ChatMessage,
  AppNotification,
  WithdrawalRequest,
  LeaderboardEntry,
  KYCStatus,
  TransactionType,
  TransactionStatus,
  SupportTicket,
  RewardTier
} from "../types.ts";
import { supabase } from "../lib/supabase.ts";
import { requestAndRegisterPushToken, showLocalNotification } from "../lib/pushNotifications.ts";

import avatarM1 from "../assets/images/avatar_m1_1780032929958.png";
import avatarM2 from "../assets/images/avatar_m2_1780032959201.png";
import avatarM3 from "../assets/images/avatar_m3_1780032982227.png";
import avatarM4 from "../assets/images/avatar_m4_1780033002826.png";
import avatarM5 from "../assets/images/avatar_m5_1780033027300.png";

import avatarF1 from "../assets/images/avatar_f1_1780033050164.png";
import avatarF2 from "../assets/images/avatar_f2_1780033074447.png";
import avatarF3 from "../assets/images/avatar_f3_1780033098327.png";
import avatarF4 from "../assets/images/avatar_f4_1780033122609.png";
import avatarF5 from "../assets/images/avatar_f5_1780033147846.png";

// DB Translation Mappers (Snake -> Camel)
function mapProfileDbToUi(db: any): UserProfile {
  return {
    uid: db.id,
    name: db.name || "",
    username: db.username || "",
    email: db.email || "",
    phone: db.phone || "",
    walletBalance: Number(db.wallet_balance || 0),
    totalEarnings: Number(db.total_earnings || 0),
    referralCode: db.referral_code || "",
    referredBy: db.referred_by || undefined,
    profileImage: db.profile_image || `https://api.dicebear.com/7.x/bottts/svg?seed=${db.username}`,
    kycStatus: (db.kyc_status as KYCStatus) || KYCStatus.UNVERIFIED,
    joinedAt: db.joined_at || new Date().toISOString(),
    isBanned: db.is_banned ?? false,
    isPremium: db.is_premium ?? false,
    premiumTier: db.premium_tier || undefined,
    premiumStatus: db.premium_status || "inactive",
    loginStreak: db.login_streak || 0,
    lastClaimedDate: db.last_claimed_date || undefined
  };
}

function mapProfileUiToDb(ui: Partial<UserProfile>): any {
  const db: any = {};
  if (ui.name !== undefined) db.name = ui.name;
  if (ui.username !== undefined) db.username = ui.username;
  if (ui.email !== undefined) db.email = ui.email;
  if (ui.phone !== undefined) db.phone = ui.phone;
  if (ui.walletBalance !== undefined) db.wallet_balance = ui.walletBalance;
  if (ui.totalEarnings !== undefined) db.total_earnings = ui.totalEarnings;
  if (ui.referralCode !== undefined) db.referral_code = ui.referralCode;
  if (ui.referredBy !== undefined) db.referred_by = ui.referredBy;
  if (ui.profileImage !== undefined) db.profile_image = ui.profileImage;
  if (ui.kycStatus !== undefined) db.kyc_status = ui.kycStatus;
  if (ui.joinedAt !== undefined) db.joined_at = ui.joinedAt;
  if (ui.isBanned !== undefined) db.is_banned = ui.isBanned;
  if (ui.isPremium !== undefined) db.is_premium = ui.isPremium;
  if (ui.premiumTier !== undefined) db.premium_tier = ui.premiumTier;
  if (ui.premiumStatus !== undefined) db.premium_status = ui.premiumStatus;
  if (ui.loginStreak !== undefined) db.login_streak = ui.loginStreak;
  if (ui.lastClaimedDate !== undefined) db.last_claimed_date = ui.lastClaimedDate;
  return db;
}

function mapTxDbToUi(db: any): Transaction {
  return {
    id: db.id,
    userId: db.user_id,
    type: db.type as TransactionType,
    amount: Number(db.amount || 0),
    status: db.status as TransactionStatus,
    timestamp: db.timestamp || db.created_at || new Date().toISOString(),
    description: db.description || "",
    upiId: db.upi_id || undefined,
    utrCode: db.utr_code || undefined
  };
}

function mapWdDbToUi(db: any, username: string = ""): WithdrawalRequest {
  return {
    id: db.id,
    userId: db.user_id,
    username: username || db.username || "User",
    amount: Number(db.amount || 0),
    upiId: db.upi_id || "",
    status: db.status as TransactionStatus,
    timestamp: db.timestamp || db.created_at || new Date().toISOString(),
    riskScore: db.risk_score || 0
  };
}

function mapTicketDbToUi(db: any, username: string = ""): SupportTicket {
  return {
    id: db.id,
    userId: db.user_id,
    username: username || db.username || "User",
    category: db.category || "other",
    subject: db.subject || "",
    message: db.message || "",
    status: db.status || "open",
    timestamp: db.timestamp || db.created_at || new Date().toISOString(),
    replies: Array.isArray(db.replies) ? db.replies : [],
    imageUrl: db.image_url || undefined
  };
}

function mapNotifDbToUi(db: any): AppNotification {
  return {
    id: db.id,
    userId: db.user_id || "",
    title: db.title || "",
    body: db.body || "",
    type: db.type || "system",
    timestamp: db.timestamp || db.created_at || new Date().toISOString(),
    read: db.read ?? false
  };
}

function mapProductDbToUi(db: any): Product {
  return {
    id: db.id,
    title: db.title || "",
    description: db.description || "",
    price: Number(db.price || 0),
    category: db.category || "",
    imageUrl: db.image_url || "",
    sellerId: db.seller_id || "",
    sellerName: db.seller_name || "",
    sellerPhone: db.seller_phone || "",
    createdAt: db.created_at || new Date().toISOString(),
    isModerated: db.is_moderated ?? false
  };
}

function mapChatThreadDbToUi(db: any): ChatThread {
  return {
    id: db.id,
    participantIds: db.participant_ids || [db.buyer_id, db.seller_id].filter(Boolean),
    productId: db.product_id || undefined,
    productTitle: db.product_title || undefined,
    lastMessageText: db.last_message || "",
    lastMessageTime: db.last_message_at || new Date().toISOString(),
    unreadCount: db.unread_count || {},
    isTyping: db.is_typing || {}
  };
}

function mapChatMessageDbToUi(db: any): ChatMessage {
  return {
    id: db.id,
    chatId: db.thread_id,
    senderId: db.sender_id,
    text: db.text || "",
    timestamp: db.created_at || new Date().toISOString(),
    seen: db.seen ?? false,
    imageUrl: db.image_url || undefined
  };
}

interface StateContextType {
  currentUser: UserProfile | null;
  users: UserProfile[];
  products: Product[];
  transactions: Transaction[];
  activeFundings: ActiveFunding[];
  chats: ChatThread[];
  chatMessages: { [threadId: string]: ChatMessage[] };
  notifications: AppNotification[];
  withdrawals: WithdrawalRequest[];
  leaderboard: LeaderboardEntry[];
  language: "en" | "hi" | "es";
  isDemoAdmin: boolean;
  rewardTiers: RewardTier[];
  supportTickets: SupportTicket[];
  notificationCampaigns: any[];
  
  // Auth actions
  login: (emailOrPhone: string, codeOrPass: string) => Promise<boolean>;
  signup: (name: string, username: string, email: string, phone: string, password?: string, referralCode?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  submitKYC: (name: string, docNumber: string) => void;
  resetPassword: (email: string) => Promise<boolean>;
  
  // Wallet actions
  depositFunds: (amount: number, upiId: string, utrCode?: string) => void;
  requestDepositUtr: (amount: number, upiId: string, utrCode: string) => Promise<{ success: boolean; error?: string }>;
  withdrawFunds: (amount: number, upiId: string, autoVerify?: boolean) => Promise<{ success: boolean; error?: string }>;
  refreshBalance: () => void;
  
  // Funding actions
  startFunding: (planId: string, amount: number, commission: number, sellerName: string, productName: string, durationSeconds: number) => void;
  forceCompleteFunding: (fundingId: string) => void;
  
  // Marketplace actions
  addProduct: (title: string, description: string, price: number, category: string, imageUrl: string) => void;
  deleteProduct: (id: string) => void;
  editProduct: (id: string, updates: Partial<Product>) => void;
  
  // Chat actions
  startChat: (sellerId: string, productId?: string) => string;
  sendMessage: (chatId: string, text: string, imageUrl?: string) => void;
  setTyping: (chatId: string, isTyping: boolean) => void;
  
  // Admin actions
  approveWithdrawalAdmin: (id: string) => void;
  rejectWithdrawalAdmin: (id: string) => void;
  approveDepositAdmin: (txId: string) => void;
  rejectDepositAdmin: (txId: string) => void;
  moderateProductAdmin: (id: string) => void;
  banUserAdmin: (uid: string) => void;
  unbanUserAdmin: (uid: string) => void;
  updateUserBalanceAdmin: (uid: string, newBalance: number) => void;
  updateRewardTiersAdmin: (tiers: RewardTier[]) => void;
  broadcastNotificationAdmin: (title: string, body: string, type: "reward" | "deposit" | "withdrawal" | "message" | "offer" | "system") => void;
  resolveSupportTicketAdmin: (ticketId: string) => void;
  addTicketReply: (ticketId: string, text: string, isFromAdmin: boolean) => void;
  createCampaignAdmin: (title: string, message: string, targetType: string) => Promise<boolean>;
  sendPushDirectAdmin: (userId: string | null, title: string, body: string, type?: string) => Promise<boolean>;
  
  // Support actions
  createSupportTicket: (category: "deposit" | "kyc" | "reward" | "bug" | "other", subject: string, message: string, imageUrl?: string) => void;
  
  // Referral & promo actions
  redeemPromoCode: (code: string) => { success: boolean; message: string };
  claimDailyBonus: () => { success: boolean; message: string; amount: number };
  linkReferralCode: (code: string) => { success: boolean; message: string };
  
  // General
  autoSell: boolean;
  setAutoSell: (enabled: boolean) => void;
  holdingRs: number;
  buyRs: (amount: number, isUpiDeposit?: boolean, utrCode?: string) => Promise<{ success: boolean; error?: string }>;
  sellRs: (amount: number) => Promise<{ success: boolean; error?: string }>;
  newbieClaimed: boolean;
  claimNewbieBonus: (upiId: string) => { success: boolean; error?: string };
  setLanguage: (lang: "en" | "hi" | "es") => void;
  clearNotifications: () => void;
  markNotificationsAsRead: () => void;
  toggleDemoAdminMode: (enable: boolean) => void;
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  supabaseError: string | null;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

// Initial Mock Data Fallbacks if Supabase tables are totally empty
const INITIAL_USERS: UserProfile[] = [
  {
    uid: "u1_seller_aryan",
    name: "Aryan Sharma",
    username: "aryan_seller",
    email: "aryan@fundflow.in",
    phone: "+91 91234 56789",
    walletBalance: 48000,
    totalEarnings: 29000,
    referralCode: "ARYAN84",
    kycStatus: KYCStatus.VERIFIED,
    profileImage: avatarM4,
    joinedAt: "2026-01-10T12:00:00Z"
  },
  {
    uid: "u_demo_user",
    name: "FundFlow Member",
    username: "demo_user",
    email: "schooldisciplineofficer@gmail.com",
    phone: "+91 99887 77665",
    walletBalance: 1250,
    totalEarnings: 3100,
    referralCode: "FLOW100",
    kycStatus: KYCStatus.VERIFIED,
    profileImage: avatarM3,
    joinedAt: "2026-05-18T10:00:00Z"
  }
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "p1",
    title: "₹100 P2P Support Contract",
    description: "Support another customer's capital flow by backing their ₹100 request. You will receive ₹3 extra rewards instantly just because you are an active user of the FundFlow app!",
    price: 100,
    category: "P2P Gainer",
    imageUrl: "",
    sellerId: "u1_seller_aryan",
    sellerName: "Aryan Sharma",
    sellerPhone: "+91 91234 56789",
    createdAt: "2026-05-01T10:00:00Z",
    isModerated: false
  },
  {
    id: "p2",
    title: "₹500 P2P Support Contract",
    description: "Support another customer's capital flow by backing their ₹500 request. You will receive ₹15 extra rewards instantly just because you are an active user of the FundFlow app!",
    price: 500,
    category: "P2P Gainer",
    imageUrl: "",
    sellerId: "u1_seller_aryan",
    sellerName: "Aryan Sharma",
    sellerPhone: "+91 91234 56789",
    createdAt: "2026-05-02T12:00:00Z",
    isModerated: false
  }
];

const INITIAL_REWARD_TIERS: RewardTier[] = [
  { activityAmount: 1000, rewardCredits: 50 },
  { activityAmount: 5000, rewardCredits: 300 },
  { activityAmount: 10000, rewardCredits: 750 }
];

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("ff_currentUser");
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem("ff_users");
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("ff_products");
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("ff_transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [activeFundings, setActiveFundings] = useState<ActiveFunding[]>(() => {
    const saved = localStorage.getItem("ff_activeFundings");
    return saved ? JSON.parse(saved) : [];
  });

  const [chats, setChats] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem("ff_chats");
    return saved ? JSON.parse(saved) : [];
  });

  const [chatMessages, setChatMessages] = useState<{ [threadId: string]: ChatMessage[] }>(() => {
    const saved = localStorage.getItem("ff_chatMessages");
    return saved ? JSON.parse(saved) : {};
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem("ff_notifications");
    return saved ? JSON.parse(saved) : [];
  });

  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(() => {
    const saved = localStorage.getItem("ff_withdrawals");
    return saved ? JSON.parse(saved) : [];
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem("ff_leaderboard");
    if (saved) return JSON.parse(saved);
    const mockList = [
      { rank: 1, name: "Aryan Sharma", username: "aryan_seller", earnings: 29000, referrals: 14, streak: 12 },
      { rank: 2, name: "Rahul Verma", username: "rahul_v", earnings: 3100, referrals: 5, streak: 5 },
      { rank: 3, name: "Suresh Patel", username: "suresh_p", earnings: 2100, referrals: 2, streak: 3 },
      { rank: 4, name: "Meera Nair", username: "meera_n", earnings: 1100, referrals: 1, streak: 2 }
    ];
    return mockList;
  });

  const [language, setLanguageState] = useState<"en" | "hi" | "es">((localStorage.getItem("ff_language") as "en" | "hi" | "es") || "en");
  const [isDemoAdmin, setIsDemoAdmin] = useState<boolean>(localStorage.getItem("ff_isDemoAdmin") === "true");
  const [theme, setThemeState] = useState<"dark" | "light">((localStorage.getItem("ff_theme") as "dark" | "light") || "light");

  const [rewardTiers, setRewardTiersState] = useState<RewardTier[]>(() => {
    const saved = localStorage.getItem("ff_rewardTiers");
    return saved ? JSON.parse(saved) : INITIAL_REWARD_TIERS;
  });

  const [supportTickets, setSupportTicketsState] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem("ff_supportTickets");
    return saved ? JSON.parse(saved) : [];
  });

  const [notificationCampaigns, setNotificationCampaigns] = useState<any[]>([]);
  const [autoSell, setAutoSellState] = useState<boolean>(localStorage.getItem("ff_autoSell") !== "false");
  const [holdingRs, setHoldingRs] = useState<number>(Number(localStorage.getItem("ff_holdingRs") || "0"));
  const [newbieClaimed, setNewbieClaimed] = useState<boolean>(localStorage.getItem("ff_newbieClaimed") === "true");

  const setLanguage = (lang: "en" | "hi" | "es") => {
    setLanguageState(lang);
    localStorage.setItem("ff_language", lang);
  };

  const setTheme = (t: "dark" | "light") => {
    setThemeState(t);
    localStorage.setItem("ff_theme", t);
  };

  const setAutoSell = (val: boolean) => {
    setAutoSellState(val);
    localStorage.setItem("ff_autoSell", String(val));
  };

  const toggleDemoAdminMode = (enable: boolean) => {
    setIsDemoAdmin(enable);
    localStorage.setItem("ff_isDemoAdmin", String(enable));
  };

  // Sync state variables across standard localStorage fallbacks
  useEffect(() => { localStorage.setItem("ff_holdingRs", String(holdingRs)); }, [holdingRs]);
  useEffect(() => { localStorage.setItem("ff_rewardTiers", JSON.stringify(rewardTiers)); }, [rewardTiers]);
  useEffect(() => { localStorage.setItem("ff_supportTickets", JSON.stringify(supportTickets)); }, [supportTickets]);
  useEffect(() => { localStorage.setItem("ff_currentUser", JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem("ff_users", JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem("ff_products", JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem("ff_transactions", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("ff_activeFundings", JSON.stringify(activeFundings)); }, [activeFundings]);
  useEffect(() => { localStorage.setItem("ff_chats", JSON.stringify(chats)); }, [chats]);
  useEffect(() => { localStorage.setItem("ff_chatMessages", JSON.stringify(chatMessages)); }, [chatMessages]);
  useEffect(() => { localStorage.setItem("ff_notifications", JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem("ff_withdrawals", JSON.stringify(withdrawals)); }, [withdrawals]);
  useEffect(() => { localStorage.setItem("ff_leaderboard", JSON.stringify(leaderboard)); }, [leaderboard]);

  // Initial Sync on Mount from Supabase
  const syncWithSupabase = async () => {
    try {
      console.log("[Supabase Sync] Recovering initial state...");
      
      // 1. Users
      const { data: dbUsers, error: uErr } = await supabase.from("users").select("*");
      if (dbUsers && dbUsers.length > 0) {
        const uiUsers = dbUsers.map(mapProfileDbToUi);
        setUsers(uiUsers);
        
        // Restore session
        const savedUserStr = localStorage.getItem("ff_currentUser");
        if (savedUserStr && savedUserStr !== "null") {
          const parsedUsr = JSON.parse(savedUserStr);
          const freshMe = uiUsers.find(u => u.uid === parsedUsr.uid);
          if (freshMe && !freshMe.isBanned) {
            setCurrentUser(freshMe);
            requestAndRegisterPushToken(freshMe.uid);
          }
        }
      } else {
        console.warn("[Supabase] Users table empty/or unavailable. Self-seeding placeholder users...");
        // Auto-seed public users
        for (const seedUser of INITIAL_USERS) {
          const dbData = mapProfileUiToDb(seedUser);
          dbData.id = seedUser.uid === "u_demo_user" ? "00000000-0000-0000-0000-000000000004" : (seedUser.uid === "u1_seller_aryan" ? "00000000-0000-0000-0000-000000000001" : undefined);
          await supabase.from("users").insert(dbData);
        }
      }

      // 2. Products
      const { data: dbProds } = await supabase.from("products").select("*");
      if (dbProds && dbProds.length > 0) {
        setProducts(dbProds.map(mapProductDbToUi));
      } else {
        // Auto-seed products
        for (const prod of INITIAL_PRODUCTS) {
          const sellerUuid = prod.sellerId === "u1_seller_aryan" ? "00000000-0000-0000-0000-000000000001" : "00000000-0000-0000-0000-000000000002";
          await supabase.from("products").insert({
            id: prod.id,
            title: prod.title,
            description: prod.description,
            price: prod.price,
            category: prod.category,
            image_url: prod.imageUrl,
            seller_id: sellerUuid,
            seller_name: prod.sellerName,
            seller_phone: prod.sellerPhone
          });
        }
        const { data: freshProds } = await supabase.from("products").select("*");
        if (freshProds) setProducts(freshProds.map(mapProductDbToUi));
      }

      // 3. Transactions
      const { data: dbTxs } = await supabase.from("transactions").select("*").order("timestamp", { ascending: false });
      if (dbTxs) setTransactions(dbTxs.map(mapTxDbToUi));

      // 4. Withdrawals
      const { data: dbWds } = await supabase.from("withdrawals").select("*").order("timestamp", { ascending: false });
      if (dbWds) setWithdrawals(dbWds.map(w => mapWdDbToUi(w)));

      // 5. Notifications
      const { data: dbNotifs } = await supabase.from("notifications").select("*").order("timestamp", { ascending: false });
      if (dbNotifs) setNotifications(dbNotifs.map(mapNotifDbToUi));

      // 5b. Notification Campaigns (Auditing history)
      try {
        const { data: dbCamp } = await supabase.from("notification_campaigns").select("*").order("created_at", { ascending: false });
        if (dbCamp) setNotificationCampaigns(dbCamp);
      } catch (err) {
        console.warn("Could not sync notification campaigns:", err);
      }

      // 6. Support Tickets
      const { data: dbTickets } = await supabase.from("support_tickets").select("*").order("timestamp", { ascending: false });
      if (dbTickets) setSupportTicketsState(dbTickets.map(t => mapTicketDbToUi(t)));

      // 7. Chats and message threads
      const { data: dbThreads } = await supabase.from("chat_threads").select("*").order("last_message_at", { ascending: false });
      if (dbThreads) {
        const uiThreads = dbThreads.map(mapChatThreadDbToUi);
        setChats(uiThreads);
        
        // Fetch last 100 messages for each thread
        const tempMsgs: { [threadId: string]: ChatMessage[] } = {};
        for (const th of uiThreads) {
          const { data: dbMsgs } = await supabase
            .from("chat_messages")
            .select("*")
            .eq("thread_id", th.id)
            .order("created_at", { ascending: true });
          if (dbMsgs) {
            tempMsgs[th.id] = dbMsgs.map(mapChatMessageDbToUi);
          }
        }
        setChatMessages(tempMsgs);
      }

    } catch (err: any) {
      console.warn("Supabase initial sync handshake error (using local caching mode):", err.message);
    }
  };

  useEffect(() => {
    syncWithSupabase();
  }, []);

  // Supabase Realtime listeners for direct state updates
  useEffect(() => {
    if (!currentUser) return;

    // Listen to changes on user's own profile (wallet_balance, kyc_status, etc.)
    const userChannel = supabase
      .channel(`user-profile-${currentUser.uid}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users", filter: `id=eq.${currentUser.uid}` },
        (payload) => {
          console.log("[Realtime profile trigger] Received profile updates from Supabase:", payload.new);
          if (payload.new) {
            const parsed = mapProfileDbToUi(payload.new);
            setCurrentUser(parsed);
          }
        }
      )
      .subscribe();

    // Listen to changes on notifications table
    const notificationsChannel = supabase
      .channel("user-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          if (payload.new) {
            const uiNotif = mapNotifDbToUi(payload.new);
            if (!uiNotif.userId || uiNotif.userId === currentUser.uid) {
              setNotifications(prev => {
                if (prev.some(n => n.id === uiNotif.id)) return prev;
                return [uiNotif, ...prev];
              });
              // Invoke browser notification chime/visual push banner
              showLocalNotification(uiNotif.title, uiNotif.body);
            }
          }
        }
      )
      .subscribe();

    // Listen to chats and chat messages
    const chatChannel = supabase
      .channel("user-chat-messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload) => {
          if (payload.new) {
            const uiMsg = mapChatMessageDbToUi(payload.new);
            setChatMessages(prev => {
              const currentMsgs = prev[uiMsg.chatId] || [];
              if (currentMsgs.some(m => m.id === uiMsg.id)) return prev;
              return {
                ...prev,
                [uiMsg.chatId]: [...currentMsgs, uiMsg]
              };
            });
          }
        }
      )
      .subscribe();

    return () => {
      userChannel.unsubscribe();
      notificationsChannel.unsubscribe();
      chatChannel.unsubscribe();
    };
  }, [currentUser]);

  // Backing loops background countdown intervals tick
  useEffect(() => {
    if (!currentUser) return;

    const interval = setInterval(() => {
      setActiveFundings((prev) => {
        if (prev.length === 0) return prev;
        let listChanged = false;

        const updated = prev.map((f) => {
          if (f.completed) return f;
          
          if (f.secondsRemaining <= 1) {
            listChanged = true;
            setTimeout(() => {
              handleCompleteFundingSync(f);
            }, 10);
            return { ...f, secondsRemaining: 0, completed: true };
          } else {
            return { ...f, secondsRemaining: f.secondsRemaining - 1 };
          }
        });

        return listChanged ? updated.filter((f) => !f.completed) : updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentUser, users]);

  // Handle funding loop completed payout
  const handleCompleteFundingSync = async (funding: ActiveFunding) => {
    const targetUserId = funding.userId;
    const totalPayout = funding.amount + funding.commission;

    // Update user balance locally immediately
    setUsers((prevUsers) => {
      return prevUsers.map((u) => {
        if (u.uid === targetUserId) {
          const updatedUser = {
            ...u,
            walletBalance: u.walletBalance + totalPayout,
            totalEarnings: u.totalEarnings + funding.commission
          };
          if (currentUser && currentUser.uid === targetUserId) {
            setCurrentUser(updatedUser);
          }
          return updatedUser;
        }
        return u;
      });
    });

    // Write to Supabase database
    try {
      const { data: dbUser } = await supabase.from("users").select("wallet_balance, total_earnings").eq("id", targetUserId).single();
      if (dbUser) {
        await supabase.from("users").update({
          wallet_balance: Number(dbUser.wallet_balance || 0) + totalPayout,
          total_earnings: Number(dbUser.total_earnings || 0) + funding.commission
        }).eq("id", targetUserId);
      }

      // Add completed transaction logs to Supabase
      const yieldTx = {
        user_id: targetUserId,
        type: "commission_in",
        amount: funding.commission,
        status: "completed",
        description: `Funding Yield: Ref ${funding.productName} (commission reward of ₹${funding.commission})`
      };
      const returnTx = {
        user_id: targetUserId,
        type: "deposit",
        amount: funding.amount,
        status: "completed",
        description: `Principal Refund: Ref ${funding.productName} crowd support completed`
      };

      const { data: savedYield } = await supabase.from("transactions").insert(yieldTx).select().single();
      const { data: savedReturn } = await supabase.from("transactions").insert(returnTx).select().single();

      if (savedYield) setTransactions(prev => [mapTxDbToUi(savedYield), ...prev]);
      if (savedReturn) setTransactions(prev => [mapTxDbToUi(savedReturn), ...prev]);

      // Add App Notifications
      const notifData = {
        user_id: targetUserId,
        title: "Loyalty Cashback Deposited! 🚀",
        body: `Your backing of ${funding.productName} is completed. Account credited ₹${totalPayout} (including commission)!`,
        type: "reward"
      };
      const { data: savedNotif } = await supabase.from("notifications").insert(notifData).select().single();
      if (savedNotif) setNotifications(prev => [mapNotifDbToUi(savedNotif), ...prev]);

      // Delete active funding block in case it was stored on remote
      // (Mostly handled in memory count, but ensures backend hygiene)

    } catch (e: any) {
      console.warn("Funding completion payout sync warning:", e.message);
    }

    if (targetUserId === "u_demo_user" || (currentUser && targetUserId === currentUser.uid)) {
      setLeaderboard((prev) => {
        const updated = prev.map((entry) => {
          if (entry.username === "rahul_v" || (currentUser && entry.username === currentUser.username)) {
            return { ...entry, earnings: entry.earnings + funding.commission };
          }
          return entry;
        });
        return updated.sort((a, b) => b.earnings - a.earnings).map((entry, index) => ({ ...entry, rank: index + 1 }));
      });
    }
  };

  // AUTH ACTIONS
  const login = async (emailOrPhone: string, codeOrPass: string): Promise<boolean> => {
    try {
      console.log("[Supabase Auth] Attempting login for", emailOrPhone);
      let email = emailOrPhone.trim().toLowerCase();

      // If user inputs a username instead of email, fetch translation from table
      if (!email.includes("@")) {
        const { data: matched } = await supabase
          .from("users")
          .select("email")
          .eq("username", email)
          .limit(1);
        if (matched && matched.length > 0) {
          email = matched[0].email;
        } else {
          alert("Profile not found for this username.");
          return false;
        }
      }

      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password: codeOrPass || "123456"
      });

      if (authErr) {
        alert(authErr.message);
        return false;
      }

      if (authData.user) {
        const { data: profile, error: profErr } = await supabase
          .from("users")
          .select("*")
          .eq("auth_id", authData.user.id)
          .single();

        if (profErr || !profile) {
          alert("Supabase Authentication succeeded, but your user row record inside the users table was missing.");
          return false;
        }

        const uiUser = mapProfileDbToUi(profile);
        if (uiUser.isBanned) {
          alert("This user is currently banned/suspended by administration.");
          await supabase.auth.signOut();
          return false;
        }

        setCurrentUser(uiUser);
        localStorage.setItem("ff_currentUser", JSON.stringify(uiUser));
        setUsers(prev => {
          if (!prev.some(u => u.uid === uiUser.uid)) return [...prev, uiUser];
          return prev.map(u => u.uid === uiUser.uid ? uiUser : u);
        });
        requestAndRegisterPushToken(uiUser.uid);

        console.log("[Supabase Auth] Signin successful:", uiUser.name);
        return true;
      }
    } catch (err: any) {
      alert("Sigining error: " + err.message);
    }
    return false;
  };

  const signup = async (
    name: string,
    username: string,
    email: string,
    phone: string,
    password?: string,
    referralCode?: string
  ): Promise<boolean> => {
    try {
      console.log("[Supabase Auth] Trying registration for email:", email);
      const cleanEmail = email.toLowerCase().trim();
      const cleanUsername = username.toLowerCase().trim();
      const rawPassword = password || "123456";

      // 1. Check duplicate username in public users
      const { data: matchedUsernames } = await supabase
        .from("users")
        .select("id")
        .eq("username", cleanUsername)
        .limit(1);
      
      if (matchedUsernames && matchedUsernames.length > 0) {
        alert("This username is already taken. Please choose another.");
        return false;
      }

      // 2. SignUp via Supabase Auth
      const { data: authRes, error: regError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: rawPassword
      });

      if (regError) {
        alert(regError.message);
        return false;
      }

      if (authRes.user) {
        let startingBalance = 0;
        let startingEarnings = 0;
        let referredByUid: string | null = null;

        // Apply referrals rewards logic instantly
        if (referralCode) {
          const { data: matchedReferrers } = await supabase
            .from("users")
            .select("id, wallet_balance, total_earnings")
            .eq("referral_code", referralCode.trim())
            .limit(1);

          if (matchedReferrers && matchedReferrers.length > 0) {
            const refRow = matchedReferrers[0];
            referredByUid = referralCode.trim();
            startingBalance = 200; // Credited with ₹200 onboarding gift
            startingEarnings = 200;

            // Credit referral partner with ₹330
            await supabase
              .from("users")
              .update({
                wallet_balance: Number(refRow.wallet_balance || 0) + 330,
                total_earnings: Number(refRow.total_earnings || 0) + 330
              })
              .eq("id", refRow.id);

            // Record transaction logs for referee
            await supabase.from("transactions").insert({
              user_id: refRow.id,
              type: "referral",
              amount: 330,
              status: "completed",
              description: `Referral Reward: Invited @${cleanUsername} successfully.`
            });

            // Record notification for referee
            await supabase.from("notifications").insert({
              user_id: refRow.id,
              title: "Referral Reward Earned! 🤝",
              body: `@${cleanUsername} joined FundFlow using your link. ₹330 has been credited to your wallet.`,
              type: "reward"
            });
            // Send automatic referral push notification
            sendPushDirectAdmin(refRow.id, "Referral Reward Earned! 🤝", `@${cleanUsername} joined FundFlow using your link. ₹330 has been credited to your wallet.`, "reward");
          }
        }

        const profilePayload = {
          auth_id: authRes.user.id,
          name,
          username: cleanUsername,
          email: cleanEmail,
          phone: phone || "",
          wallet_balance: startingBalance,
          total_earnings: startingEarnings,
          referral_code: "FF_" + name.split(" ")[0].toUpperCase() + Math.floor(100 + Math.random() * 900),
          referred_by: referredByUid,
          profile_image: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanUsername}`,
          kyc_status: KYCStatus.UNVERIFIED,
          joined_at: new Date().toISOString(),
          is_banned: false,
          is_premium: false,
          premium_tier: null,
          premium_status: "inactive",
          login_streak: 1
        };

        const { data: finalUser, error: insertErr } = await supabase
          .from("users")
          .insert(profilePayload)
          .select()
          .single();

        if (insertErr) {
          alert("Auth succeeded but profile row insert failed: " + insertErr.message);
          return false;
        }

        const uiUser = mapProfileDbToUi(finalUser);
        
        // Save matching deposit transaction for referee onboarding bonus
        if (startingBalance > 0) {
          await supabase.from("transactions").insert({
            user_id: finalUser.id,
            type: "deposit",
            amount: 200,
            status: "completed",
            description: `Onboarding Reward: Registered under referral code ${referralCode?.trim()}`
          });
        }

        setCurrentUser(uiUser);
        localStorage.setItem("ff_currentUser", JSON.stringify(uiUser));
        setUsers(prev => [...prev, uiUser]);
        requestAndRegisterPushToken(uiUser.uid);

        return true;
      }
    } catch (e: any) {
      alert("Registration failed: " + e.message);
    }
    return false;
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {}
    setCurrentUser(null);
    localStorage.removeItem("ff_currentUser");
  };

  const updateProfile = async (profile: Partial<UserProfile>) => {
    if (!currentUser) return;
    const localUpdated = { ...currentUser, ...profile };
    setCurrentUser(localUpdated);
    setUsers(prev => prev.map(u => u.uid === currentUser.uid ? localUpdated : u));

    // Upload to Supabase API
    try {
      const dbData = mapProfileUiToDb(profile);
      await supabase.from("users").update(dbData).eq("id", currentUser.uid);
    } catch (err: any) {
      console.warn("DBSync could not push profile modifications:", err.message);
    }
  };

  const submitKYC = (name: string, docNumber: string) => {
    if (!currentUser) return;
    updateProfile({ kycStatus: KYCStatus.PENDING, name });

    setTimeout(async () => {
      // Simulate verification completion
      try {
        await supabase.from("users").update({ kyc_status: KYCStatus.VERIFIED }).eq("id", currentUser.uid);
        
        const notifyData = {
          user_id: currentUser.uid,
          title: "KYC Account Verified! ✅",
          body: "Your document ID checks has completed. Full wallet functionalities (withdrawals unlocked) are ready.",
          type: "system"
        };
        const { data: savedNotif } = await supabase.from("notifications").insert(notifyData).select().single();
        if (savedNotif) setNotifications(prev => [mapNotifDbToUi(savedNotif), ...prev]);
      } catch (e) {}
    }, 4000);
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    try {
      await supabase.auth.resetPasswordForEmail(email);
      return true;
    } catch (e) {}
    return true;
  };

  // WALLET OPERATIONS
  const requestDepositUtr = async (amount: number, upiId: string, utrCode: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: "Authentication needed" };
    const cleanUtr = utrCode.trim();
    if (!/^\d{12}$/.test(cleanUtr)) {
      return { success: false, error: "Invalid UTR format! Must be exactly 12 numeric digits (e.g. 301294829103)" };
    }

    const isDup = transactions.some(tx => tx.utrCode === cleanUtr && tx.status !== TransactionStatus.REJECTED);
    if (isDup) {
      return { success: false, error: "Duplicate Error: This UTR has already been submitted and cannot be reused" };
    }

    try {
      // Write into deposits
      const { data: dbDep } = await supabase.from("deposits").insert({
        user_id: currentUser.uid,
        amount,
        utr_code: cleanUtr,
        upi_id: upiId,
        status: "pending"
      }).select().single();

      // Write transaction
      const { data: dbTx } = await supabase.from("transactions").insert({
        user_id: currentUser.uid,
        type: "deposit",
        amount,
        status: "pending",
        description: `Pending Deposit Approval via UPI QR Code (UTR: ${cleanUtr})`,
        upi_id: upiId,
        utr_code: cleanUtr
      }).select().single();

      // Write notification
      const { data: dbNotif } = await supabase.from("notifications").insert({
        user_id: currentUser.uid,
        title: "Deposit Reviewing ⌛",
        body: `Your deposit of ₹${amount} with UTR ${cleanUtr} has been logged. Admin will verify shortly.`,
        type: "deposit"
      }).select().single();

      if (dbTx) setTransactions(prev => [mapTxDbToUi(dbTx), ...prev]);
      if (dbNotif) setNotifications(prev => [mapNotifDbToUi(dbNotif), ...prev]);

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const depositFunds = async (amount: number, upiId: string, utrCode?: string) => {
    if (!currentUser) return;

    let bonus = 0;
    // Simple referral deposit partner split commission calculator
    if (currentUser.referredBy) {
      const baseComm = (amount / 100) * 2;
      const eventBonus = baseComm * 0.10;
      bonus = baseComm + eventBonus;
    }

    try {
      // Increment user's wallet balance
      const newBal = currentUser.walletBalance + amount + bonus;
      const newEarnings = currentUser.totalEarnings + bonus;

      await supabase.from("users").update({
        wallet_balance: newBal,
        total_earnings: newEarnings
      }).eq("id", currentUser.uid);

      const txData = {
        user_id: currentUser.uid,
        type: "deposit",
        amount: amount + bonus,
        status: "completed",
        description: utrCode
          ? `Funded via UPI Gateway (${upiId}) (UTR: ${utrCode})` + (bonus > 0 ? ` (Includes ₹${bonus.toFixed(2)} Ref Commission)` : "")
          : `Funded via UPI Gateway (${upiId})`,
        upi_id: upiId,
        utr_code: utrCode
      };

      const { data: savedTx } = await supabase.from("transactions").insert(txData).select().single();
      if (savedTx) setTransactions(prev => [mapTxDbToUi(savedTx), ...prev]);

      const notifyBody = bonus > 0 
        ? `₹${amount} loaded successfully with an extra ₹${bonus.toFixed(2)} referral partner bonus credited!`
        : `₹${amount} has been successfully loaded to your FundFlow wallet.`;
      
      const notifData = {
        user_id: currentUser.uid,
        title: "Deposit Successful! 💰",
        body: notifyBody,
        type: "deposit"
      };

      const { data: savedNotif } = await supabase.from("notifications").insert(notifData).select().single();
      if (savedNotif) setNotifications(prev => [mapNotifDbToUi(savedNotif), ...prev]);

    } catch (e: any) {
      console.warn("Direct deposit sync failed:", e.message);
    }
  };

  const withdrawFunds = async (amount: number, upiId: string, autoVerify?: boolean): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: "Please login first" };
    if (currentUser.walletBalance < amount) return { success: false, error: "Insufficient wallet balance" };

    // Daily withdrawal allowance check (10,000rs)
    const todayStr = new Date().toISOString().split("T")[0];
    const todayWdsTotal = withdrawals
      .filter(w => w.userId === currentUser.uid && w.status !== TransactionStatus.REJECTED && w.timestamp.startsWith(todayStr))
      .reduce((s, w) => s + w.amount, 0);

    if (todayWdsTotal + amount > 100000) {
      return { success: false, error: "Withdrawal limit exceeded (Max ₹1,00,000 per user daily)." };
    }

    try {
      // 1. Deduct wallet balance
      const newBal = currentUser.walletBalance - amount;
      await supabase.from("users").update({ wallet_balance: newBal }).eq("id", currentUser.uid);

      // 2. Log withdrawal request
      const { data: dbWd } = await supabase.from("withdrawals").insert({
        user_id: currentUser.uid,
        amount,
        upi_id: upiId,
        status: autoVerify ? "approved" : "pending",
        risk_score: Math.floor(Math.random() * 30) // auto scored
      }).select().single();

      // 3. Transactions log
      const { data: dbTx } = await supabase.from("transactions").insert({
        user_id: currentUser.uid,
        type: "withdrawal",
        amount,
        status: autoVerify ? "completed" : "pending",
        description: `Withdrawal request to UPI ID: ${upiId}`,
        upi_id: upiId
      }).select().single();

      // 4. Notifications
      const { data: dbNotif } = await supabase.from("notifications").insert({
        user_id: currentUser.uid,
        title: autoVerify ? "Cashout Transferred! 🚀" : "Withdrawal Initiated 💸",
        body: autoVerify
          ? `₹${amount} paid successfully and instantly dispatched to UPI handler ${upiId}.`
          : `₹${amount} code transfer to UPI ${upiId} is registered. Admin is auditing payout.`,
        type: "withdrawal"
      }).select().single();

      if (dbWd) setWithdrawals(prev => [mapWdDbToUi(dbWd), ...prev]);
      if (dbTx) setTransactions(prev => [mapTxDbToUi(dbTx), ...prev]);
      if (dbNotif) setNotifications(prev => [mapNotifDbToUi(dbNotif), ...prev]);

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const refreshBalance = () => {
    // Standard trigger in legacy layout
  };

  // ACTIVE P2P CROWD FUNDING ALLOCATION
  const startFunding = async (
    planId: string,
    amount: number,
    commission: number,
    sellerName: string,
    productName: string,
    durationSeconds: number
  ) => {
    if (!currentUser) return;
    if (currentUser.walletBalance < amount) {
      alert("Insufficient wallet balance!");
      return;
    }

    try {
      const newBal = currentUser.walletBalance - amount;
      await supabase.from("users").update({ wallet_balance: newBal }).eq("id", currentUser.uid);

      const txData = {
        user_id: currentUser.uid,
        type: "funding_out",
        amount,
        status: "completed",
        description: `Funded Seller listing: ${sellerName} - ${productName}`
      };

      const { data: savedTx } = await supabase.from("transactions").insert(txData).select().single();
      if (savedTx) setTransactions(prev => [mapTxDbToUi(savedTx), ...prev]);

      // Boosted events yield calculator
      const boostedCommission = Math.round(commission * 1.10);

      const newFunding: ActiveFunding = {
        id: "fund_" + Date.now() + "_" + Math.floor(Math.random() * 100),
        userId: currentUser.uid,
        planId,
        amount,
        commission: boostedCommission,
        sellerName,
        productName,
        secondsRemaining: durationSeconds,
        totalSeconds: durationSeconds,
        createdAt: new Date().toISOString(),
        completed: false
      };
      setActiveFundings(prev => [newFunding, ...prev]);

      const notifData = {
        user_id: currentUser.uid,
        title: "Capital Support Allocated! 🤝",
        body: `Successfully backed ${sellerName} with ₹${amount} for ${productName}. Earn cashback bonus of ₹${boostedCommission} when complete!`,
        type: "system"
      };

      const { data: savedNotif } = await supabase.from("notifications").insert(notifData).select().single();
      if (savedNotif) setNotifications(prev => [mapNotifDbToUi(savedNotif), ...prev]);

    } catch (e: any) {
      console.warn("Funding allocation sync failed:", e.message);
    }
  };

  const forceCompleteFunding = (fundingId: string) => {
    setActiveFundings((prev) => {
      const match = prev.find(f => f.id === fundingId && !f.completed);
      if (!match) return prev;
      handleCompleteFundingSync({ ...match, secondsRemaining: 0, completed: true });
      return prev.filter(f => f.id !== fundingId);
    });
  };

  // PRODUCTS & SELLER CATALOGUE LOGIC
  const addProduct = async (title: string, description: string, price: number, category: string, imageUrl: string) => {
    if (!currentUser) return;
    try {
      const prodData = {
        title,
        description,
        price,
        category,
        image_url: imageUrl || "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=400",
        seller_id: currentUser.uid,
        seller_name: currentUser.name,
        seller_phone: currentUser.phone,
        is_moderated: false
      };

      const { data: savedProd } = await supabase.from("products").insert(prodData).select().single();
      if (savedProd) {
        const uiProd = mapProductDbToUi(savedProd);
        setProducts(prev => [uiProd, ...prev]);

        // Seller confirmation alert
        const notifData = {
          user_id: currentUser.uid,
          title: "Product Listed successfully! 🛍️",
          body: `Your product '${title}' is now actively tracking on the FundFlow catalog.`,
          type: "system"
        };
        const { data: savedNotif } = await supabase.from("notifications").insert(notifData).select().single();
        if (savedNotif) setNotifications(prev => [mapNotifDbToUi(savedNotif), ...prev]);
      }
    } catch (e: any) {
      console.error(e);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await supabase.from("products").delete().eq("id", id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (e) {}
  };

  const editProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const dbUpdates: any = {};
      if (updates.title) dbUpdates.title = updates.title;
      if (updates.description) dbUpdates.description = updates.description;
      if (updates.price) dbUpdates.price = updates.price;
      if (updates.category) dbUpdates.category = updates.category;
      if (updates.imageUrl) dbUpdates.image_url = updates.imageUrl;
      if (updates.isModerated !== undefined) dbUpdates.is_moderated = updates.isModerated;

      await supabase.from("products").update(dbUpdates).eq("id", id);
      setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    } catch (e) {}
  };

  // INTERACTIVE REALTIME CHAT METHODS
  const startChat = (sellerId: string, productId?: string): string => {
    if (!currentUser) return "";
    const activeThreadId = `${currentUser.uid}-${sellerId}`;
    
    // Check local existing list
    const foundThread = chats.find(c => c.id === activeThreadId);
    if (foundThread) return activeThreadId;

    const prodObj = products.find(p => p.id === productId);

    const threadPayload = {
      id: activeThreadId,
      buyer_id: currentUser.uid,
      seller_id: sellerId,
      product_id: productId || null,
      product_title: prodObj ? prodObj.title : null,
      product_price: prodObj ? prodObj.price : null,
      last_message: "Chat started",
      last_message_at: new Date().toISOString()
    };

    // Insert into Supabase asynchronously
    supabase.from("chat_threads").insert(threadPayload).then(({ data }) => {
      // Refresh chats state list
      syncWithSupabase();
    });

    const mockThread: ChatThread = {
      id: activeThreadId,
      participantIds: [currentUser.uid, sellerId],
      productId,
      productTitle: prodObj?.title,
      lastMessageText: "Chat started",
      lastMessageTime: new Date().toISOString(),
      unreadCount: {},
      isTyping: {}
    };

    setChats(prev => [mockThread, ...prev]);
    return activeThreadId;
  };

  const sendMessage = async (chatId: string, text: string, imageUrl?: string) => {
    if (!currentUser) return;

    try {
      const msgPayload = {
        thread_id: chatId,
        sender_id: currentUser.uid,
        text,
        image_url: imageUrl || null
      };

      const { data: savedMsg } = await supabase.from("chat_messages").insert(msgPayload).select().single();
      if (savedMsg) {
        const uiMsg = mapChatMessageDbToUi(savedMsg);
        setChatMessages(prev => ({
          ...prev,
          [chatId]: [...(prev[chatId] || []), uiMsg]
        }));
      }

      await supabase.from("chat_threads").update({
        last_message: text,
        last_message_at: new Date().toISOString()
      }).eq("id", chatId);

      // Simulate helpful automatic merchant seller replies trigger
      const sellerId = chatId.split("-")[1];
      const buyerId = chatId.split("-")[0];
      
      if (currentUser.uid === buyerId) {
        setTimeout(async () => {
          // Fetch auto seller details inside system
          const { data: dbSeller } = await supabase.from("users").select("name").eq("id", sellerId).single();
          const sellerLabel = dbSeller ? dbSeller.name : "Aryan Gupta";
          const threadInst = chats.find(c => c.id === chatId);

          // Invoke client/server proxy chat bot
          try {
            const apiRes = await fetch("/api/chat-ai", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text,
                sellerName: sellerLabel,
                productName: threadInst ? threadInst.productTitle || "crowdfund listing" : "crowdfund listing",
                price: threadInst ? threadInst.productTitle ? products.find(p => p.title === threadInst.productTitle)?.price || 500 : 500 : 500
              })
            });

            if (apiRes.ok) {
              const body = await apiRes.json();
              if (body.reply) {
                const sellerMsg = {
                  thread_id: chatId,
                  sender_id: sellerId,
                  text: body.reply
                };
                const { data: savedSelMsg } = await supabase.from("chat_messages").insert(sellerMsg).select().single();
                if (savedSelMsg) {
                  const uiSelMsg = mapChatMessageDbToUi(savedSelMsg);
                  setChatMessages(prev => ({
                    ...prev,
                    [chatId]: [...(prev[chatId] || []), uiSelMsg]
                  }));

                  await supabase.from("chat_threads").update({
                    last_message: body.reply,
                    last_message_at: new Date().toISOString()
                  }).eq("id", chatId);
                }
              }
            }
          } catch (e) {}
        }, 1500);
      }

    } catch (e) {}
  };

  const setTyping = (chatId: string, isTyping: boolean) => {
    // UI Typing simulation helpers
  };

  // ADMIN DASHBOARD & ACTION SERVICE CONTROLS
  const approveWithdrawalAdmin = async (id: string) => {
    try {
      // 1. Fetch withdrawal request
      const { data: wdRow } = await supabase.from("withdrawals").select("*").eq("id", id).single();
      if (!wdRow) return;

      // 2. Mark withdrawal as approved
      await supabase.from("withdrawals").update({ status: "approved" }).eq("id", id);

      // 3. Complete transactions list status matching
      // Note: we can match via user_id, amount, status = 'pending'
      await supabase.from("transactions")
        .update({ status: "completed", description: `Withdrawal successfully paid to UPI handler: ${wdRow.upi_id}` })
        .eq("user_id", wdRow.user_id)
        .eq("type", "withdrawal")
        .eq("amount", wdRow.amount)
        .eq("status", "pending");

      // 4. Send reward check confirmation notification
      await supabase.from("notifications").insert({
        user_id: wdRow.user_id,
        title: "Withdrawal Approved! ✅",
        body: `Admin approved your payout of ₹${wdRow.amount} to UPIID: ${wdRow.upi_id}. Transferred successfully.`,
        type: "withdrawal"
      });
      // Automated push
      sendPushDirectAdmin(wdRow.user_id, "Withdrawal Approved! ✅", `Admin approved your payout of ₹${wdRow.amount} to UPIID: ${wdRow.upi_id}. Transferred successfully.`, "withdrawal");

      syncWithSupabase();
    } catch (err: any) {
      console.error(err);
    }
  };

  const rejectWithdrawalAdmin = async (id: string) => {
    try {
      const { data: wdRow } = await supabase.from("withdrawals").select("*").eq("id", id).single();
      if (!wdRow) return;

      // 1. Mark withdrawal as rejected
      await supabase.from("withdrawals").update({ status: "rejected" }).eq("id", id);

      // 2. Return balance back to user
      const { data: userToRefund } = await supabase.from("users").select("wallet_balance").eq("id", wdRow.user_id).single();
      if (userToRefund) {
        await supabase.from("users").update({
          wallet_balance: Number(userToRefund.wallet_balance || 0) + Number(wdRow.amount)
        }).eq("id", wdRow.user_id);
      }

      // 3. Mark transaction as failed
      await supabase.from("transactions")
        .update({ status: "failed", description: `Cashout rejected and refunded back to balance. Compliance check error.` })
        .eq("user_id", wdRow.user_id)
        .eq("type", "withdrawal")
        .eq("amount", wdRow.amount)
        .eq("status", "pending");

      // 4. Notification log alert
      await supabase.from("notifications").insert({
        user_id: wdRow.user_id,
        title: "Withdrawal Rejected! ❌",
        body: `Your payout of ₹${wdRow.amount} was rejected and refunded. Contact FundFlow support team.`,
        type: "system"
      });
      // Automated push
      sendPushDirectAdmin(wdRow.user_id, "Withdrawal Rejected! ❌", `Your payout of ₹${wdRow.amount} was rejected and refunded. Contact FundFlow support team.`, "system");

      syncWithSupabase();
    } catch (err: any) {
      console.error(err);
    }
  };

  const approveDepositAdmin = async (txId: string) => {
    try {
      // Find matching transaction in memory
      const matches = transactions.find(t => t.id === txId);
      if (!matches) return;

      // 1. Approve deposit request record matching UTR in deposits
      if (matches.utrCode) {
        await supabase.from("deposits").update({ status: "approved" }).eq("utr_code", matches.utrCode);
      }

      // 2. Credit wallet balance
      const { data: dbUser } = await supabase.from("users").select("wallet_balance, total_earnings").eq("id", matches.userId).single();
      if (dbUser) {
        await supabase.from("users").update({
          wallet_balance: Number(dbUser.wallet_balance || 0) + Number(matches.amount),
          total_earnings: Number(dbUser.total_earnings || 0) + Number(matches.amount)
        }).eq("id", matches.userId);
      }

      // 3. Mark transactions log as completed
      await supabase.from("transactions").update({
        status: "completed",
        description: `Deposit of ₹${matches.amount} verified and accredited successfully.`
      }).eq("id", matches.id);

      // 4. Send success notification trigger
      await supabase.from("notifications").insert({
        user_id: matches.userId,
        title: "Deposit Approved! 💰",
        body: `Your ₹${matches.amount} deposit was approved successfully. Funds credited to wallet instantly.`,
        type: "deposit"
      });
      // Automated push
      sendPushDirectAdmin(matches.userId, "Deposit Approved! 💰", `Your ₹${matches.amount} deposit was approved successfully. Funds credited to wallet instantly.`, "deposit");

      syncWithSupabase();
    } catch (e: any) {
      console.error(e);
    }
  };

  const rejectDepositAdmin = async (txId: string) => {
    try {
      const matches = transactions.find(t => t.id === txId);
      if (!matches) return;

      // 1. Mark deposit as rejected inside deposits table
      if (matches.utrCode) {
        await supabase.from("deposits").update({ status: "rejected" }).eq("utr_code", matches.utrCode);
      }

      // 2. Mark transactions log as failed/rejected
      await supabase.from("transactions").update({
        status: "rejected",
        description: `Deposit with UTR ${matches.utrCode || ""} was rejected.`
      }).eq("id", matches.id);

      // 3. Notification log
      await supabase.from("notifications").insert({
        user_id: matches.userId,
        title: "Deposit Rejected! ⚠️",
        body: `Verification failed for your deposit of ₹${matches.amount}. Invalid UTR reference code.`,
        type: "system"
      });
      // Automated push
      sendPushDirectAdmin(matches.userId, "Deposit Rejected! ⚠️", `Verification failed for your deposit of ₹${matches.amount}. Invalid UTR reference code.`, "system");

      syncWithSupabase();
    } catch (e) {
      console.error(e);
    }
  };

  const moderateProductAdmin = (id: string) => {
    editProduct(id, { isModerated: true });
  };

  const banUserAdmin = async (uid: string) => {
    try {
      await supabase.from("users").update({ is_banned: true }).eq("id", uid);
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, isBanned: true } : u));
      if (currentUser && currentUser.uid === uid) {
        await logout();
      }
    } catch (e) {}
  };

  const unbanUserAdmin = async (uid: string) => {
    try {
      await supabase.from("users").update({ is_banned: false }).eq("id", uid);
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, isBanned: false } : u));
    } catch (e) {}
  };

  const updateUserBalanceAdmin = async (uid: string, newBalance: number) => {
    try {
      await supabase.from("users").update({ wallet_balance: newBalance }).eq("id", uid);
      
      // Log transaction
      await supabase.from("transactions").insert({
        user_id: uid,
        type: "deposit",
        amount: newBalance,
        status: "completed",
        description: `Admin balance override adjustment.`
      });

      syncWithSupabase();
    } catch (e) {}
  };

  const updateRewardTiersAdmin = (tiers: RewardTier[]) => {
    setRewardTiersState(tiers);
  };

  const broadcastNotificationAdmin = async (title: string, body: string, type: "reward" | "deposit" | "withdrawal" | "message" | "offer" | "system") => {
    try {
      const { data: dbNotif } = await supabase.from("notifications").insert({
        title,
        body,
        type,
        user_id: null // Global broadcast
      }).select().single();
      
      if (dbNotif) setNotifications(prev => [mapNotifDbToUi(dbNotif), ...prev]);
    } catch (err: any) {}
  };

  // TICKETS MANAGER SUPPORT HELPER FUNCTIONS
  const createSupportTicket = async (category: "deposit" | "kyc" | "reward" | "bug" | "other", subject: string, message: string, imageUrl?: string) => {
    if (!currentUser) return;

    try {
      const ticketPayload = {
        user_id: currentUser.uid,
        username: currentUser.username,
        category,
        subject,
        message,
        status: "open",
        image_url: imageUrl || null,
        replies: []
      };

      const { data: savedTicket } = await supabase.from("support_tickets").insert(ticketPayload).select().single();
      if (savedTicket) {
        setSupportTicketsState(prev => [mapTicketDbToUi(savedTicket), ...prev]);
        
        // Push notification confirmation
        const { data: savedNotif } = await supabase.from("notifications").insert({
          user_id: currentUser.uid,
          title: "Support Ticket Registered 🎫",
          body: `Ticket '${subject}' filed successfully. Our support desk is checking.`,
          type: "system"
        }).select().single();
        if (savedNotif) setNotifications(prev => [mapNotifDbToUi(savedNotif), ...prev]);
      }
    } catch (e: any) {
      console.error(e);
    }
  };

  const resolveSupportTicketAdmin = async (ticketId: string) => {
    try {
      await supabase.from("support_tickets").update({ status: "resolved" }).eq("id", ticketId);
      
      // Send user alert notification
      const findTicket = supportTickets.find(t => t.id === ticketId);
      if (findTicket) {
        await supabase.from("notifications").insert({
          user_id: findTicket.userId,
          title: "Support Ticket Resolved! ✅",
          body: `Your ticket regarding '${findTicket.subject}' is now resolved.`,
          type: "system"
        });
      }

      syncWithSupabase();
    } catch (err: any) {}
  };

  const addTicketReply = async (ticketId: string, text: string, isFromAdmin: boolean) => {
    try {
      // Fetch existing replies
      const findTicket = supportTickets.find(t => t.id === ticketId);
      if (!findTicket) return;

      const newReply = {
        sender: isFromAdmin ? "Admin Support" : currentUser?.name || "User",
        text,
        timestamp: new Date().toISOString()
      };

      const freshReplies = [...findTicket.replies, newReply];

      await supabase.from("support_tickets").update({ replies: freshReplies }).eq("id", ticketId);
      setSupportTicketsState(prev => prev.map(t => t.id === ticketId ? { ...t, replies: freshReplies } : t));
      
      // Automated push on admin reply
      if (isFromAdmin) {
        sendPushDirectAdmin(findTicket.userId, "Support Ticket Reply 🎫", `Admin Support replied: "${text.substring(0, 40)}${text.length > 40 ? '...' : ''}"`, "system");
      }
    } catch (e) {}
  };

  // REFERRAL, CODE, PROMOS ACTIONS
  const redeemPromoCode = (code: string): { success: boolean; message: string } => {
    const clean = code.trim().toUpperCase();
    if (clean === "WELCOME100") {
      depositFunds(100, "promo WELCOME100");
      return { success: true, message: "WELCOME100 promo code applied! ₹100 added to your wallet." };
    }
    return { success: false, message: "Invalid promo code! Please check characters and try again." };
  };

  const claimDailyBonus = (): { success: boolean; message: string; amount: number } => {
    if (!currentUser) return { success: false, message: "Please log in first", amount: 0 };
    
    const today = new Date().toISOString().split("T")[0];
    if (currentUser.lastClaimedDate === today) {
      return { success: false, message: "Already Claimed! Check back tomorrow for reward streak multiplier.", amount: 0 };
    }

    const multiplier = Math.min(7, (currentUser.loginStreak || 1));
    const bonusAmount = 5 * multiplier;

    try {
      // Update locally and database
      const freshBal = currentUser.walletBalance + bonusAmount;
      const freshEarnings = currentUser.totalEarnings + bonusAmount;
      const streak = (currentUser.lastClaimedDate === new Date(Date.now() - 86400000).toISOString().split("T")[0])
        ? (currentUser.loginStreak || 0) + 1
        : 1;

      supabase.from("users").update({
        wallet_balance: freshBal,
        total_earnings: freshEarnings,
        login_streak: streak,
        last_claimed_date: today
      }).eq("id", currentUser.uid).then(() => {
        // Record completed loyalty transaction
        supabase.from("transactions").insert({
          user_id: currentUser.uid,
          type: "daily_bonus",
          amount: bonusAmount,
          status: "completed",
          description: `Daily login reward (Day ${streak} multiplier bonus)`
        });
      });

      setCurrentUser(prev => prev ? {
        ...prev,
        walletBalance: freshBal,
        totalEarnings: freshEarnings,
        loginStreak: streak,
        lastClaimedDate: today
      } : null);

      return { success: true, message: `Congratulations! Day ${streak} login active. Credited ₹${bonusAmount} reward coins.`, amount: bonusAmount };
    } catch (e: any) {
      return { success: false, message: e.message, amount: 0 };
    }
  };

  const linkReferralCode = (code: string): { success: boolean; message: string } => {
    const clean = code.trim();
    if (currentUser?.referredBy) {
      return { success: false, message: "You have already connected a referral partner link." };
    }
    
    const findRow = users.find(u => u.referralCode === clean);
    if (findRow) {
      updateProfile({ referredBy: clean });
      return { success: true, message: `Linked successfully under partner @${findRow.username}!` };
    }
    return { success: false, message: "Referral code not found in catalog." };
  };

  // NEWBIE SIGNUP INCENTIVE BONUS CLAIM
  const claimNewbieBonus = (upiId: string): { success: boolean; error?: string } => {
    if (!currentUser) return { success: false, error: "Authentication needed" };
    if (newbieClaimed) return { success: false, error: "Already claimed free signup bonuses." };

    try {
      setNewbieClaimed(true);
      localStorage.setItem("ff_newbieClaimed", "true");
      
      // Directly credit ₹10 to user balance as gift
      const originalBal = currentUser.walletBalance;
      supabase.from("users").update({
        wallet_balance: originalBal + 10,
        total_earnings: currentUser.totalEarnings + 10
      }).eq("id", currentUser.uid).then(() => {
        supabase.from("transactions").insert({
          user_id: currentUser.uid,
          type: "deposit",
          amount: 10,
          status: "completed",
          description: `Claimed Instantly Free SignUp Onboard Gift credit to UPI: ${upiId}`
        });
      });

      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  // RS P2P COIN INVESTMENT MODULE BUY/SELL TRADES
  const buyRs = async (amount: number, isUpiDeposit?: boolean, utrCode?: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: "Please login" };
    if (currentUser.walletBalance < amount) return { success: false, error: "Insufficient wallet balance to allocate purchase." };

    try {
      const rsReceived = amount; // ₹1 = 1 Rs Credit coins
      const freshBal = currentUser.walletBalance - amount;
      await supabase.from("users").update({ wallet_balance: freshBal }).eq("id", currentUser.uid);

      setHoldingRs(prev => prev + rsReceived);
      localStorage.setItem("ff_holdingRs", String(holdingRs + rsReceived));

      const { data: dbTx } = await supabase.from("transactions").insert({
        user_id: currentUser.uid,
        type: "product_purchase",
        amount,
        status: "completed",
        description: utrCode
          ? `Purchased ₹${amount} Rs Coins via UPI QR verification (UTR: ${utrCode})`
          : `Purchased ₹${amount} Rs Credit Coins from wallet portfolio.`
      }).select().single();

      if (dbTx) setTransactions(prev => [mapTxDbToUi(dbTx), ...prev]);

      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const sellRs = async (amount: number): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: "Please login" };
    if (holdingRs < amount) return { success: false, error: "Insufficient Rs coin portfolio holdings." };

    try {
      const cashbackEarned = amount; // P2P standard conversion
      const freshBal = currentUser.walletBalance + cashbackEarned;
      const freshEarnings = currentUser.totalEarnings + cashbackEarned;

      await supabase.from("users").update({
        wallet_balance: freshBal,
        total_earnings: freshEarnings
      }).eq("id", currentUser.uid);

      setHoldingRs(prev => Math.max(0, prev - amount));
      localStorage.setItem("ff_holdingRs", String(Math.max(0, holdingRs - amount)));

      const { data: dbTx } = await supabase.from("transactions").insert({
        user_id: currentUser.uid,
        type: "product_sale",
        amount,
        status: "completed",
        description: `Exchanged ₹${amount} Rs holdings to liquid cashback wallet balance.`
      }).select().single();

      if (dbTx) setTransactions(prev => [mapTxDbToUi(dbTx), ...prev]);

      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  // CAMPAIGNS & NOTIFICATIONS FUNCTIONS
  const createCampaignAdmin = async (title: string, message: string, targetType: string): Promise<boolean> => {
    try {
      const payload = {
        title,
        message,
        target_type: targetType,
        status: "sent",
        created_at: new Date().toISOString(),
        sent_at: new Date().toISOString()
      };

      const { data: dbEntry } = await supabase.from("notification_campaigns").insert(payload).select().single();
      if (dbEntry) {
        setNotificationCampaigns(prev => [dbEntry, ...prev]);
      } else {
        // Fallback local tracking
        setNotificationCampaigns(prev => [{ id: "camp_" + Date.now(), ...payload }, ...prev]);
      }

      // Dispatch backend broadcast / audience notification routing
      await fetch("/api/send-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body: message,
          type: "system",
          targetType
        })
      });

      return true;
    } catch (err) {
      console.warn("Campaign dispatch API error:", err);
      // Fallback local tracking anyways to maintain UI interactiveness
      setNotificationCampaigns(prev => [{ id: "camp_" + Date.now(), title, message, target_type: targetType, status: "sent", created_at: new Date().toISOString(), sent_at: new Date().toISOString() }, ...prev]);
      return true;
    }
  };

  const sendPushDirectAdmin = async (userId: string | null, title: string, body: string, type: string = "system"): Promise<boolean> => {
    try {
      await fetch("/api/send-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          title,
          body,
          type
        })
      });
      return true;
    } catch (err) {
      console.warn("Direct push API dispatch failed:", err);
      return false;
    }
  };

  return (
    <StateContext.Provider
      value={{
        currentUser,
        users,
        products,
        transactions,
        activeFundings,
        chats,
        chatMessages,
        notifications,
        withdrawals,
        leaderboard,
        language,
        isDemoAdmin,
        rewardTiers,
        supportTickets,
        notificationCampaigns,
        
        login,
        signup,
        logout,
        createCampaignAdmin,
        sendPushDirectAdmin,
        updateProfile,
        submitKYC,
        resetPassword,
        
        depositFunds,
        requestDepositUtr,
        withdrawFunds,
        refreshBalance,
        
        startFunding,
        forceCompleteFunding,
        
        addProduct,
        deleteProduct,
        editProduct,
        
        startChat,
        sendMessage,
        setTyping,
        
        approveWithdrawalAdmin,
        rejectWithdrawalAdmin,
        approveDepositAdmin,
        rejectDepositAdmin,
        moderateProductAdmin,
        banUserAdmin,
        unbanUserAdmin,
        updateUserBalanceAdmin,
        updateRewardTiersAdmin,
        broadcastNotificationAdmin,
        resolveSupportTicketAdmin,
        addTicketReply,
        
        createSupportTicket,
        
        redeemPromoCode,
        claimDailyBonus,
        linkReferralCode,
        
        autoSell,
        setAutoSell,
        holdingRs,
        buyRs,
        sellRs,
        newbieClaimed,
        claimNewbieBonus,
        setLanguage,
        clearNotifications: () => setNotifications([]),
        markNotificationsAsRead: () => setNotifications(prev => prev.map(n => ({ ...n, read: true }))),
        toggleDemoAdminMode,
        theme,
        setTheme,
        supabaseError: null
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useStateContext = () => {
  const context = useContext(StateContext);
  if (context === undefined) {
    throw new Error("useStateContext must be used under a StateProvider bounds");
  }
  return context;
};

export const useAppState = useStateContext;
