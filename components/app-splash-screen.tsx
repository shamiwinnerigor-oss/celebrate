"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function AppSplashScreen() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Show on a fresh load and on actual page changes, but not on query/hash changes.
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 850);
    return () => window.clearTimeout(timer);
  }, [pathname]);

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
