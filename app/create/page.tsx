"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import CelebrationExperience from "@/components/celebration-experience";
import { clearCreatorDraft, loadCreatorDraft, saveCreatorDraft } from "@/lib/guest-draft";
import { ArrowLeft, Download, ImagePlus, Sparkles, Link2, Trash2, Check } from "lucide-react";

type Photo = { url: string; file?: File; storedValue?: string };
type Theme = { name: string; bg: string; ink: string; accent: string };
type ElementTransform = { x: number; y: number; scale: number; rotate: number; color?: string; fontSize?: number; fontFamily?: string; opacity?: number; shadow?: boolean };
type MomentCustomization = { title: string; description: string; layout: "classic" | "polaroid" | "cinematic"; background: string; textColor: string };
type Decoration = { id: string; symbol: string; color: string; size: number; x: number; y: number; rotate: number; opacity: number; motion: "float" | "spin" | "pulse" | "none" };
type BackgroundCustomization = { mode: "solid" | "gradient" | "image"; color: string; from: string; to: string; angle: number; overlay: number; pattern: "none" | "dots" | "grid" | "glow" | "blobs" | "waves" | "rings" | "confetti" | "diagonal" | "arches"; imageUrl?: string };
type MusicProvider = "jamendo" | "youtube";
type MusicTrack = { id: string; provider: MusicProvider; videoId?: string; audioUrl?: string; name: string; artist: string; albumImage: string; watchUrl: string; duration: number };
type Customization = { [key: string]: ElementTransform | BackgroundCustomization | Decoration[] | Record<number, MomentCustomization> | Record<string, string> | MusicTrack | { id: string; name: string; artist: string; videoId: string; watchUrl: string } | string | number | null | undefined; _templateText?: Record<string, string>; _background?: BackgroundCustomization; _decorations?: Decoration[]; _relationship?: string; _creatorName?: string; _ambientEffect?: string; _effectIntensity?: number; _effectSpeed?: number };
const editableElements = [
  { id: "title", label: "Main title" }, { id: "recipient", label: "Recipient name" },
  { id: "emblem", label: "Decorative symbol" }, { id: "cover-photo-1", label: "Cover photo 1" },
  { id: "cover-photo-2", label: "Cover photo 2" },
  ...Array.from({ length: 12 }, (_, i) => ({ id: `gallery-${i + 1}`, label: `Gallery photo ${i + 1}` }))
];
const themes: Theme[] = [
  { name: "Blush", bg: "#fff0ed", ink: "#49333b", accent: "#e87989" },
  { name: "Lavender", bg: "#f0edff", ink: "#38334e", accent: "#8c79d6" },
  { name: "Golden", bg: "#fff5d9", ink: "#51432b", accent: "#c18c39" },
  { name: "Evergreen", bg: "#e8f4ec", ink: "#294538", accent: "#548b69" },
  { name: "Midnight", bg: "#292638", ink: "#fffaf5", accent: "#ff91a2" },
];
const occasionTemplates: Record<string, { id: string; name: string; detail: string; icon: string }[]> = {
  christmas: [
    { id: "christmas-tree-orbit", name: "Around the Christmas tree", detail: "Photos orbit a decorated tree as the story unfolds.", icon: "🎄" },
    { id: "christmas-snow-globe", name: "A snow globe of memories", detail: "A glowing winter world with floating photo memories.", icon: "❄️" },
    { id: "christmas-memory-lights", name: "A trail of Christmas lights", detail: "A long visual story with photos, notes and festive details.", icon: "✨" },
  ],
  birthday: [
    { id: "birthday-confetti", name: "The birthday spotlight", detail: "A bold opening, scattered photos and a surprise reveal.", icon: "🎂" },
    { id: "birthday-memory-trail", name: "A year in moments", detail: "An editorial journey through favourite memories.", icon: "🎈" },
    { id: "birthday-surprise", name: "Open your surprise", detail: "A playful experience with reveal buttons and photo moments.", icon: "🎁" },
  ],
  friendship: [
    { id: "friendship-scrapbook", name: "The story of us", detail: "A scattered photo story with personal notes and a reveal.", icon: "🫶" },
    { id: "friendship-photo-walk", name: "A walk down memory lane", detail: "A flowing journey through shared moments.", icon: "📸" },
  ],
  graduation: [
    { id: "graduation-chapters", name: "The next chapter", detail: "A milestone story from the memories to the big future.", icon: "🎓" },
    { id: "graduation-spotlight", name: "The graduate spotlight", detail: "A bold hero, photo gallery and an encouraging reveal.", icon: "✨" },
  ],
  "new-year": [
    { id: "newyear-midnight", name: "A midnight moment", detail: "A dramatic night-sky inspired story with a fresh-start reveal.", icon: "🎆" },
    { id: "newyear-yearbook", name: "The year in review", detail: "A visual recap of favourite moments and new hopes.", icon: "🥂" },
  ],
  anniversary: [
    { id: "anniversary-timeline", name: "The years between us", detail: "A cinematic anniversary experience built around dates, milestones and intimate memory chapters.", icon: "💫" },
    { id: "anniversary-gallery", name: "The keepsake edition", detail: "A magazine-inspired anniversary feature with a dramatic cover, oversized portraits and a closing letter.", icon: "♡" },
  ],
  "thank-you": [
    { id: "thanks-bloom", name: "A little gratitude garden", detail: "A gentle reveal experience with photos and thoughtful words.", icon: "🌷" },
    { id: "thanks-story", name: "The story behind my thanks", detail: "A visual story that celebrates what they did.", icon: "💌" },
  ],
  congratulations: [
    { id: "congrats-spotlight", name: "Your moment in the spotlight", detail: "A celebratory opening, photo moments and a surprise.", icon: "🏆" },
    { id: "congrats-journey", name: "Look how far you have come", detail: "A scrollable journey through achievements and memories.", icon: "🚀" },
  ],
  "just-because": [
    { id: "justbecause-moments", name: "A collection of moments", detail: "An unexpected little website made just because.", icon: "🌼" },
    { id: "justbecause-surprise", name: "A small surprise for you", detail: "A personal note, scattered photos and interactive reveal.", icon: "🎁" },
  ],
};
const giftTemplate = { id: "gift-explosion", name: "Open the gift", detail: "Tap a gift box, watch your photos burst out, then explore the full celebration website.", icon: "🎁" };
const blankTemplate = { id: "blank", name: "Start blank", detail: "Begin with a clean page and build your own design from scratch. No preset layout or decorations.", icon: "＋" };
const templateOptions = (occasion: string) => [blankTemplate, ...(occasionTemplates[occasion] || occasionTemplates["just-because"]), giftTemplate];
const messageIdeas: Record<string, string[]> = {
  birthday: ["Today deserves to be as wonderful as you are. Thank you for bringing so much joy into the lives around you.", "Here are a few moments that remind me how special you are. I hope this next chapter is your best one yet.", "More laughter, new adventures, big dreams and little moments worth remembering. Happy birthday!"],
  friendship: ["Some friendships make ordinary days unforgettable. Thank you for all the laughs, conversations and memories.", "No matter how busy life gets, these moments will always mean a lot to me. Here is to many more.", "You have been part of so many of my favourite memories. I am grateful for every one of them."],
  christmas: ["Wishing you a season filled with warmth, peaceful moments and the people who make life special.", "May these memories remind you that the best gifts are the moments we share.", "Sending you a little Christmas magic and lots of reasons to smile."],
  "new-year": ["A new chapter is here. May it bring fresh opportunities, brave ideas and beautiful memories.", "Before we look ahead, here are a few moments worth carrying with us.", "Here is to learning, growing and making the next year meaningful."],
  graduation: ["Every late night, lesson and small step brought you here. Be proud of this achievement.", "This is one chapter completed and a whole world of possibilities ahead. Keep going.", "Your hard work has brought you to this moment. I cannot wait to see what you do next."],
  anniversary: ["Every moment has added something meaningful to this story. Here is to all that we have shared and all that is still ahead.", "Some memories never lose their meaning. These are a few of my favourites.", "Today is a chance to celebrate the journey, the lessons and the moments that matter."],
  "thank-you": ["I wanted to take a moment to say that what you did truly mattered. Thank you for being there.", "A small collection of memories to remind you how much your kindness is appreciated.", "Words are not always enough, but I hope this little surprise shows how grateful I am."],
  congratulations: ["You worked for this moment, and you deserve to celebrate it. Congratulations!", "A big achievement deserves more than a quick message. Here are a few moments to celebrate you.", "Keep believing in what you can do. This is only the beginning."],
  "just-because": ["No special date is needed to remind someone that they matter. This little surprise is just for you.", "I saw these memories and wanted to make something that would bring them all together.", "A few photos, a few words and one simple reminder: you are appreciated."]
};

