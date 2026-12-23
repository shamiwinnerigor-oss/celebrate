"use client";

import { useEffect, useState } from "react";

export default function AppSplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("celebrate:splash-seen")) return;
      sessionStorage.setItem("celebrate:splash-seen", "1");
      setVisible(true);
      const timer = window.setTimeout(() => setVisible(false), 1450);
      return () => window.clearTimeout(timer);
    } catch {
      setVisible(false);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="celebrate-splash" role="status" aria-label="Opening Celebrate">
      <div className="celebrate-splash-brand">
        <img src="/favicon.svg" alt="" width="58" height="58" />
        <span>celebrate<span>.</span></span>
      </div>
      <div className="celebrate-splash-line"><i /></div>
    </div>
  );
}
