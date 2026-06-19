/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum KYCStatus {
  UNVERIFIED = "unverified",
  PENDING = "pending",
  VERIFIED = "verified"
}

export interface UserProfile {
  uid: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  walletBalance: number;
  totalEarnings: number;
  referralCode: string;
  referredBy?: string;
  profileImage: string;
  kycStatus: KYCStatus;
  joinedAt: string;
  isBanned?: boolean;
  isPremium?: boolean;
  premiumExpiry?: string;
  premiumTier?: string;
  premiumStatus?: "inactive" | "awaiting_utr" | "verifying" | "active";
  loginStreak?: number;
  lastClaimedDate?: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  createdAt: string;
  isModerated?: boolean;
}

export enum TransactionType {
  DEPOSIT = "deposit",
  WITHDRAWAL = "withdrawal",
  FUNDING_OUT = "funding_out",
  COMMISSION_IN = "commission_in",
  REFERRAL_BONUS = "referral_bonus",
  DAILY_BONUS = "daily_bonus",
  PRODUCT_SALE = "product_sale",
  PRODUCT_PURCHASE = "product_purchase"
}

export enum TransactionStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  COMPLETED = "completed",
  VERIFIED = "verified",
  PENDING_APPROVAL = "pending_approval"
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  timestamp: string;
  description: string;
  upiId?: string; // For withdrawals/deposits
  utrCode?: string; // For UTR validated deposits
}

export interface FundingPlan {
  id: string;
  amount: number;
  commission: number;
  durationSeconds: number;
  sellerName: string;
  productName: string;
}

export interface ActiveFunding {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  commission: number;
  sellerName: string;
  productName: string;
  secondsRemaining: number;
  totalSeconds: number;
  createdAt: string;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: string;
  seen: boolean;
  imageUrl?: string;
}

export interface ChatThread {
  id: string; // "userId-sellerId"
  participantIds: string[];
  productId?: string;
  productTitle?: string;
  lastMessageText: string;
  lastMessageTime: string;
  unreadCount: { [userId: string]: number };
  isTyping?: { [userId: string]: boolean };
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: "reward" | "deposit" | "withdrawal" | "message" | "offer" | "system";
  timestamp: string;
  read: boolean;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  amount: number;
  upiId: string;
  status: TransactionStatus;
  timestamp: string;
  riskScore: number; // 0-100 calculated by anti-fraud check eg. instant withdrawal without funding history
}

export interface SupportTicket {
  id: string;
  userId: string;
  username: string;
  category: "deposit" | "kyc" | "reward" | "bug" | "other";
  subject: string;
  message: string;
  status: "open" | "resolved";
  timestamp: string;
  replies: { sender: string; text: string; timestamp: string }[];
  imageUrl?: string;
}

export interface RewardTier {
  activityAmount: number;
  rewardCredits: number;
}

export interface LeaderboardEntry {
  username: string;
  name: string;
  earnings: number;
  referrals: number;
  rank: number;
  streak?: number;
}
