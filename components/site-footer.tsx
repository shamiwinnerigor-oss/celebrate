"use client";

import { usePathname } from "next/navigation";

export default function SiteFooter() {
  const pathname = usePathname();
  // Shared celebration pages have their own immersive, branded ending.
  if (pathname.startsWith("/c/")) return null;

  return (
    <footer className="site-credit-footer">
      <span>© {new Date().getFullYear()} Celebrate</span>
      <span className="site-credit-divider" aria-hidden="true">·</span>
      <span>Built by <a href="https://igorwinner.vercel.app/" target="_blank" rel="noopener noreferrer">Igor Winner <span aria-hidden="true">↗</span></a></span>
    </footer>
  );
}
