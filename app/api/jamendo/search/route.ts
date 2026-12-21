import { NextRequest, NextResponse } from "next/server";

const moodTags: Record<string, string> = {
  relaxing: "relaxing",
  happy: "happy",
  romantic: "love",
  inspiring: "inspiring",
  christmas: "christmas",
  ambient: "ambient",
};

export async function GET(request: NextRequest) {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "Jamendo music search is not configured yet. Add JAMENDO_CLIENT_ID to the Celebrate deployment environment." },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().slice(0, 100);
  const mood = searchParams.get("mood") || "relaxing";
  const params = new URLSearchParams({
    client_id: clientId,
    format: "json",
    limit: "15",
    audioformat: "mp32",
    include: "musicinfo",
    order: "popularity_total",
  });
  if (query) params.set("search", query);
  else params.set("tags", moodTags[mood] || "relaxing");

  try {
    const response = await fetch(`https://api.jamendo.com/v3.0/tracks/?${params.toString()}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    const payload = await response.json();
    if (!response.ok || payload?.headers?.status !== "success") {
      return NextResponse.json({ error: "Jamendo could not complete the search. Please try again shortly." }, { status: 502 });
    }
    const tracks = (payload.results || [])
      .filter((item: any) => item?.id && item?.audio)
      .map((item: any) => ({
        id: String(item.id),
        provider: "jamendo",
        name: String(item.name || "Untitled track"),
        artist: String(item.artist_name || "Unknown artist"),
        albumImage: String(item.album_image || item.image || ""),
        audioUrl: String(item.audio),
        watchUrl: String(item.shareurl || `https://www.jamendo.com/track/${item.id}`),
        duration: Number(item.duration || 0),
      }));
    return NextResponse.json({ tracks });
  } catch {
    return NextResponse.json({ error: "We couldn't search Jamendo right now. Please try again." }, { status: 500 });
  }
}