async function optimizePhoto(file: File): Promise<File> {
  // Keep animated images unchanged; canvas conversion would remove animation.
  if (file.type === "image/gif" || !file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDimension = 1800;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) { bitmap.close(); return file; }
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", 0.84));
    if (!blob || blob.size >= file.size) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "") || "celebration-photo";
    return new File([blob], `${baseName}.webp`, { type: "image/webp", lastModified: Date.now() });
  } catch {
    return file;
  }
}

export default function CreatePage() {
  const [title, setTitle] = useState("A little celebration for you");
  const [recipient, setRecipient] = useState("Someone special");
  const [relationship, setRelationship] = useState("");
  const [creatorName, setCreatorName] = useState("");
  const [message, setMessage] = useState("Some people make the world brighter just by being in it. Today is all about celebrating you and all the wonderful memories still to come.");
  const [occasion, setOccasion] = useState("birthday");
  const [visibility, setVisibility] = useState<"public" | "unlisted" | "private">("public");
  const [templateId, setTemplateId] = useState("blank");
  const [theme, setTheme] = useState(themes[0]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [customization, setCustomization] = useState<Customization>({});
  const [background, setBackground] = useState<BackgroundCustomization>({ mode: "gradient", color: "#fff0ed", from: "#fff0ed", to: "#f0edff", angle: 135, overlay: 12, pattern: "glow" });
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [backgroundInputKey, setBackgroundInputKey] = useState(0);
  const [decorations, setDecorations] = useState<Decoration[]>([]);
  const [ambientEffect, setAmbientEffect] = useState<"none" | "snow" | "butterflies" | "bubbles" | "fireflies" | "petals" | "confetti">("none");
  const [effectIntensity, setEffectIntensity] = useState(2);
  const [effectSpeed, setEffectSpeed] = useState(2);
  const [musicProvider, setMusicProvider] = useState<MusicProvider>("jamendo");
  const [musicQuery, setMusicQuery] = useState("");
  const [musicMood, setMusicMood] = useState("relaxing");
  const [musicResults, setMusicResults] = useState<MusicTrack[]>([]);
  const [musicTrack, setMusicTrack] = useState<MusicTrack | null>(null);
  const [musicLoading, setMusicLoading] = useState(false);
  const [musicError, setMusicError] = useState("");

  const [momentCustomizations, setMomentCustomizations] = useState<Record<number, MomentCustomization>>({});
  const [selectedMoment, setSelectedMoment] = useState(0);
  const [galleryLayout, setGalleryLayout] = useState<"editorial" | "masonry" | "polaroid" | "cinematic">("editorial");
  const [selectedDecoration, setSelectedDecoration] = useState(0);
  const decorationPresets = [{ symbol: "✦", label: "Sparkle", color: "#e6b84c" }, { symbol: "♡", label: "Heart", color: "#e87989" }, { symbol: "✿", label: "Flower", color: "#d58aa9" }, { symbol: "★", label: "Star", color: "#d5a23e" }, { symbol: "🦋", label: "Butterfly", color: "#8c79d6" }, { symbol: "🎈", label: "Balloon", color: "#e87989" }, { symbol: "☁", label: "Cloud", color: "#ffffff" }, { symbol: "❀", label: "Bloom", color: "#d58aa9" }, { symbol: "✧", label: "Twinkle", color: "#f0d58a" }, { symbol: "🎉", label: "Party", color: "#e87989" }];
  const activeDecoration = decorations[selectedDecoration];
  function addDecoration(preset: typeof decorationPresets[number]) {
    const next = [...decorations, { id: `dec-${Date.now()}-${decorations.length}`, symbol: preset.symbol, color: preset.color, size: 34, x: 15 + (decorations.length * 17) % 70, y: 12 + (decorations.length * 19) % 76, rotate: 0, opacity: 85, motion: "float" as const }];
    setDecorations(next); setSelectedDecoration(next.length - 1);
  }
  function updateDecoration<K extends keyof Decoration>(key: K, value: Decoration[K]) {
    setDecorations(current => current.map((item, index) => index === selectedDecoration ? { ...item, [key]: value } : item));
  }
  const [selectedElement, setSelectedElement] = useState("title");
  const selectedTransform = (customization[selectedElement] as ElementTransform | undefined) || { x: 0, y: 0, scale: 1, rotate: 0 };
  function updateTransform<K extends keyof ElementTransform>(key: K, value: ElementTransform[K]) {
    setCustomization(current => ({
      ...current,
      [selectedElement]: { ...((current[selectedElement] as ElementTransform | undefined) || { x: 0, y: 0, scale: 1, rotate: 0 }), [key]: value }
    }));
  }
  function updateTemplateText(key: string, value: string) { setCustomization(current => ({ ...current, _templateText: { ...((current._templateText as Record<string, string>) || {}), [key]: value } })); }
  function resetElement() {
    setCustomization(current => { const next = { ...current }; delete next[selectedElement]; return next; });
  }
  const [editId, setEditId] = useState<string | null>(null);
  const [editSlug, setEditSlug] = useState<string | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [draftStatus, setDraftStatus] = useState<"loading" | "saved" | "saving" | "">("loading");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [published, setPublished] = useState("");
  const [shareNotice, setShareNotice] = useState("");
  const preview = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const templates = templateOptions(occasion);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const params = new URLSearchParams(window.location.search);
      const requestedId = params.get("id");
      const requestedOccasion = params.get("occasion");
      const requestedTemplate = params.get("template");
      if (!requestedId) {
        try {
          const draft = await loadCreatorDraft<any>();
          if (!active) return;
          if (draft) {
            setTitle(draft.title ?? "A little celebration for you");
            setRecipient(draft.recipient ?? "Someone special");
            setRelationship(draft.relationship ?? "");
            setCreatorName(draft.creatorName ?? "");
            setMessage(draft.message ?? "");
            setOccasion(draft.occasion ?? requestedOccasion ?? "birthday");
            setVisibility(draft.visibility ?? "public");
            setTemplateId(draft.templateId ?? (requestedTemplate || "blank"));
            if (draft.theme) setTheme(draft.theme);
            if (draft.customization) setCustomization(draft.customization);
            if (draft.background) {
              const restoredBackgroundUrl = draft.backgroundFile ? URL.createObjectURL(draft.backgroundFile) : draft.background.imageUrl;
              setBackground({ ...draft.background, imageUrl: restoredBackgroundUrl });
            }
            setBackgroundFile(draft.backgroundFile ?? null);
            setPhotos((draft.photos ?? []).map((photo: any) => ({
              file: photo.file,
              storedValue: photo.storedValue,
              url: photo.file ? URL.createObjectURL(photo.file) : (photo.url || photo.storedValue || "")
            })).filter((photo: Photo) => photo.url));
            setDecorations(draft.decorations ?? []);
            setAmbientEffect(draft.ambientEffect ?? "none");
            setEffectIntensity(draft.effectIntensity ?? 2);
            setEffectSpeed(draft.effectSpeed ?? 2);
            setMusicTrack(draft.musicTrack ?? null);
            setMusicProvider(draft.musicProvider ?? "jamendo");
            setMomentCustomizations(draft.momentCustomizations ?? {});
            setGalleryLayout(draft.galleryLayout ?? "editorial");
            setNotice("Your draft has been restored. Continue where you left off.");
            setDraftStatus("saved");
          } else {
            if (requestedOccasion) setOccasion(requestedOccasion);
            if (requestedTemplate && templateOptions(requestedOccasion || "birthday").some(template => template.id === requestedTemplate)) setTemplateId(requestedTemplate);
            else setTemplateId("blank");
            setDraftStatus("");
          }
        } catch {
          setDraftStatus("");
        } finally {
          if (active) setDraftReady(true);
        }
        return;
      }
      setEditLoading(true);
      setEditId(requestedId);
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
          const next = window.location.pathname + window.location.search;
          window.location.href = `/sign-in?next=${encodeURIComponent(next)}`;
          return;
        }
        const { data: row, error } = await supabase.from("celebrations").select("*").eq("id", requestedId).eq("user_id", user.id).single();
        if (error) throw error;
        if (!active) return;
        setEditSlug(row.slug || null);
        setTitle(row.title || "");
        setRecipient(row.recipient || "");
        setMessage(row.message || "");
        setOccasion(row.occasion || "birthday");
        setVisibility(row.visibility || "public");
        setTemplateId(row.template_id || "blank");
        setTheme({ name: row.theme || "Custom", bg: row.theme_bg || themes[0].bg, ink: row.theme_ink || themes[0].ink, accent: row.theme_accent || themes[0].accent });
        const saved = (row.customization || {}) as Customization;
        setCustomization(saved);
        setRelationship(typeof saved._relationship === "string" ? saved._relationship : "");
        setCreatorName(typeof saved._creatorName === "string" ? saved._creatorName : "");
        setDecorations(Array.isArray(saved._decorations) ? saved._decorations as Decoration[] : []);
        setGalleryLayout((saved._galleryLayout as "editorial" | "masonry" | "polaroid" | "cinematic") || "editorial");
        setMomentCustomizations((saved._moments as Record<number, MomentCustomization>) || {});
        setAmbientEffect((saved._ambientEffect as any) || "none");
        setEffectIntensity(Number(saved._effectIntensity) || 2);
        setEffectSpeed(Number(saved._effectSpeed) || 2);
        const savedBackground = (saved._background as BackgroundCustomization) || { mode: "gradient", color: row.theme_bg || themes[0].bg, from: row.theme_bg || themes[0].bg, to: row.theme_bg || themes[0].bg, angle: 135, overlay: 12, pattern: "none" };
        const privateBgPath = typeof saved._privateBackgroundPath === "string" ? saved._privateBackgroundPath : null;
        if (privateBgPath) {
          const { data: signed } = await supabase.storage.from("private-celebration-photos").createSignedUrl(privateBgPath, 3600);
          if (active) setBackground({ ...savedBackground, imageUrl: signed?.signedUrl });
        } else setBackground(savedBackground);
        const storedPhotos = Array.isArray(row.photos) ? row.photos as string[] : [];
        const restored: Photo[] = await Promise.all(storedPhotos.map(async (value) => {
          if (value.startsWith("http")) return { url: value, storedValue: value };
          const { data: signed } = await supabase.storage.from("private-celebration-photos").createSignedUrl(value, 3600);
          return { url: signed?.signedUrl || "", storedValue: value };
        }));
        if (active) setPhotos(restored.filter(photo => photo.url));
        const savedMusic = saved._music as MusicTrack | null;
        if (savedMusic && typeof savedMusic === "object") {
          setMusicTrack(savedMusic);
          setMusicProvider(savedMusic.provider || "jamendo");
        } else setMusicTrack(null);
        setNotice("Your saved celebration is loaded. Make your changes, then save them.");
      } catch (error) {
        if (active) setNotice(error instanceof Error ? error.message : "We couldn't load this saved celebration.");
      } finally {
        if (active) setEditLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!draftReady || editId) return;
    setDraftStatus("saving");
    const timer = window.setTimeout(async () => {
      try {
        await saveCreatorDraft({
          title, recipient, relationship, creatorName, message, occasion, visibility,
          templateId, theme, customization,
          background: { ...background, imageUrl: backgroundFile ? undefined : background.imageUrl },
          backgroundFile,
          photos: photos.map(photo => ({ file: photo.file, storedValue: photo.storedValue, url: photo.file ? undefined : photo.url })),
          decorations, ambientEffect, effectIntensity, effectSpeed, musicTrack, musicProvider,
          momentCustomizations, galleryLayout
        });
        setDraftStatus("saved");
      } catch {
        setDraftStatus("");
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [draftReady, editId, title, recipient, relationship, creatorName, message, occasion, visibility, templateId, theme, customization, background, backgroundFile, photos, decorations, ambientEffect, effectIntensity, effectSpeed, musicTrack, musicProvider, momentCustomizations, galleryLayout]);

  function changeOccasion(value: string) {
    setOccasion(value);
    setTemplateId("blank");
    if (value === "christmas") setTheme(themes[3]);
  }

  async function addFiles(files: FileList | null) {
    if (!files) return;
    const remaining = 12 - photos.length;
    const selected = Array.from(files).filter(file => file.type.startsWith("image/")).slice(0, remaining);
    const added = await Promise.all(selected.map(async original => {
      const file = await optimizePhoto(original);
      return { file, url: URL.createObjectURL(file) };
    }));
    setPhotos(current => [...current, ...added].slice(0, 12));
  }
  function removePhoto(index: number) {
    setPhotos(current => {
      if (current[index].file) URL.revokeObjectURL(current[index].url);
      return current.filter((_, i) => i !== index);
    });
  }
  function movePhoto(index: number, direction: -1 | 1) {
    setPhotos(current => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function searchMusic() {
    setMusicLoading(true);
    setMusicError("");
    try {
      const params = new URLSearchParams({ mood: musicMood });
      if (musicQuery.trim()) params.set("q", musicQuery.trim());
      const response = await fetch(`/api/${musicProvider}/search?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Music search is unavailable right now.");
      setMusicResults(data.tracks || []);
      if (!(data.tracks || []).length) setMusicError("No tracks found. Try another mood or search term.");
    } catch (error) {
      setMusicError(error instanceof Error ? error.message : "We couldn't search the music library.");
    } finally {
      setMusicLoading(false);
    }
  }

  async function download() {
    if (!preview.current) return;
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const data = await toPng(preview.current, { pixelRatio: 1, cacheBust: true });
      const a = document.createElement("a");
      a.download = "celebrate-preview.png";
      a.href = data;
      a.click();
    } catch {
      setNotice("We couldn't download this preview. You can still share your celebration online.");
    } finally { setBusy(false); }
  }

  async function copyShareLink() {
    if (!published) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(published);
      } else {
        const field = document.createElement("textarea");
        field.value = published;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Copy was not available");
      }
      setShareNotice("Link copied. You can paste it into a message.");
    } catch {
      setShareNotice("Copy is unavailable here. Select the link above and copy it manually.");
    }
  }

  async function shareNative() {
    if (!published) return;
    if (!navigator.share) {
      setShareNotice("Your browser does not support the share menu. Use one of the sharing links below.");
      return;
    }
    try {
      await navigator.share({
        title,
        text: `${title} — a celebration made for ${recipient}.`,
        url: published,
      });
      setShareNotice("Share menu opened.");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setShareNotice("The share menu could not be opened. Try another sharing option.");
    }
  }

  async function publish() {
    setBusy(true); setNotice(""); setPublished("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set("resumeGuest", "1");
        window.location.href = `/sign-in?next=${encodeURIComponent(nextUrl.pathname + nextUrl.search)}`;
        return;
      }
      const id = editId || crypto.randomUUID();
      const isPrivate = visibility === "private";
      const photoBucket = isPrivate ? "private-celebration-photos" : "celebration-photos";
      const uploaded: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        if (p.file) {
          const ext = p.file.name.split(".").pop() || "jpg";
          const path = user.id + "/" + id + "/" + crypto.randomUUID() + "." + ext;
          const { error } = await supabase.storage.from(photoBucket).upload(path, p.file, { upsert: false, contentType: p.file.type });
          if (error) throw error;
          if (isPrivate) uploaded.push(path);
          else {
            const { data } = supabase.storage.from(photoBucket).getPublicUrl(path);
            uploaded.push(data.publicUrl);
          }
        } else if (p.storedValue) {
          uploaded.push(p.storedValue);
        }
      }
      let savedBackground = background;
      let privateBackgroundPath = typeof customization._privateBackgroundPath === "string" ? customization._privateBackgroundPath : null;
      if (backgroundFile) {
        const ext = backgroundFile.name.split(".").pop() || "jpg";
        const path = user.id + "/" + id + "/background-" + crypto.randomUUID() + "." + ext;
        const { error } = await supabase.storage.from(photoBucket).upload(path, backgroundFile, { upsert: false, contentType: backgroundFile.type });
        if (error) throw error;
        if (isPrivate) {
          privateBackgroundPath = path;
          savedBackground = { ...background, imageUrl: undefined };
        } else {
          privateBackgroundPath = null;
          const { data } = supabase.storage.from(photoBucket).getPublicUrl(path);
          savedBackground = { ...background, imageUrl: data.publicUrl };
        }
      }
      const savedCustomization: Customization = { ...customization, _background: savedBackground, _privateBackgroundPath: privateBackgroundPath, _decorations: decorations, _galleryLayout: galleryLayout, _moments: momentCustomizations, _ambientEffect: ambientEffect, _effectIntensity: effectIntensity, _effectSpeed: effectSpeed, _relationship: relationship.trim(), _creatorName: creatorName.trim(), _music: musicTrack ? { id: musicTrack.id, provider: musicTrack.provider, name: musicTrack.name, artist: musicTrack.artist, albumImage: musicTrack.albumImage, duration: musicTrack.duration, videoId: musicTrack.videoId, audioUrl: musicTrack.audioUrl, watchUrl: musicTrack.watchUrl } : null };
      const slug = editId ? undefined : `${title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 35) || "celebration"}-${id.slice(0, 6)}`;
      const values = {
        title, recipient, message, occasion, template_id: templateId,
        theme: theme.name, theme_bg: theme.bg, theme_ink: theme.ink, theme_accent: theme.accent,
        photos: uploaded, customization: savedCustomization, visibility,
        published: !isPrivate,
      };
      if (editId) {
        const { error } = await supabase.from("celebrations").update(values).eq("id", editId).eq("user_id", user.id);
        if (error) throw error;
        setNotice(isPrivate ? "Your changes have been saved privately." : "Your changes have been saved. Your existing celebration link is unchanged.");
        if (!isPrivate) setPublished(`${window.location.origin}/c/${editSlug || ""}`);
      } else {
        const { error } = await supabase.from("celebrations").insert({ id, user_id: user.id, slug, ...values });
        if (error) throw error;
        if (isPrivate) {
          setNotice("Saved privately to your account. It has no public share link.");
          return;
        }
        const url = `${window.location.origin}/c/${slug}`;
        setPublished(url); setNotice("Your celebration is ready to share!");
        await clearCreatorDraft();
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "We couldn't save your celebration. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="creator-page min-h-screen bg-[#f8f6f7] pb-16">
    <div className="border-b bg-white"><div className="container flex h-[66px] items-center justify-between">
      <Link href="/dashboard" className="flex items-center gap-2 text-sm font-bold text-[#777386]"><ArrowLeft size={16}/> Back to Celebrate</Link>
      <span className="text-sm font-black">{editId ? "Edit celebration" : "Create your celebration"}</span>
      {!editId && <span aria-live="polite" className="text-[11px] font-medium text-[#817c8b]">{draftStatus === "saving" ? "Saving draft…" : draftStatus === "saved" ? "Draft saved" : draftStatus === "loading" ? "Restoring draft…" : "Auto-save on"}</span>}
      <Link href="/dashboard" className="text-sm font-bold text-[#777386]">My celebrations</Link>
    </div></div>

    <div className="container grid gap-6 py-6 xl:grid-cols-[430px_minmax(0,1fr)]">
      <aside className="space-y-5">
        <div><p className="eyebrow">Make it yours</p><h1 className="mt-2 text-3xl font-black tracking-tight">{editId ? "Edit your moment." : "Create a moment."}</h1>
          <p className="mt-2 text-sm leading-6 text-[#817c8b]">Follow the steps below. Add your message and photos first, then choose a look. The preview on the right updates as you make changes. You can skip any optional step.</p></div>

        <div className="rounded-xl border border-[#e9e5e9] bg-white p-3 text-xs leading-5 text-[#817c8b]"><strong className="text-[#494252]">Quick guide:</strong> 1. Tell us who it is for. 2. Pick a design. 3. Add photos and your message. 4. Adjust the look if you want. 5. Press <strong className="text-[#494252]">Share celebration</strong> to get a link.</div>
        <nav aria-label="Creation steps" className="create-step-nav">
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#898493]">Your simple creation steps</p>
          <div className="grid grid-cols-4 gap-1.5">
            {[["01","Your story","section-story"],["02","Design","section-experience"],["03","Add photos","section-photos"],["04","Moments","section-moments"],["05","Photo layout","section-layout"],["06","Background","section-background"],["07","Effects","section-decorations"],["08","Music","section-music"],["09","Arrange","section-position"],["10","Share","section-publish"]].map(([number,label,target]) => <a key={target} href={`#${target}`} className="create-step-link"><span>{number}</span>{label}</a>)}
          </div>
        </nav>
<section id="section-story" className="soft-card space-y-4 p-5">
          <div><p className="eyebrow">01 · Start here</p><h2 className="font-extrabold">Your celebration story</h2><p className="mt-1 text-xs leading-5 text-[#898493]">Tell us who this is for and what you want the page to say.</p></div>
          <select value={occasion} onChange={e => changeOccasion(e.target.value)} className="w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-3 capitalize outline-none focus:border-[#ff7185]">
            {["birthday","friendship","christmas","new-year","graduation","anniversary","thank-you","congratulations","just-because"].map(x => <option key={x} value={x}>{x.replaceAll("-", " ")}</option>)}
          </select>
          <label className="block text-sm font-bold">Page title<input value={title} onChange={e => setTitle(e.target.value)} maxLength={70} className="mt-2 w-full rounded-xl border border-[#e9e5e9] px-3 py-3 font-normal outline-none focus:border-[#ff7185]"/></label>
          <label className="block text-sm font-bold">Recipient's name<input value={recipient} onChange={e => setRecipient(e.target.value)} maxLength={60} placeholder="e.g. Alex" className="mt-2 w-full rounded-xl border border-[#e9e5e9] px-3 py-3 font-normal outline-none focus:border-[#ff7185]"/></label>
          <label className="block text-sm font-bold">Who are they to you?<input value={relationship} onChange={e => setRelationship(e.target.value)} maxLength={60} placeholder="e.g. my best friend, sister, mentor" className="mt-2 w-full rounded-xl border border-[#e9e5e9] px-3 py-3 font-normal outline-none focus:border-[#ff7185]"/><span className="mt-1 block text-xs font-normal text-[#898493]">This appears as a personal touch on the celebration page.</span></label>
          <label className="block text-sm font-bold">Built for you by<input value={creatorName} onChange={e => setCreatorName(e.target.value)} maxLength={60} placeholder="Your name (optional)" className="mt-2 w-full rounded-xl border border-[#e9e5e9] px-3 py-3 font-normal outline-none focus:border-[#ff7185]"/><span className="mt-1 block text-xs font-normal text-[#898493]">Add your name so the recipient knows who made this.</span></label>
          <label className="block text-sm font-bold">Your message<textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} maxLength={1200} className="mt-2 w-full resize-y rounded-xl border border-[#e9e5e9] px-3 py-3 font-normal leading-6 outline-none focus:border-[#ff7185]"/></label>
          <div className="rounded-2xl bg-[#fff8f6] p-3">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-extrabold uppercase tracking-wide text-[#8c6570]">Need inspiration?</p><span className="text-[11px] text-[#9b8790]">{message.length}/1200</span></div>
            <p className="mt-1 text-xs text-[#887b83]">Choose an idea to add it to your message, then edit it in your own words.</p>
            <div className="mt-3 space-y-2">{(messageIdeas[occasion] || messageIdeas["just-because"]).map((idea, index) => <button key={index} type="button" onClick={() => setMessage(current => current.trim() ? current.trim() + "\n\n" + idea : idea)} className="w-full rounded-xl border border-[#f0e4e6] bg-white px-3 py-2 text-left text-xs leading-5 text-[#66545c] transition hover:border-[#e6a6b1]">+ {idea}</button>)}</div>
          </div>
        </section>

        <section id="section-experience" className="soft-card p-5">
          <div className="flex items-center justify-between"><div><p className="eyebrow">02 · Select a design</p><h2 className="font-extrabold">Choose your template</h2></div><span className="text-xs text-[#96909e]">{templates.length} designs</span></div>
          <p className="mt-1 text-xs leading-5 text-[#898493]">Every template is its own visual concept, with a distinct composition, atmosphere and way of presenting your memories. Choose the design you want—not a generic page format.</p>
          <div className="mt-4 space-y-2">
            {templates.map(t => <button key={t.id} type="button" onClick={() => setTemplateId(t.id)} className={`w-full rounded-2xl border p-3 text-left transition ${templateId === t.id ? "border-[#315d45] bg-[#f0f7f1] ring-1 ring-[#315d45]" : "border-[#eee9ed] bg-white hover:border-[#cfc5ce]"}`}>
              <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f5f2f4] text-lg">{t.icon}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2 text-sm font-extrabold">{t.name}{templateId === t.id && <Check size={16} className="shrink-0 text-[#315d45]"/>}</span><span className="mt-1 block text-xs leading-5 text-[#817c8b]">{t.detail}</span></span></div>
            </button>)}
          </div>
        </section>

        <section id="section-photos" className="soft-card p-5">
          <div className="flex items-center justify-between"><div><p className="eyebrow">03 · Add your memories</p><h2 className="font-extrabold">Your photographs</h2></div><span className="text-xs text-[#96909e]">{photos.length}/12</span></div>
          <p className="mt-1 text-xs leading-5 text-[#898493]">Add up to 12 photos, then use the arrows to decide their order. Your first photo leads the story.</p>
          <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={e => addFiles(e.target.files)}/>
          <button onClick={() => fileInput.current?.click()} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#d9d1dd] bg-[#fcfaff] p-5 text-sm font-bold text-[#7665bd]"><ImagePlus size={19}/> Upload photos</button>
          {photos.length > 0 && <div className="mt-4 grid grid-cols-4 gap-2">{photos.map((p, i) => <div key={p.url} className="group relative aspect-square overflow-hidden rounded-lg"><img src={p.url} alt="" className="h-full w-full object-cover"/><div className="absolute inset-x-1 bottom-1 flex justify-between gap-1"><button type="button" aria-label="Move photo earlier" disabled={i === 0} onClick={() => movePhoto(i, -1)} className="rounded-md bg-black/70 px-1.5 py-1 text-[10px] font-bold text-white disabled:opacity-30">←</button><span className="rounded-md bg-black/60 px-1.5 py-1 text-[10px] text-white">{i + 1}</span><button type="button" aria-label="Move photo later" disabled={i === photos.length - 1} onClick={() => movePhoto(i, 1)} className="rounded-md bg-black/70 px-1.5 py-1 text-[10px] font-bold text-white disabled:opacity-30">→</button></div><button aria-label="Remove photo" onClick={() => removePhoto(i)} className="absolute right-1 top-1 rounded-full bg-black/65 p-1 text-white"><Trash2 size={12}/></button></div>)}</div>}
        </section>

        <section id="section-moments" className="soft-card space-y-4 p-5">
          <div><p className="eyebrow">04 · Moment Studio</p><h2 className="font-extrabold">Customize every moment</h2><p className="mt-1 text-xs leading-5 text-[#898493]">Give each photo its own title, note, card style and colours. Changes apply only to the selected moment.</p></div>
          {photos.length === 0 ? <p className="rounded-xl bg-[#faf8fa] p-3 text-xs text-[#898493]">Upload photos first. Each photo becomes a moment you can customize here.</p> : <>
            <label className="block text-xs font-bold">Choose a moment
              <select value={Math.min(selectedMoment, photos.length - 1)} onChange={e => setSelectedMoment(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-3 font-normal">
                {photos.map((photo, index) => <option key={photo.url} value={index}>Moment {index + 1}</option>)}
              </select>
            </label>
            {(() => {
              const momentIndex = Math.min(selectedMoment, photos.length - 1);
              const current = momentCustomizations[momentIndex] || { title: "", description: "", layout: "classic" as const, background: "#fffaf7", textColor: "#49333b" };
              const updateMoment = (patch: Partial<MomentCustomization>) => setMomentCustomizations(items => ({ ...items, [momentIndex]: { ...(items[momentIndex] || current), ...patch } }));
              return <div className="space-y-3 rounded-xl border border-[#eee8ed] bg-[#fcfafb] p-3">
                <img src={photos[momentIndex]?.url} alt={`Selected moment ${momentIndex + 1}`} className="h-36 w-full rounded-lg object-cover"/>
                <label className="block text-xs font-bold">Moment title<input value={current.title} onChange={e => updateMoment({ title: e.target.value })} maxLength={80} placeholder={`A memory to keep · Moment ${momentIndex + 1}`} className="mt-2 w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-2.5 font-normal"/></label>
                <label className="block text-xs font-bold">Personal note<textarea value={current.description} onChange={e => updateMoment({ description: e.target.value })} rows={3} maxLength={240} placeholder="What makes this moment special?" className="mt-2 w-full resize-y rounded-xl border border-[#e9e5e9] bg-white px-3 py-2.5 font-normal leading-5"/></label>
                <div><p className="mb-2 text-xs font-bold">Photo presentation</p><div className="grid grid-cols-3 gap-2">
                  {([{id:"classic",label:"Classic"},{id:"polaroid",label:"Polaroid"},{id:"cinematic",label:"Cinematic"}] as const).map(option => <button key={option.id} type="button" onClick={() => updateMoment({ layout: option.id })} className={`rounded-lg border px-2 py-2 text-xs font-bold ${current.layout === option.id ? "border-[#315d45] bg-[#f0f7f1] text-[#315d45]" : "border-[#e9e5e9] bg-white"}`}>{option.label}</button>)}
                </div></div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-bold">Card background<input type="color" value={current.background} onChange={e => updateMoment({ background: e.target.value })} className="mt-2 h-9 w-full cursor-pointer rounded-lg border-0 bg-transparent"/></label>
                  <label className="text-xs font-bold">Text colour<input type="color" value={current.textColor} onChange={e => updateMoment({ textColor: e.target.value })} className="mt-2 h-9 w-full cursor-pointer rounded-lg border-0 bg-transparent"/></label>
                </div>
                <button type="button" onClick={() => setMomentCustomizations(items => { const next = { ...items }; delete next[momentIndex]; return next; })} className="w-full rounded-lg border border-[#e9e5e9] bg-white px-3 py-2 text-xs font-bold">Reset this moment</button>
              </div>;
            })()}
          </>}
        </section>

        <section id="section-layout" className="soft-card space-y-4 p-5">
          <div><p className="eyebrow">04 · Layout</p><h2 className="font-extrabold">Choose a photo layout</h2><p className="mt-1 text-xs leading-5 text-[#898493]">This controls how all your photos are arranged. Pick the style you like; you can still move individual items in the Arrange step.</p></div>
          <div className="grid grid-cols-2 gap-2">
            {([{id:"editorial",name:"Editorial scatter",detail:"Overlapping portfolio layout"},{id:"masonry",name:"Masonry flow",detail:"Uneven magazine columns"},{id:"polaroid",name:"Polaroid wall",detail:"Tilted printed snapshots"},{id:"cinematic",name:"Cinematic",detail:"Large alternating frames"}] as const).map(layout => <button key={layout.id} type="button" onClick={() => setGalleryLayout(layout.id)} className={`rounded-xl border p-3 text-left transition ${galleryLayout===layout.id?"border-[#315d45] bg-[#f0f7f1] ring-1 ring-[#315d45]":"border-[#e9e5e9] bg-white hover:border-[#d58aa9]"}`}><span className="block text-xs font-extrabold">{layout.name}</span><span className="mt-1 block text-[10px] leading-4 text-[#898493]">{layout.detail}</span></button>)}
          </div>
        </section>

        <section id="section-background" className="soft-card space-y-4 p-5">
          <div><p className="eyebrow">05 · Set the mood</p><h2 className="font-extrabold">Choose your background</h2><p className="mt-1 text-xs leading-5 text-[#898493]">Choose one colour, blend two colours, or upload a picture to use behind your celebration. You can also add a subtle pattern.</p></div>
          <div className="grid grid-cols-3 gap-2">
            {(["solid","gradient","image"] as const).map(mode => <button key={mode} type="button" onClick={() => setBackground(current => ({ ...current, mode }))} className={`rounded-xl border px-2 py-3 text-xs font-bold capitalize ${background.mode === mode ? "border-[#315d45] bg-[#f0f7f1] text-[#315d45]" : "border-[#e9e5e9] bg-white"}`}>{mode === "solid" ? "One colour" : mode === "gradient" ? "Gradient" : "Photo background"}</button>)}
          </div>
          {background.mode === "solid" && <label className="flex items-center justify-between text-sm font-bold">Background colour<input type="color" value={background.color} onChange={e => setBackground(v => ({ ...v, color: e.target.value }))} className="h-10 w-16 cursor-pointer rounded-lg border-0 bg-transparent"/></label>}
          {background.mode === "gradient" && <div className="space-y-3">
            <label className="flex items-center justify-between text-xs font-bold">First colour<input type="color" value={background.from} onChange={e => setBackground(v => ({ ...v, from: e.target.value }))} className="h-9 w-14"/></label>
            <label className="flex items-center justify-between text-xs font-bold">Second colour<input type="color" value={background.to} onChange={e => setBackground(v => ({ ...v, to: e.target.value }))} className="h-9 w-14"/></label>
            <label className="block text-xs font-bold">Gradient direction <span className="float-right">{background.angle}°</span><input type="range" min="0" max="360" value={background.angle} onChange={e => setBackground(v => ({ ...v, angle: Number(e.target.value) }))} className="mt-2 w-full accent-[#e87989]"/></label>
          </div>}
          {background.mode === "image" && <div className="space-y-2">
            <input key={backgroundInputKey} type="file" accept="image/*" onChange={e => { const file = e.target.files?.[0]; if (file) { const imageUrl = URL.createObjectURL(file); setBackgroundFile(file); setBackground(v => ({ ...v, imageUrl })); } }} className="block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#f5edf0] file:px-3 file:py-2 file:text-xs file:font-bold"/>
            <p className="text-[11px] leading-5 text-[#898493]">Upload a JPG, PNG or WebP image. It will be saved as part of your celebration when you share it.</p>
            {background.imageUrl && <div className="relative h-28 overflow-hidden rounded-xl"><img src={background.imageUrl} alt="Background preview" className="h-full w-full object-cover"/><button type="button" onClick={() => { setBackgroundFile(null); setBackground(v => ({ ...v, imageUrl: undefined })); setBackgroundInputKey(v => v + 1); }} className="absolute right-2 top-2 rounded-lg bg-black/70 px-2 py-1 text-xs font-bold text-white">Remove image</button></div>}
          </div>}
          {background.mode === "image" && <label className="block text-xs font-bold">Dark overlay <span className="float-right">{background.overlay}%</span><input type="range" min="0" max="80" value={background.overlay} onChange={e => setBackground(v => ({ ...v, overlay: Number(e.target.value) }))} className="mt-2 w-full accent-[#e87989]"/></label>}
          <div>
            <div className="mb-2 flex items-center justify-between"><p className="text-xs font-bold">Background shapes & patterns</p><span className="text-[10px] text-[#96909e]">Choose a style</span></div>
            <div className="grid grid-cols-3 gap-2">
              {([
                ["none","Clean"],["glow","Soft circles"],["blobs","Organic blobs"],["waves","Waves"],["rings","Orbit rings"],["confetti","Confetti"],["diagonal","Diagonal lines"],["arches","Arches"],["dots","Tiny dots"],["grid","Grid"]
              ] as const).map(([pattern,label]) => <button key={pattern} type="button" onClick={() => setBackground(v => ({ ...v, pattern }))} className={`overflow-hidden rounded-xl border text-left transition ${background.pattern === pattern ? "border-[#315d45] bg-[#f0f7f1] ring-1 ring-[#315d45]" : "border-[#e9e5e9] bg-white hover:border-[#cfc5ce]"}`}>
                <span className={`pattern-swatch pattern-swatch-${pattern}`} />
                <span className="block px-2 py-2 text-[10px] font-bold">{label}</span>
              </button>)}
            </div>
            <p className="mt-2 text-[11px] leading-5 text-[#898493]">These patterns sit behind the photos and text. You can combine them with any colour, gradient or uploaded background.</p>
          </div>
          <div className="h-12 rounded-xl border border-black/5" style={{ background: background.mode === "solid" ? background.color : background.mode === "gradient" ? `linear-gradient(${background.angle}deg, ${background.from}, ${background.to})` : background.imageUrl ? `linear-gradient(rgba(0,0,0,${background.overlay / 100}),rgba(0,0,0,${background.overlay / 100})),url(${background.imageUrl}) center/cover` : "#ddd" }}/>
          <button type="button" onClick={() => { setBackground({ mode: "gradient", color: "#fff0ed", from: "#fff0ed", to: "#f0edff", angle: 135, overlay: 12, pattern: "glow" }); setBackgroundFile(null); setBackgroundInputKey(v => v + 1); }} className="w-full rounded-xl border border-[#e9e5e9] px-3 py-2 text-xs font-bold">Reset background</button>
        </section>

        <section id="section-theme" className="soft-card p-5"><p className="eyebrow">05 · Colour palette</p><h2 className="font-extrabold">Choose a colour mood</h2><div className="mt-4 grid grid-cols-5 gap-2">{themes.map(t => <button key={t.name} onClick={() => setTheme(t)} title={t.name} className={`rounded-xl border-2 p-1 ${theme.name === t.name ? "border-[#ff7185]" : "border-transparent"}`}><span className="block h-9 rounded-lg" style={{ background: t.bg }}/><span className="mt-1 block text-[10px] font-bold">{t.name}</span></button>)}</div></section>

<section id="section-decorations" className="soft-card space-y-4 p-5">
  <div><p className="eyebrow">06 · Living atmosphere</p><h2 className="font-extrabold">Add moving effects</h2><p className="mt-1 text-xs leading-5 text-[#898493]">Choose what visitors will see moving across the page, such as snow, butterflies or confetti. These effects move as visitors scroll. This step is optional.</p></div>
  <div className="grid grid-cols-2 gap-2">
    {([["none","No effect","○"],["snow","Falling snow","❄️"],["butterflies","Flying butterflies","🦋"],["bubbles","Floating bubbles","◌"],["fireflies","Wandering fireflies","✦"],["petals","Falling petals","🌸"],["confetti","Celebration confetti","🎊"]] as const).map(([id,label,icon]) => <button key={id} type="button" onClick={() => setAmbientEffect(id)} className={ambientEffect===id?"flex items-center gap-2 rounded-xl border border-[#315d45] bg-[#f0f7f1] p-3 text-left ring-1 ring-[#315d45]":"flex items-center gap-2 rounded-xl border border-[#e9e5e9] bg-white p-3 text-left"}><span className="text-xl">{icon}</span><span className="text-xs font-bold">{label}</span></button>)}
  </div>
  {ambientEffect!=="none" && <div className="space-y-4 rounded-xl border bg-[#faf8fa] p-3">
    <label className="block text-xs font-bold">Effect amount · {["","Gentle","Balanced","Rich"][effectIntensity]}<input type="range" min="1" max="3" value={effectIntensity} onChange={e=>setEffectIntensity(Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/></label>
    <label className="block text-xs font-bold">Movement speed · {["","Slow","Natural","Playful"][effectSpeed]}<input type="range" min="1" max="3" value={effectSpeed} onChange={e=>setEffectSpeed(Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/></label>
    <p className="text-[11px] leading-5 text-[#898493]">Effects continue across the page as visitors scroll. Reduced-motion preferences are respected.</p>
  </div>}
</section>
<section id="section-music" className="soft-card space-y-4 p-5">
  <div><p className="eyebrow">07 · Soundtrack</p><h2 className="font-extrabold">Add background music</h2><p className="mt-1 text-xs leading-5 text-[#898493]">Choose a music library, search for a track and add it to your celebration. Playback is provided by the selected music service.</p></div>
  <div className="grid grid-cols-2 gap-2">
    <button type="button" onClick={() => { setMusicProvider("jamendo"); setMusicResults([]); setMusicError(""); setMusicTrack(null); }} className={`rounded-xl border px-3 py-2 text-sm font-bold ${musicProvider === "jamendo" ? "border-[#d58aa9] bg-[#fff0f4] text-[#9d5967]" : "border-[#e9e5e9] bg-white text-[#777386]"}`}>Jamendo · Source 1</button>
    <button type="button" onClick={() => { setMusicProvider("youtube"); setMusicResults([]); setMusicError(""); setMusicTrack(null); }} className={`rounded-xl border px-3 py-2 text-sm font-bold ${musicProvider === "youtube" ? "border-[#d58aa9] bg-[#fff0f4] text-[#9d5967]" : "border-[#e9e5e9] bg-white text-[#777386]"}`}>YouTube · Source 2</button>
  </div>
  <p className="text-[11px] text-[#898493]">{musicProvider === "jamendo" ? "Independent artists and tracks from Jamendo." : "Search YouTube videos that support embedding."}</p>
  <div className="grid grid-cols-2 gap-2">
    <label className="text-xs font-bold">Mood
      <select value={musicMood} onChange={e => setMusicMood(e.target.value)} className="mt-1 w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-2 font-normal">
        <option value="relaxing">Relaxing</option><option value="happy">Happy</option><option value="romantic">Romantic</option><option value="inspiring">Inspiring</option><option value="christmas">Christmas</option><option value="ambient">Ambient</option>
      </select>
    </label>
    <label className="text-xs font-bold">Search
      <input value={musicQuery} onChange={e => setMusicQuery(e.target.value)} placeholder="Song, artist or title" className="mt-1 w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-2 font-normal"/>
    </label>
  </div>
  <button type="button" onClick={searchMusic} disabled={musicLoading} className="btn-light w-full">{musicLoading ? "Searching music…" : `Search ${musicProvider === "jamendo" ? "Jamendo" : "YouTube"}`}</button>
  {musicError && <p className="text-xs text-[#a34b5c]">{musicError}</p>}
  {musicTrack && <div className="rounded-xl border border-[#cce8d5] bg-[#f0f8f2] p-3">
    <div className="flex items-start justify-between gap-2"><div><p className="text-xs font-bold text-[#286344]">Selected soundtrack · {musicTrack.provider === "jamendo" ? "Jamendo" : "YouTube"}</p><p className="mt-1 text-sm font-bold">{musicTrack.name}</p><p className="text-xs text-[#6d6575]">{musicTrack.artist}</p></div><button type="button" onClick={() => setMusicTrack(null)} className="text-xs font-bold text-[#8a5660]">Remove</button></div>
    {musicTrack.provider === "jamendo" && musicTrack.audioUrl ? <audio className="mt-3 w-full" controls preload="none" src={musicTrack.audioUrl}>Your browser does not support audio playback.</audio> : musicTrack.videoId ? <div className="mt-3 aspect-video overflow-hidden rounded-lg bg-black"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${musicTrack.videoId}`} title={`Play ${musicTrack.name}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div> : null}
    <a className="mt-2 inline-block text-[11px] underline text-[#527260]" href={musicTrack.watchUrl} target="_blank" rel="noreferrer">Open on {musicTrack.provider === "jamendo" ? "Jamendo" : "YouTube"}</a>
  </div>}
  {musicResults.length > 0 && <div className="max-h-72 space-y-2 overflow-y-auto">
    {musicResults.map(track => <div key={track.id} className="flex items-center gap-3 rounded-xl border border-[#eee9ed] bg-white p-2">
      {track.albumImage ? <img src={track.albumImage} alt="" className="h-11 w-11 rounded-lg object-cover"/> : <div className="h-11 w-11 rounded-lg bg-[#f3edf2]"/>}
      <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{track.name}</p><p className="truncate text-[11px] text-[#898493]">{track.artist}</p>{track.duration > 0 && <p className="text-[10px] text-[#898493]">{Math.floor(track.duration/60)}:{String(track.duration%60).padStart(2,"0")}</p>}</div>
      <button type="button" onClick={() => setMusicTrack(track)} className="rounded-lg bg-[#f8eef0] px-3 py-2 text-xs font-bold text-[#9d5967]">Choose</button>
    </div>)}
  </div>}
  <p className="text-[10px] leading-4 text-[#898493]">Tracks are played through the provider's supported player or stream. Availability and playback depend on provider permissions and regional restrictions.</p>
</section>
<section id="section-position" className="soft-card space-y-4 p-5">
          <div><p className="eyebrow">08 · Arrange</p><h2 className="font-extrabold">Move things around</h2>
            <p className="mt-1 text-xs leading-5 text-[#898493]">Optional: select a title, photo or symbol, then use the sliders to move it, make it bigger or smaller, or turn it. Watch the preview as you adjust. You can leave everything as it is.</p></div>
          <label className="block text-sm font-bold">What do you want to edit?
            <select value={selectedElement} onChange={e => setSelectedElement(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-3 font-normal">
              {editableElements.filter(item => !item.id.startsWith("gallery-") || Number(item.id.split("-")[1]) <= Math.max(photos.length, 1)).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <div className="space-y-4">
            <label className="block text-xs font-bold text-[#625b69]">Move left or right <span className="float-right tabular-nums">{selectedTransform.x}</span>
              <input type="range" min="-35" max="35" value={selectedTransform.x} onChange={e => updateTransform("x", Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/>
            </label>
            <label className="block text-xs font-bold text-[#625b69]">Move up or down <span className="float-right tabular-nums">{selectedTransform.y}</span>
              <input type="range" min="-35" max="35" value={selectedTransform.y} onChange={e => updateTransform("y", Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/>
            </label>
            <label className="block text-xs font-bold text-[#625b69]">Make smaller or bigger <span className="float-right tabular-nums">{selectedTransform.scale.toFixed(2)}×</span>
              <input type="range" min="0.5" max="1.8" step="0.05" value={selectedTransform.scale} onChange={e => updateTransform("scale", Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/>
            </label>
            <label className="block text-xs font-bold text-[#625b69]">Turn / rotate <span className="float-right tabular-nums">{selectedTransform.rotate}°</span>
              <input type="range" min="-30" max="30" value={selectedTransform.rotate} onChange={e => updateTransform("rotate", Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#eee8ed] bg-[#fcfafb] p-3">
            <label className="text-xs font-bold">Text colour<input type="color" value={selectedTransform.color || theme.ink} onChange={e => updateTransform("color", e.target.value)} className="mt-2 h-9 w-full cursor-pointer rounded-lg border-0 bg-transparent"/></label>
            <label className="text-xs font-bold">Font family<select value={selectedTransform.fontFamily || "inherit"} onChange={e => updateTransform("fontFamily", e.target.value)} className="mt-2 w-full rounded-lg border border-[#e9e5e9] bg-white px-2 py-2 font-normal"><option value="inherit">Template default</option><option value="Georgia, serif">Georgia</option><option value="Arial, sans-serif">Arial</option><option value="Verdana, sans-serif">Verdana</option><option value="Trebuchet MS, sans-serif">Trebuchet</option><option value="Courier New, monospace">Courier</option></select></label>
            <label className="col-span-2 block text-xs font-bold">Text size <span className="float-right">{selectedTransform.fontSize || 0}px · 0 = default</span><input type="range" min="0" max="96" step="1" value={selectedTransform.fontSize || 0} onChange={e => updateTransform("fontSize", Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/></label>
            <label className="col-span-2 block text-xs font-bold">Opacity <span className="float-right">{Math.round((selectedTransform.opacity ?? 100))}%</span><input type="range" min="10" max="100" value={selectedTransform.opacity ?? 100} onChange={e => updateTransform("opacity", Number(e.target.value))} className="mt-2 w-full accent-[#e87989]"/></label>
            <label className="col-span-2 flex items-center justify-between text-xs font-bold">Text shadow<input type="checkbox" checked={Boolean(selectedTransform.shadow)} onChange={e => updateTransform("shadow", e.target.checked)} className="h-4 w-4 accent-[#e87989]"/></label>
          </div>
          <p className="text-[11px] leading-5 text-[#898493]">Style controls apply to text and symbols. Position, scale, rotation and opacity also work on photos.</p>
          <button type="button" onClick={resetElement} className="w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-2 text-xs font-bold text-[#766b78]">Reset selected element</button>
        </section>

                <div id="section-publish" className="space-y-3 rounded-2xl border border-[#e8e2e9] bg-white p-4">
          <p className="eyebrow">09 · Ready to share?</p><h2 className="font-extrabold">Share your celebration</h2><p className="text-xs leading-5 text-[#898493]">{editId ? "Visibility stays the same while editing so existing photo privacy and your share link remain intact." : "Choose who can open your celebration. Private celebrations keep their photos in protected storage."}</p>
          <div className="space-y-2">
            <label htmlFor="celebration-visibility" className="block text-xs font-bold text-[#625b69]">Who can see this celebration?</label>
            <select id="celebration-visibility" value={visibility} disabled={!!editId} onChange={e => setVisibility(e.target.value as "public" | "unlisted" | "private")} className="w-full rounded-xl border border-[#e9e5e9] bg-white px-3 py-3 text-sm outline-none focus:border-[#ff7185]">
              <option value="public">Public · anyone can open it</option>
              <option value="unlisted">Unlisted · only people with the link</option>
              <option value="private">Private · only you can access it</option>
            </select>
            <p className="text-[11px] leading-5 text-[#898493]">{visibility === "public" ? "Your published page is accessible to anyone. A public discovery directory is not available yet." : visibility === "unlisted" ? "The page is accessible by its unique link, but Celebrate does not currently list it in a public directory." : "This saves the celebration to your account without publishing a public website or share link. Its photos are stored in a private bucket."}</p>
          </div>
          <button onClick={download} disabled={busy} className="btn-light w-full"><Download size={17}/> Download preview as PNG</button>
          <button onClick={publish} disabled={busy || editLoading} className="btn-primary w-full"><Sparkles size={17}/>{editLoading ? "Loading saved celebration…" : busy ? "Saving changes…" : editId ? "Save changes" : visibility === "private" ? "Save privately" : "Share celebration"}</button>
          {notice && <p className="rounded-xl bg-white p-3 text-sm leading-6 text-[#6d6575]">{notice}</p>}
          {published && <div className="space-y-3 rounded-xl border border-[#cce8d5] bg-[#effaf2] p-4 text-sm"><div><p className="font-bold text-[#286344]">Your celebration is ready!</p><p className="mt-1 text-xs leading-5 text-[#527260]">Your website has been published. Anyone with this link can open it.</p><a className="mt-2 block break-all underline" href={published} target="_blank" rel="noreferrer">{published}</a></div><div className="grid grid-cols-2 gap-2"><button type="button" onClick={copyShareLink} className="rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-[#286344] shadow-sm"><Link2 size={14} className="mr-1 inline"/> Copy link</button><a href={published} target="_blank" rel="noreferrer" className="rounded-xl bg-white px-3 py-2.5 text-center text-xs font-bold text-[#286344] shadow-sm">Open website ↗</a></div><button type="button" onClick={shareNative} className="w-full rounded-xl bg-[#286344] px-3 py-3 text-xs font-bold text-white">Share using your device</button><div className="grid grid-cols-2 gap-2"><a href={`https://wa.me/?text=${encodeURIComponent(title + " — " + published)}`} target="_blank" rel="noreferrer" className="rounded-lg border border-[#cce8d5] bg-white px-3 py-2 text-center text-xs font-bold text-[#286344]">WhatsApp</a><a href={`https://t.me/share/url?url=${encodeURIComponent(published)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noreferrer" className="rounded-lg border border-[#cce8d5] bg-white px-3 py-2 text-center text-xs font-bold text-[#286344]">Telegram</a><a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(published)}`} target="_blank" rel="noreferrer" className="rounded-lg border border-[#cce8d5] bg-white px-3 py-2 text-center text-xs font-bold text-[#286344]">Facebook</a><a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent("I made this celebration for you: " + published)}`} className="rounded-lg border border-[#cce8d5] bg-white px-3 py-2 text-center text-xs font-bold text-[#286344]">Email</a></div>{shareNotice && <p role="status" className="text-xs leading-5 text-[#527260]">{shareNotice}</p>}</div>}
        </div>
      </aside>

      <section className="min-w-0 xl:sticky xl:top-6 xl:self-start">
        <div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">Live preview</p><p className="mt-1 text-sm text-[#898493]">Scroll to explore. Select any text in the website preview and edit it directly in your chosen language.</p></div><span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#817c8b]">Website preview</span></div>
        <div className="rounded-[24px] border border-[#eae5eb] bg-[#eae7ed] p-2 sm:p-3">
          <div className="preview-browser-bar"><span></span><span></span><span></span><p>Live mini-website · scroll to explore</p></div>
          <div className="create-preview-window">
          <div ref={preview} className="mx-auto max-w-[900px] overflow-hidden rounded-[14px] shadow-soft">
            <CelebrationExperience title={title} recipient={recipient} message={message} occasion={occasion} templateId={templateId} photos={photos.length ? photos.map(p => p.url) : ["https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1200&q=85","https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1200&q=85","https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=85","https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85"]} themeBg={theme.bg} themeInk={theme.ink} themeAccent={theme.accent} editableText onTextChange={updateTemplateText} customization={{ ...customization, _background: background, _decorations: decorations, _galleryLayout: galleryLayout, _moments: momentCustomizations, _ambientEffect: ambientEffect, _effectIntensity: effectIntensity, _effectSpeed: effectSpeed, _relationship: relationship, _creatorName: creatorName, _music: musicTrack }}/>
          </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs leading-5 text-[#898493]"><Sparkles size={14}/> Your shared celebration is designed to work on phones, tablets and computers.</div>
      </section>
    </div>
  </main>;
}
