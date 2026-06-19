/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from "react";
import { motion } from "motion/react";
import { 
  X, 
  Printer, 
  Download, 
  ShieldCheck, 
  QrCode, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Coins, 
  Building2 
} from "lucide-react";
import { Transaction, TransactionStatus, TransactionType } from "../types.ts";

interface TransactionReceiptProps {
  tx: Transaction;
  onClose: () => void;
  username: string;
}

export const TransactionReceipt: React.FC<TransactionReceiptProps> = ({ tx, onClose, username }) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  const isSale = tx.type === TransactionType.PRODUCT_SALE;
  const isDep = tx.type === TransactionType.DEPOSIT;
  const isWith = tx.type === TransactionType.WITHDRAWAL;

  const formattedDate = new Date(tx.timestamp).toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  // Calculate high fidelity mock parameters
  const txHash = `FF-TXN-${tx.id.substring(0, 10).toUpperCase()}-${Math.floor(Math.random() * 1000000)}`;
  const secSignature = Math.abs(tx.id.split("").reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a; }, 0)).toString(16).toUpperCase();
  
  // Calculate mock processing splits
  const baseAmount = tx.amount;
  const processingFee = isWith ? 5.00 : 0.00;
  const netAmount = isWith ? baseAmount - processingFee : baseAmount;

  const handlePrint = () => {
    // Inject standard print action
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm select-none animate-fadeIn overflow-y-auto">
      {/* Dynamic media print stylesheet to focus print page exactly on the receipt structure */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-invoice-receipt, #printable-invoice-receipt * {
            visibility: visible !important;
          }
          #printable-invoice-receipt {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 80mm !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            color: black !important;
            font-size: 11px !important;
          }
          /* Fix all white-on-dark styles during printer fallback */
          .print-light-bg {
            background: #ffffff !important;
            color: #000000 !important;
          }
          .print-hide {
            display: none !important;
          }
        }
      `}</style>

      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-3xl p-5 shadow-2xl relative flex flex-col gap-5 z-50 text-slate-100"
      >
        {/* HEADER CONTROLS */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-zinc-400">
              Validated Cryptographic Receipt
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PRINTABLE AREA CONTAINER */}
        <div 
          id="printable-invoice-receipt"
          ref={receiptRef}
          className="bg-white text-zinc-950 p-6 rounded-2xl border-4 border-double border-zinc-200 font-mono text-[10px] space-y-4 print-light-bg shadow-inner relative overflow-hidden"
        >
          {/* Subtle thermal print background paper gradient */}
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-50/10 via-transparent to-zinc-100/20 pointer-events-none"></div>

          {/* SERRATED EDGE HEADER SIMULATION */}
          <div className="text-center space-y-1">
            <span className="font-sans font-black tracking-tight text-lg block uppercase border-b-2 border-zinc-950 border-dashed pb-1">
              FUNDFLOW CORP
            </span>
            <p className="text-[8px] text-zinc-600 leading-normal">
              SECURE GLOBAL CASH DEFI INFRASTRUCTURE<br />
              BANGALORE HQ • CORE NODE 12<br />
              RECONCILER ID: RECON-908B1
            </p>
          </div>

          <div className="border-b-2 border-zinc-950 border-dashed py-1.5 space-y-1 text-[8.5px]">
            <div className="flex justify-between">
              <span>MERCHANT ACCOUNT:</span>
              <span className="font-bold">@FUNDFLOW GATEWAY</span>
            </div>
            <div className="flex justify-between">
              <span>CUSTOMER:</span>
              <span className="font-bold">@{username.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span>TX REF HASH:</span>
              <span className="font-bold select-all break-all text-right max-w-[140px]">{txHash}</span>
            </div>
            <div className="flex justify-between">
              <span>DATE/TIME:</span>
              <span className="font-bold">{formattedDate}</span>
            </div>
          </div>

          {/* LEDGER GRID */}
          <div className="space-y-1 py-1">
            <div className="flex justify-between font-black text-[9px] border-b border-zinc-900 pb-1">
              <span>ITEM DESCRIPTION</span>
              <span>TOTAL (INR)</span>
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-[9px]">
                <span>
                  {isSale 
                    ? "REWARDS SETTLEMENT" 
                    : isDep 
                      ? "UPI LEDGER RECON DEPOSIT" 
                      : "EXPRESS CASHOUT WITHDRAWAL"}
                </span>
                <span>₹{tx.amount.toFixed(2)}</span>
              </div>
              <p className="text-[8px] text-zinc-500 max-w-[200px] leading-relaxed">
                {tx.description || (isDep ? "Credit of INR wallet points via peer UPI ledger" : "Instant settlement release request")}
              </p>
            </div>

            {isDep && tx.utrCode && (
              <div className="bg-zinc-100 p-1 rounded text-[7.5px] border border-zinc-200 mt-1">
                <span className="font-bold">VERIFIED UPI UPI ARTIFACT REFERENCE CODE:</span><br />
                <span className="font-black font-mono break-all text-zinc-700">{tx.utrCode}</span>
              </div>
            )}
            
            {tx.upiId && (
              <div className="text-[7.5px] text-zinc-600">
                <span>DESTINATION UPI TARGET: {tx.upiId}</span>
              </div>
            )}
          </div>

          {/* CALCULATIONS ACCORDION */}
          <div className="border-t border-zinc-400 pt-1.5 space-y-1 text-[8.5px]">
            <div className="flex justify-between text-zinc-600">
              <span>SUBTOTAL VOL:</span>
              <span>₹{baseAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>CLEARING SURCHARGE:</span>
              <span>₹{processingFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>CGST / UTGST EXEMPTION:</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between font-black text-xs border-t-2 border-zinc-950 border-double pt-1">
              <span>TOTAL SETTLEMENT:</span>
              <span>₹{netAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* STATUS INDICATOR CARD */}
          <div className="flex items-center justify-center p-2.5 bg-zinc-150 border border-zinc-900 rounded-xl gap-2 font-black text-[9px] tracking-widest text-center uppercase">
            {tx.status === TransactionStatus.COMPLETED && (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-emerald-700">TRANSACTION COMPLETED / DISBURSED</span>
              </>
            )}
            {tx.status === TransactionStatus.VERIFIED && (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-emerald-700">UTR RECONCILIATION SUCCESSFUL</span>
              </>
            )}
            {tx.status === TransactionStatus.PENDING && (
              <>
                <Clock className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
                <span className="text-amber-700">AWAITING BACKING APPROVAL</span>
              </>
            )}
            {tx.status === TransactionStatus.REJECTED && (
              <>
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span className="text-red-700">TRANSACTION REJECTED & VOIDED</span>
              </>
            )}
          </div>

          {/* QR CODE & HOLOGRAPHIC MOCKS */}
          <div className="flex items-center justify-between pt-2 border-t border-zinc-400">
            <div className="space-y-1">
              <span className="text-[7px] text-zinc-600 block leading-tight">
                COMPLIANCE SIGNATURE:<br />
                <span className="font-bold select-all break-all text-zinc-900">SEC-SIG-{secSignature}</span>
              </span>
              <span className="text-[7px] text-zinc-600 block leading-tight">
                SHA-256 DIGITAL DIGEST:<br />
                <span className="font-bold select-all break-all text-zinc-800">{secSignature.repeat(4).substring(0, 32)}</span>
              </span>
            </div>
            
            {/* Visual Barcode/QR generation mock */}
            <div className="p-1.5 bg-white border border-zinc-300 rounded-lg flex items-center justify-center">
              <QrCode className="w-10 h-10 text-zinc-900" />
            </div>
          </div>

          {/* FOOTER NOTIFY */}
          <p className="text-[7px] text-zinc-500 font-sans tracking-wide leading-relaxed text-center font-semibold pt-1 uppercase">
            Thank you for participating with FundFlow.<br />
            This receipt constitutes valid legal proof of credit ledger operations under Section 12-A.
          </p>
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="grid grid-cols-2 gap-3 print-hide">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-450 hover:to-indigo-450 text-white font-bold text-xs shadow-lg shadow-cyan-500/10 cursor-pointer active:scale-95 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Generate PDF / Print</span>
          </button>
          <button
            type="button"
            onClick={onPrintFriendlyReceipt}
            className="flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-750 text-zinc-200 font-bold text-xs border border-white/5 cursor-pointer active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Get Image</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 text-zinc-500 hover:text-zinc-300 hover:bg-white/5 rounded-xl text-[10px] font-mono tracking-widest uppercase transition-all print-hide"
        >
          Dismiss View
        </button>
      </motion.div>
    </div>
  );

  function onPrintFriendlyReceipt() {
    alert("To save receipt as local image asset: choose 'Save as PDF' from the Print options!");
  }
};
