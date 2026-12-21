import { NextRequest, NextResponse } from "next/server";

const moodSearch: Record<string, string> = {
  relaxing: "Rwandan relaxing music",
  happy: "Rwandan upbeat music",
  romantic: "Rwandan love songs",
  inspiring: "Rwandan inspirational music",
  christmas: "Rwandan Christmas songs",
  ambient: "Rwandan instrumental music",
};

export async function GET(request: NextRequest) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "YouTube music search is not configured yet. Add YOUTUBE_API_KEY in the deployment environment." }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().slice(0, 100);
  const mood = searchParams.get("mood") || "relaxing";
  const q = query || moodSearch[mood] || "Rwandan music";
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    q,
    maxResults: "10",
    regionCode: "RW",
    relevanceLanguage: "rw",
    videoEmbeddable: "true",
    safeSearch: "moderate",
    key: apiKey,
  });

  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    const payload = await response.json();
    if (!response.ok) {
      const reason = payload?.error?.errors?.[0]?.reason;
      const message = reason === "quotaExceeded"
        ? "YouTube search has reached its daily quota. Try again tomorrow."
        : "YouTube could not complete the search. Please try again shortly.";
      return NextResponse.json({ error: message }, { status: response.status === 403 ? 429 : 502 });
    }
    const tracks = (payload.items || []).filter((item: any) => item?.id?.videoId && item?.snippet).map((item: any) => ({
      id: String(item.id.videoId),
      provider: "youtube",
      videoId: String(item.id.videoId),
      name: String(item.snippet.title || "YouTube video"),
      artist: String(item.snippet.channelTitle || "YouTube creator"),
      albumImage: String(item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || ""),
      watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(item.id.videoId)}`,
      duration: 0,
    }));
    return NextResponse.json({ tracks });
  } catch {
    return NextResponse.json({ error: "We couldn't search YouTube right now. Please try again." }, { status: 500 });
  }
}
