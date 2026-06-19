/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Scan, 
  Fingerprint, 
  Camera, 
  AlertCircle, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  ShieldCheck, 
  ArrowRight,
  RefreshCw
} from "lucide-react";

interface BiometricUnlockProps {
  username: string;
  onUnlock: () => void;
}

export const BiometricUnlock: React.FC<BiometricUnlockProps> = ({ username, onUnlock }) => {
  const [method, setMethod] = useState<"face" | "finger" | "pin">("face");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [scanStatus, setScanStatus] = useState<"initializing" | "scanning" | "success" | "failed">("initializing");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dots, setDots] = useState<{ x: number; y: number }[]>([]);

  // Generated fallback PIN state
  const [pinInput, setPinInput] = useState<string>("");
  const [pinError, setPinError] = useState<boolean>(false);

  // Play synthetic tone using Web Audio API
  const playBeep = (freq: number, duration: number, type: OscillatorType = "sine") => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.type = type;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context beep error", e);
    }
  };

  // Set up random face tracker target overlay dots during camera run
  useEffect(() => {
    if (scanStatus === "scanning") {
      const interval = setInterval(() => {
        const list = Array.from({ length: 5 }, () => ({
          x: 20 + Math.random() * 60, // random % position
          y: 20 + Math.random() * 60
        }));
        setDots(list);
        playBeep(600 + Math.random() * 400, 0.05, "sine");
      }, 400);
      return () => clearInterval(interval);
    } else {
      setDots([]);
    }
  }, [scanStatus]);

  // Request & manage camera stream
  useEffect(() => {
    if (method !== "face") {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        setStream(null);
      }
      return;
    }

    let activeStream: MediaStream | null = null;
    let timer: NodeJS.Timeout;
    let successTimer: NodeJS.Timeout;

    const startCamera = async () => {
      setScanStatus("initializing");
      setErrorMessage(null);
      try {
        const rules = { video: { width: { ideal: 400 }, height: { ideal: 400 }, facingMode: "user" } };
        const mediaStream = await navigator.mediaDevices.getUserMedia(rules);
        activeStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setScanStatus("scanning");
        playBeep(440, 0.2, "square");

        // Simulate positive camera scan completing in ~2.8s
        timer = setTimeout(() => {
          setScanStatus("success");
          // Synthesize high-pitch success chime
          playBeep(523.25, 0.15, "triangle"); // C5
          setTimeout(() => playBeep(659.25, 0.25, "triangle"), 150); // E5

          successTimer = setTimeout(() => {
            onUnlock();
          }, 1100);
        }, 2800);

      } catch (err: any) {
        console.warn("Camera permissions active catch:", err);
        setErrorMessage("Face recognition offline. Camera access requested but blocked (Permission Denied).");
        setScanStatus("failed");
      }
    };

    startCamera();

    return () => {
      clearTimeout(timer);
      clearTimeout(successTimer);
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [method, onUnlock]);

  // Simulate fingerprint scan action
  const [fingerScanning, setFingerScanning] = useState(false);
  const handleFingerprintPress = () => {
    if (fingerScanning || scanStatus === "success") return;
    setFingerScanning(true);
    playBeep(500, 0.1, "sine");
    
    // Pulse tone every 250ms
    const soundInterval = setInterval(() => {
      playBeep(800, 0.05, "sine");
    }, 250);

    setTimeout(() => {
      clearInterval(soundInterval);
      setFingerScanning(false);
      setScanStatus("success");
      playBeep(587.33, 0.1, "triangle"); // D5
      playBeep(880, 0.25, "triangle"); // A5
      setTimeout(() => {
        onUnlock();
      }, 1000);
    }, 2000);
  };

  const handlePinUnlock = (num: string) => {
    if (pinInput.length >= 4) return;
    const nextPin = pinInput + num;
    setPinInput(nextPin);
    playBeep(1200, 0.05);

    if (nextPin.length === 4) {
      if (nextPin === "2026" || nextPin === "9942" || nextPin === "1234") {
        setScanStatus("success");
        playBeep(523.25, 0.1);
        playBeep(783.99, 0.2, "sine");
        setTimeout(() => {
          onUnlock();
        }, 800);
      } else {
        setPinError(true);
        playBeep(220, 0.35, "sawtooth");
        setTimeout(() => {
          setPinInput("");
          setPinError(false);
        }, 1000);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4 text-slate-100 overflow-hidden relative font-sans select-none">
      {/* Immersive Dark Grid Theme Backgrounds */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_50%),radial-gradient(ellipse_at_bottom,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none z-0"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-40 z-0"></div>

      <div className="w-full max-w-sm bg-gradient-to-b from-slate-900/60 to-slate-950/70 backdrop-blur-xl border border-white/5 rounded-[36px] p-6 text-center shadow-2xl relative z-10 flex flex-col justify-between min-h-[580px] gap-6 overflow-hidden">
        
        {/* TOP STATUS BAR INFO */}
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-xs text-cyan-400 font-mono font-black uppercase tracking-widest bg-cyan-950/40 border border-cyan-500/10 px-3 py-1 rounded-full w-fit mx-auto">
            <Lock className="w-3 h-3 animate-pulse" />
            <span>FundFlow Secure Vault</span>
          </div>
          <h2 className="text-xl font-black text-white font-display tracking-tight mt-1.5">
            Welcome Back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 font-extrabold">{username || "User"}</span>
          </h2>
          <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono">
            Verification required for app gateway access
          </p>
        </div>

        {/* AUTH MAIN INTERACTIVE DISPLAY PORT */}
        <div className="relative flex-1 flex flex-col items-center justify-center min-h-[260px]">
          <AnimatePresence mode="wait">
            
            {/* FACEID AUTHCAMERA STAGE */}
            {method === "face" && (
              <motion.div 
                key="face-stage"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-56 h-56 rounded-full flex items-center justify-center border-2 border-dashed border-cyan-500/25 p-1 bg-black/40 shadow-inner"
              >
                {/* Embedded Camera feed */}
                <div className="w-full h-full rounded-full overflow-hidden relative flex items-center justify-center bg-zinc-950/80">
                  {scanStatus === "failed" ? (
                    <div className="flex flex-col items-center justify-center p-4 text-center text-red-400 space-y-2 z-10">
                      <AlertCircle className="w-10 h-10 text-red-500 animate-bounce" />
                      <p className="text-[9px] uppercase font-black leading-tight tracking-widest font-mono">Scan Interrupted</p>
                    </div>
                  ) : (
                    <video 
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`w-full h-full object-cover transform scale-x-[-1] absolute inset-0 ${
                        scanStatus === "success" ? "opacity-30 blur-[2px] grayscale transition-all duration-500" : "opacity-80"
                      }`}
                    />
                  )}

                  {/* High Tech Cyber Scanning Crosshairs overlay */}
                  {scanStatus === "scanning" && (
                    <>
                      <div className="absolute inset-0 bg-cyan-500/5 animate-pulse"></div>
                      {/* Interactive glowing face tracker scan nodes */}
                      {dots.map((dot, idx) => (
                        <div 
                          key={idx}
                          className="absolute w-2 h-2 rounded-full bg-cyan-400 border border-white shadow-[0_0_8px_rgba(34,211,238,1)] animate-ping"
                          style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
                        />
                      ))}
                      {/* Scanning vertical slider target line */}
                      <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_rgba(34,211,238,1)] top-0 animate-[scanLaser_2.2s_infinite_linear]"></div>
                      <div className="absolute inset-4 border border-cyan-400/20 rounded-full animate-spin"></div>
                    </>
                  )}

                  {/* Status Overlay HUD */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-black/80 rounded-full border border-white/5 text-[8.5px] font-mono tracking-widest uppercase">
                    {scanStatus === "initializing" && <span className="text-cyan-400">CONNECTING CAM...</span>}
                    {scanStatus === "scanning" && <span className="text-cyan-400 animate-pulse">BIOMETRIC MATCHING...</span>}
                    {scanStatus === "success" && <span className="text-emerald-400 font-bold">ACCESS GRANTED</span>}
                    {scanStatus === "failed" && <span className="text-red-500">BLOCKED</span>}
                  </div>
                </div>

                {/* Circular neon outer scanning target ring */}
                <div className={`absolute inset-0 rounded-full pointer-events-none transition-colors duration-500 border-2 ${
                  scanStatus === "success" 
                    ? "border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" 
                    : scanStatus === "failed"
                      ? "border-red-500/10 shadow-none"
                      : "border-cyan-400/20 animate-pulse"
                }`}></div>
              </motion.div>
            )}

            {/* FINGERPRINT TOUCHID STAGE */}
            {method === "finger" && (
              <motion.div 
                key="finger-stage"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center space-y-4"
              >
                <button
                  type="button"
                  onTouchStart={handleFingerprintPress}
                  onMouseDown={handleFingerprintPress}
                  className={`w-32 h-32 rounded-3xl border-2 flex items-center justify-center transition-all bg-slate-950/80 cursor-pointer ${
                    scanStatus === "success"
                      ? "border-emerald-500/40 text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.2)]"
                      : fingerScanning
                        ? "border-indigo-400/80 text-indigo-400 scale-95 shadow-[0_0_30px_rgba(129,140,248,0.3)] animate-pulse"
                        : "border-white/10 text-slate-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <div className="relative">
                    <Fingerprint className={`w-16 h-16 ${fingerScanning ? "animate-[pulse_1s_infinite]" : ""}`} />
                    {fingerScanning && (
                      <div className="absolute left-0 right-0 h-0.5 bg-indigo-400 top-0 animate-[scanLaser_1s_infinite_linear]"></div>
                    )}
                  </div>
                </button>
                <div className="space-y-1 text-center">
                  <p className="text-[10px] text-zinc-400 uppercase font-mono tracking-widest">
                    {scanStatus === "success" ? (
                      <span className="text-emerald-400 font-bold">MATCH RETRIEVED</span>
                    ) : fingerScanning ? (
                      <span className="text-indigo-400 animate-pulse">RECONSTRUCTING WHORLS...</span>
                    ) : (
                      "Press & Hold fingerprint module"
                    )}
                  </p>
                  <p className="text-[8px] text-zinc-500 leading-normal max-w-[200px] mx-auto">
                    Hold sensor surface simulated on interface screen to begin high fidelity scan
                  </p>
                </div>
              </motion.div>
            )}

            {/* SECURE PIN INPUT ENTRY STAGE */}
            {method === "pin" && (
              <motion.div 
                key="pin-stage"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center space-y-6 w-full max-w-[260px]"
              >
                {/* Numeric placeholder tracks */}
                <div className="flex items-center justify-center gap-4">
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const isFilled = pinInput.length > idx;
                    return (
                      <div 
                        key={idx} 
                        className={`w-4.5 h-4.5 rounded-full border-2 transition-all ${
                          pinError
                            ? "bg-red-950/60 border-red-500"
                            : scanStatus === "success"
                              ? "bg-emerald-950/60 border-emerald-500 scale-110"
                              : isFilled 
                                ? "bg-cyan-500 border-cyan-400 scale-105 shadow-[0_0_8px_rgba(34,211,238,0.5)]" 
                                : "bg-[#0b0f19] border-white/10"
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Keypad Grid */}
                <div className="grid grid-cols-3 gap-3 w-full">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handlePinUnlock(num)}
                      className="h-12 rounded-2xl bg-black/30 border border-white/5 hover:bg-white/5 hover:border-white/10 active:scale-95 transition-all text-sm font-bold font-mono"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setPinInput("");
                      playBeep(300, 0.1);
                    }}
                    className="text-[10px] text-zinc-500 font-mono font-bold uppercase hover:text-white"
                  >
                    CLEAR
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePinUnlock("0")}
                    className="h-12 rounded-2xl bg-black/30 border border-white/5 hover:bg-white/5 hover:border-white/10 active:scale-95 transition-all text-sm font-bold font-mono"
                  >
                    0
                  </button>
                  <div className="text-[10px] flex items-center justify-center text-zinc-600 font-mono">
                    2026/9942
                  </div>
                </div>

                <p className="text-[8px] text-zinc-500 text-center uppercase font-mono">
                  Enter master vault security unlock pin code
                </p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* BOTTOM METADATA/DECISION PANELS */}
        <div className="space-y-4">
          
          {/* Status Message */}
          <div className="min-h-[28px] flex items-center justify-center">
            {errorMessage && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-1.5 text-[8.5px] text-red-400 flex items-center gap-1 text-left max-w-xs animate-fadeIn leading-relaxed">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                <span>Camera Blocked. Use fingerprint simulation or enter PIN code.</span>
              </div>
            )}
            {scanStatus === "success" && (
              <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-1 flex items-center gap-1.5 text-[10px] text-emerald-400 animate-pulse font-mono uppercase font-black tracking-wide">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verification successful!</span>
              </div>
            )}
          </div>

          {/* METHOD TOGGLE MENU SELECTIONS */}
          <div className="border-t border-white/5 pt-4 flex gap-1 justify-around">
            <button
              onClick={() => setMethod("face")}
              className={`flex-1 py-1.5 rounded-xl text-[9px] font-mono font-black uppercase flex flex-col items-center gap-1 transition-all ${
                method === "face" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Face Scan</span>
            </button>
            <button
              onClick={() => setMethod("finger")}
              className={`flex-1 py-1.5 rounded-xl text-[9px] font-mono font-black uppercase flex flex-col items-center gap-1 transition-all ${
                method === "finger" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/25" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              <span>Touch ID</span>
            </button>
            <button
              onClick={() => setMethod("pin")}
              className={`flex-1 py-1.5 rounded-xl text-[9px] font-mono font-black uppercase flex flex-col items-center gap-1 transition-all ${
                method === "pin" ? "bg-white/5 text-slate-300 border border-white/10" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Vault PIN</span>
            </button>
          </div>

          <div className="text-[8px] tracking-wide text-zinc-500 hover:text-zinc-400 transition-colors uppercase font-mono pointer-events-none flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500/60" />
            <span>256-bit hardware enclave secure transaction layer</span>
          </div>

        </div>

      </div>

      <style>{`
        @keyframes scanLaser {
          0% { top: 0%; opacity: 0.8; }
          45% { opacity: 1; }
          50% { top: 100%; opacity: 0.8; }
          55% { opacity: 1; }
          100% { top: 0%; opacity: 0.8; }
        }
      `}</style>
    </div>
  );
};
