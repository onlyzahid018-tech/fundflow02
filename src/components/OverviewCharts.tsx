/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { TrendingUp, Sparkles, Trophy, Plus, RefreshCw } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface OverviewChartsProps {
  walletBalance: number;
  totalEarnings: number;
  activeCount: number;
  isHindi: boolean;
}

export const OverviewCharts: React.FC<OverviewChartsProps> = ({
  walletBalance,
  totalEarnings,
  activeCount,
  isHindi
}) => {
  const [selectedRange, setSelectedRange] = useState<"3d" | "7d" | "30d">("30d");

  // Generate deterministic but organic earnings trend back-calculated from totalEarnings
  const chartData = useMemo(() => {
    const data = [];
    const baseTime = new Date("2026-05-28T12:00:00Z").getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    const finalEarnings = totalEarnings > 0 ? totalEarnings : 3540; // realistic fallback if zero

    // Make 30 days of data
    for (let i = 0; i < 30; i++) {
      const dayDate = new Date(baseTime - (29 - i) * dayMs);
      const dayLabel = dayDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short"
      });

      // Organic curved progress factor (Starts around 45% of total, slopes up to 100%)
      const progress = i / 29;
      const curveProgress = 0.45 + 0.55 * Math.pow(progress, 1.4); // slightly progressive slope
      
      // Fine-grained deterministic pseudo-random noise so chart isn't a flat perfect line
      const noiseFactor = Math.sin(i * 1.7) * 0.015 + Math.cos(i * 2.1) * 0.01;
      const dayFactor = Math.min(1.0, Math.max(0.35, curveProgress + noiseFactor));
      
      const dayValue = Math.round(finalEarnings * (i === 29 ? 1.0 : dayFactor));

      data.push({
        dayIndex: i,
        date: dayLabel,
        "Net Profits": dayValue,
        "10% Extra Reward": Math.round(dayValue * 0.10)
      });
    }

    if (selectedRange === "3d") {
      return data.slice(27);
    } else if (selectedRange === "7d") {
      return data.slice(23);
    }
    return data;
  }, [totalEarnings, selectedRange]);

  // Dynamic values
  const latestEarnings = chartData[chartData.length - 1]["Net Profits"];
  const previousEarnings = chartData[0]["Net Profits"];
  const absoluteGrowth = Math.max(0, latestEarnings - previousEarnings);
  const percentageGrowth = previousEarnings > 0 
    ? ((absoluteGrowth / previousEarnings) * 100).toFixed(1) 
    : "0.0";

  return (
    <div className="w-full select-none" id="earnings_trend_chart_card">
      <div className="relative overflow-hidden bg-slate-900/40 backdrop-blur-md border border-white/5 p-4 rounded-[28px] shadow-2xl">
        {/* Glow corner */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full filter blur-xl pointer-events-none"></div>

        {/* Header section with toggle and total profit badge info */}
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="flex items-center gap-1.5 text-[8.5px] font-mono uppercase text-cyan-400 font-extrabold tracking-widest leading-none">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{isHindi ? "अर्जन ट्रेंड ग्राफ़" : "30-Day Earnings Trend"}</span>
              <span className="bg-amber-400/10 text-amber-400 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-amber-400/20 uppercase tracking-tight animate-pulse ml-1 shrink-0">
                ⭐ +10% Bonus Active
              </span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mt-1">
              ₹{totalEarnings.toLocaleString()} <span className="text-[10px] text-emerald-400 font-bold lowercase">({percentageGrowth}% increase)</span>
            </h3>
          </div>

          {/* Duration Selector pill format */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 shrink-0 select-none">
            {(["3d", "7d", "30d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRange(r)}
                className={`text-[8.5px] uppercase font-black tracking-wider px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedRange === r
                    ? "bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-cyan-500/25 text-cyan-400 shadow"
                    : "text-slate-500 hover:text-slate-350"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic description banner for 10% promotion details */}
        <div className="flex items-start gap-1 pb-2 border-b border-white/5 text-[9px] text-slate-400 select-none leading-normal">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          <span>
            {isHindi 
              ? "आपके 30 दिनों के मुनाफे में 10% अतिरिक्त बोनस शामिल है! कुल राशि सुरक्षित एस्क्रो के तहत बढ़ी।"
              : "Includes automatic +10% rebate commission and referral bonuses accrued organically daily."}
          </span>
        </div>

        {/* Interactive Line & Area Chart Container */}
        <div className="h-32 w-full mt-3 pr-2 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                {/* Cyan Glow Area Gradient */}
                <linearGradient id="colorNetProfits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                {/* 10% Extra Reward Glow Area Gradient */}
                <linearGradient id="colorExtraReward" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              {/* Grid backdrop lines */}
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff0a" />

              {/* X and Y axes */}
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 8, fontWeight: "bold" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94a3b8", fontSize: 8, fontWeight: "bold" }}
                domain={["auto", "auto"]}
              />

              {/* Customized rich tooltip */}
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const primaryVal = payload[0].value as number;
                    const bonusVal = payload[1]?.value as number || Math.round(primaryVal * 0.1);
                    return (
                      <div className="bg-slate-950/95 border border-white/10 p-2.5 rounded-xl text-left shadow-2xl backdrop-blur-md select-none font-sans">
                        <p className="text-[8.5px] font-black text-slate-400 uppercase tracking-wide">
                          {payload[0].payload.date}
                        </p>
                        <div className="space-y-0.5 mt-1 text-[10px]">
                          <div className="flex items-center gap-1.5 font-bold text-teal-400">
                            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>
                            <span>Net Cumulative: ₹{primaryVal.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-bold text-amber-400">
                            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                            <span>10% Extra Reward: +₹{bonusVal.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Primary Net profit area trend */}
              <Area
                type="monotone"
                dataKey="Net Profits"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorNetProfits)"
                dot={false}
                activeDot={{ r: 4, stroke: "#1e293b", strokeWidth: 1 }}
              />

              {/* Secondary 10% extra benefit area trend */}
              <Area
                type="monotone"
                dataKey="10% Extra Reward"
                stroke="#f59e0b"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#colorExtraReward)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Legend metrics overview bar */}
        <div className="flex justify-between items-center text-[8.5px] font-mono mt-3 pt-2 border-t border-white/5 select-none leading-none">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
            <span className="text-slate-450 uppercase font-bold">Accumulated Capital</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            <span className="text-amber-450 text-amber-400 uppercase font-semibold">+10% Premium Bonus</span>
          </div>
        </div>
      </div>
    </div>
  );
};
