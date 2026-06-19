import { Purchases } from "@revenuecat/purchases-js";

// Generate or fetch anonymous/unique app user ID for initialization
const appUserId = Purchases.generateRevenueCatAnonymousAppUserId();

// Configure the RevenueCat Purchases SDK using the provided test API key
export const purchases = Purchases.configure({
  apiKey: "test_zWXSVwHETLpHBbVJRfWPLudSLNn",
  appUserId: appUserId,
});

export { Purchases };
