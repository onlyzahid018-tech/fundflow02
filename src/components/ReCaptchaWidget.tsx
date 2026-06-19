/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";

interface ReCaptchaWidgetProps {
  onVerify: (token: string) => void;
  onExpired?: () => void;
}

export const ReCaptchaWidget: React.FC<ReCaptchaWidgetProps> = ({ onVerify, onExpired }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let widgetId: any = null;

    const renderWidget = () => {
      if (
        typeof window !== "undefined" &&
        (window as any).grecaptcha &&
        (window as any).grecaptcha.render &&
        containerRef.current
      ) {
        clearInterval(interval);
        try {
          // Clean container contents to prevent double rendering
          containerRef.current.innerHTML = "";
          widgetId = (window as any).grecaptcha.render(containerRef.current, {
            sitekey: "6LeeSh0tAAAAAFuyjtY8KJ9cCTX6ZTImOPW7lM8r",
            theme: "dark",
            callback: (token: string) => {
              onVerify(token);
            },
            "expired-callback": () => {
              if (onExpired) onExpired();
            }
          });
        } catch (e) {
          console.warn("Google grecaptcha render error:", e);
        }
      }
    };

    renderWidget();
    interval = setInterval(renderWidget, 800);

    return () => {
      clearInterval(interval);
      if (
        widgetId !== null &&
        typeof window !== "undefined" &&
        (window as any).grecaptcha &&
        (window as any).grecaptcha.reset
      ) {
        try {
          (window as any).grecaptcha.reset(widgetId);
        } catch (e) {
          // silent ignore
        }
      }
    };
  }, [onVerify, onExpired]);

  return (
    <div className="flex flex-col items-center justify-center py-2.5 px-3 bg-white/5 border border-white/5 rounded-2xl select-none">
      <span className="text-[8px] font-mono font-bold uppercase text-slate-500 mb-1.5 tracking-wider">
        reCAPTCHA Security Shield Required
      </span>
      <div ref={containerRef} className="min-h-[78px] flex items-center justify-center" />
    </div>
  );
};
