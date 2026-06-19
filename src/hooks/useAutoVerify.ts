import { useEffect, useRef } from "react";
import { useAppState } from "../context/StateContext";

interface AutoVerifyParams {
  success: boolean | undefined;
  amount: number;
  upiId: string;
  utrCode?: string;
  type: "deposit" | "withdrawal";
  onProcessed: () => void;
}

/**
 * Custom React Hook that:
 * 1. Listens for the 'Success' state in the validation/verification process.
 * 2. Automatically triggers an API-like database sync to credit/debit wallet balances or update statuses.
 * 3. Standardizes the instant NPCI pipeline for both deposits and withdrawals.
 */
export function useAutoVerify({
  success,
  amount,
  upiId,
  utrCode,
  type,
  onProcessed
}: AutoVerifyParams) {
  const { depositFunds, withdrawFunds } = useAppState();
  const lastProcessedRef = useRef<string | null>(null);

  useEffect(() => {
    // Generate a unique run-key to prevent multiple trigger iterations for the exact same event
    const runKey = `${type}_${amount}_${upiId}_${utrCode || "none"}_${success ? "true" : "false"}`;

    if (success && lastProcessedRef.current !== runKey) {
      lastProcessedRef.current = runKey;
      console.log(`[useAutoVerify Hook] Triggering automatic NPCI sync for ${type} of ₹${amount}.`);

      const triggerSync = async () => {
        try {
          if (type === "deposit") {
            // Write completed deposit transaction directly to Firestore and local state context
            await depositFunds(amount, upiId, utrCode);
          } else if (type === "withdrawal") {
            // Write completed withdrawal directly to Firestore and local state context as Auto-Verified
            await withdrawFunds(amount, upiId, true);
          }
          onProcessed();
        } catch (err) {
          console.error("Error running auto-verify database sync:", err);
        }
      };

      triggerSync();
    } else if (!success) {
      // Reset if the success state is cleared or reset by the UI
      lastProcessedRef.current = null;
    }
  }, [success, amount, upiId, utrCode, type, depositFunds, withdrawFunds, onProcessed]);
}
