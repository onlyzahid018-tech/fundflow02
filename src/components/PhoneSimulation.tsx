/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Smartphone, Wifi, Battery, Sparkles, MonitorSmartphone, Sun, Moon } from "lucide-react";
import { useAppState } from "../context/StateContext.tsx";

interface PhoneSimulationProps {
  children: React.ReactNode;
  activeLanguage: string;
  setLanguage: (lang: "en" | "hi" | "es") => void;
}

export const PhoneSimulation: React.FC<PhoneSimulationProps> = ({ children, activeLanguage, setLanguage }) => {
  const { theme, setTheme } = useAppState();
  const [deviceTime, setDeviceTime] = useState("");
  const [batteryLevel, setBatteryLevel] = useState(98);
  const [isMobileView, setIsMobileView] = useState(true);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      const strMins = minutes < 10 ? "0" + minutes : minutes;
      setDeviceTime(`${hours}:${strMins}`);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000 * 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`h-screen w-screen bg-[#020617] text-slate-100 font-sans flex flex-col overflow-hidden select-none selection:bg-cyan-500/30 relative ${theme === "light" ? "light-theme" : ""}`}>
      
      {/* Decorative Background Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* DIRECT FULLSCREEN SCREEN VIEW */}
      <div 
        id="fullscreen_viewport_frame"
        className="flex-1 flex flex-col relative w-full h-full overflow-hidden"
      >
        {children}
      </div>

    </div>
  );
};
