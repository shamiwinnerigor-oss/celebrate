import { NextRequest, NextResponse } from "next/server";

const moodTags: Record<string, string> = {
  relaxing: "relaxing ambient",
  happy: "happy upbeat",
  romantic: "romantic",
  inspiring: "inspiring cinematic",
  christmas: "christmas winter",
  ambient: "ambient instrumental",
};

export async function GET(request: NextRequest) {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) return NextResponse.json({ error: "Music library is not configured yet." }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().slice(0, 80);
  const mood = searchParams.get("mood") || "relaxing";
  const tags = moodTags[mood] || moodTags.relaxing;
  const params = new URLSearchParams({
    client_id: clientId,
    format: "json",
    limit: "12",
    audioformat: "mp31",
    include: "musicinfo",
    fuzzytags: tags,
    order: "popularity_week",
  });
  if (query) params.set("namesearch", query);

  try {
    const response = await fetch(`https://api.jamendo.com/v3.0/tracks/?${params.toString()}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!response.ok) return NextResponse.json({ error: "The music provider could not be reached. Try again shortly." }, { status: 502 });
    const payload = await response.json();
    if (payload?.headers?.status !== "success") return NextResponse.json({ error: "The music provider returned an error." }, { status: 502 });

    const tracks = (payload.results || [])
      .filter((track: any) => typeof track.audio === "string" && track.audio.startsWith("https://") && typeof track.license_ccurl === "string")
      .map((track: any) => ({
        id: String(track.id),
        name: String(track.name || "Untitled track"),
        artist: String(track.artist_name || "Unknown artist"),
        albumImage: typeof track.album_image === "string" ? track.album_image : "",
        audio: track.audio,
        licenseUrl: track.license_ccurl,
        shareUrl: typeof track.shareurl === "string" ? track.shareurl : "",
        duration: Number(track.duration) || 0,
      }));
    return NextResponse.json({ tracks });
  } catch {
    return NextResponse.json({ error: "We couldn't load music right now. Please try again." }, { status: 500 });
  }
}
