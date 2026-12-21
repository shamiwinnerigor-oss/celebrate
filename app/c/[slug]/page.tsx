import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import CelebrationExperience from "@/components/celebration-experience";

export const revalidate = 0;

async function getCelebration(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key);
  const { data, error } = await supabase.from("celebrations")
    .select("title,recipient,message,occasion,template_id,theme_bg,theme_ink,theme_accent,photos,customization,created_at,visibility")
    .eq("slug", slug).eq("published", true).single();
  return error ? null : data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCelebration(slug);
  if (!data) return { title: "Celebration not found | Celebrate" };
  const title = String(data.title || "A special celebration");
  const description = String(data.message || "A personal celebration made with love.").slice(0, 155);
  const photos = Array.isArray(data.photos) ? data.photos as string[] : [];
  const image = photos[0];
  return {
    title: `${title} | Celebrate`, description,
    openGraph: { title, description, type: "website", ...(image ? { images: [{ url: image, alt: title }] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image] } : {}) },
    robots: { index: data.visibility === "public", follow: data.visibility === "public" },
  };
}

export default async function CelebrationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCelebration(slug);
  if (!data) notFound();
  const photos = Array.isArray(data.photos) ? data.photos as string[] : [];
  return <CelebrationExperience
    title={String(data.title || "A special celebration")}
    recipient={String(data.recipient || "Someone special")}
    relationship={String((data.customization as Record<string, unknown> | null)?._relationship || "")}
    creatorName={String((data.customization as Record<string, unknown> | null)?._creatorName || "")}
    message={String(data.message || "")}
    occasion={String(data.occasion || "celebration")}
    templateId={String(data.template_id || "classic-story")}
    photos={photos}
    themeBg={String(data.theme_bg || "#fff0ed")}
    themeInk={String(data.theme_ink || "#49333b")}
    themeAccent={String(data.theme_accent || "#e87989")}
    customization={(data.customization && typeof data.customization === "object" ? data.customization : {}) as Record<string, { x: number; y: number; scale: number; rotate: number }>}
  />;
}
