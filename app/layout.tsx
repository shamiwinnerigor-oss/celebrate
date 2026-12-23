import type { Metadata } from "next";
import "./globals.css";
import "./template-polish.css";
import { SiteHeader } from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import AppSplashScreen from "@/components/app-splash-screen";
export const metadata: Metadata = {
  title: "Celebrate — Make every moment worth celebrating",
  description: "Create beautiful, personal celebration websites. Add your photos, write your message, and share one unforgettable link.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://celebrate.vercel.app"),
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg"
  },
  openGraph: { title:"Celebrate", description:"Turn your memories into a celebration worth sharing.", type:"website" }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body><AppSplashScreen/><SiteHeader/>{children}<SiteFooter/></body></html>;
}