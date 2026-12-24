"use client";
import { Children, cloneElement, isValidElement, useEffect, useMemo, useRef, useState } from "react";

type Props = {
  title: string; recipient: string; message: string; occasion: string; relationship?: string; creatorName?: string;
  photos: string[]; templateId: string; themeBg?: string; themeInk?: string; themeAccent?: string;
  customization?: Record<string, any>;
  editableText?: boolean;
  onTextChange?: (key: string, value: string) => void;
};

const captions = ["The day we laughed", "One for the memory book", "A moment worth keeping", "The good old days", "Little things, big memories", "A story worth telling"];
const ornaments = ["✦", "❄", "✧", "❅", "✦", "❄", "✧", "❅"];
const burstOffsets = [[-280,-180],[210,-220],[-90,-270],[300,-40],[-320,35],[100,190],[-210,220],[270,180],[-30,280],[20,-130],[-170,-30],[170,20]];

function Tree() {
  return <div className="christmas-tree" aria-label="Decorated Christmas tree">
    <span className="tree-star">★</span><span className="tree-layer tree-layer-one" /><span className="tree-layer tree-layer-two" /><span className="tree-layer tree-layer-three" /><span className="tree-trunk" />
    <span className="tree-garland garland-one" /><span className="tree-garland garland-two" /><span className="tree-garland garland-three" />
    {["#f7d77b", "#d96b65", "#e9eee2", "#d7b5d9", "#f7d77b", "#d96b65"].map((c, i) => <i key={i} className={`tree-bauble bauble-${i + 1}`} style={{ background: c }} />)}
    <span className="tree-present present-one" /><span className="tree-present present-two" />
  </div>;
}

function BackgroundMusicPlayer({ music }: { music: { name?: string; artist?: string; provider?: "jamendo" | "youtube"; videoId?: string; audioUrl?: string; watchUrl?: string } }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setPlaying(false);
    setError("");
    setYoutubeOpen(false);
    if (music.provider === "jamendo" && music.audioUrl && audioRef.current) {
      const audio = audioRef.current;
      audio.pause();
      audio.currentTime = 0;
      // Attempt audible autoplay. Browsers may require the visitor to press Play first.
      void audio.play().then(() => {
        if (!cancelled) { setPlaying(true); setError(""); }
      }).catch(() => {
        if (!cancelled) { setPlaying(false); setError("Your browser blocked automatic music. Tap Play once to start the soundtrack."); }
      });
    } else if (music.provider === "youtube" && music.videoId) {
      // Ask the embedded player to start as soon as the shared page opens.
      setYoutubeOpen(true);
      setPlaying(true);
    }
    return () => {
      cancelled = true;
      if (audioRef.current) audioRef.current.pause();
    };
  }, [music.provider, music.audioUrl, music.videoId]);
  async function togglePlayback() {
    setError("");
    if (music.provider === "jamendo" && music.audioUrl && audioRef.current) {
      if (audioRef.current.paused) {
        try { await audioRef.current.play(); setPlaying(true); }
        catch { setPlaying(false); setError("Playback is still blocked. Check your browser's site sound settings and try again."); }
      } else { audioRef.current.pause(); setPlaying(false); }
      return;
    }
    if (music.provider === "youtube" && music.videoId) {
      setYoutubeOpen(value => !value);
      setPlaying(value => !value);
    }
  }
  return <div className="celebrate-background-audio" style={{ position: "fixed", right: 18, bottom: 18, zIndex: 1000, display: "flex", alignItems: "center", gap: 10, maxWidth: "min(360px, calc(100vw - 28px))", padding: "10px 14px", borderRadius: 999, background: "rgba(25, 31, 29, .94)", color: "#fff", boxShadow: "0 12px 36px rgba(0,0,0,.24)", backdropFilter: "blur(14px)" }}>
    {music.provider === "jamendo" && music.audioUrl && <audio ref={audioRef} src={music.audioUrl} preload="none" loop onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />}
    <span aria-hidden="true" style={{ color: "#d8c49b", fontSize: 18 }}>♫</span>
    <span style={{ minWidth: 0, flex: 1 }}><strong style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 12 }}>{music.name || "Celebration soundtrack"}</strong><small style={{ display: "block", opacity: .72, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 10 }}>{music.artist || (music.provider === "jamendo" ? "Jamendo" : "YouTube")}{playing ? " · Playing" : error ? " · Tap to start" : " · Starting soundtrack"}</small></span>
    <button type="button" onClick={togglePlayback} aria-label={playing ? "Pause background music" : "Play background music"} style={{ flexShrink: 0, border: "1px solid rgba(255,255,255,.3)", borderRadius: 999, padding: "8px 13px", color: "#fff", fontSize: 11, fontWeight: 700 }}>{playing ? "Pause" : "Play"}</button>
    {music.watchUrl && <a href={music.watchUrl} target="_blank" rel="noreferrer" style={{ color: "#e6d8b9", fontSize: 10, textDecoration: "underline" }}>Source</a>}
    {error && <span role="status" style={{ position: "absolute", right: 0, bottom: "calc(100% + 8px)", width: 250, padding: 8, borderRadius: 8, background: "#fff", color: "#7a3540", fontSize: 11 }}>{error}</span>}
    {music.provider === "youtube" && youtubeOpen && music.videoId && <div style={{ position: "fixed", right: 18, bottom: 76, width: "min(340px, calc(100vw - 36px))", aspectRatio: "16 / 9", overflow: "hidden", borderRadius: 12, background: "#000", boxShadow: "0 12px 36px rgba(0,0,0,.3)" }}><iframe title={music.name || "Celebration soundtrack"} src={"https://www.youtube-nocookie.com/embed/" + music.videoId + "?autoplay=1&controls=1&playsinline=1"} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{ width: "100%", height: "100%", border: 0 }} /></div>}
  </div>;
}

export default function CelebrationExperience({ title, recipient, message, occasion, relationship = "", creatorName = "", photos, templateId, themeBg = "#fff0ed", themeInk = "#49333b", themeAccent = "#e87989", customization = {}, editableText = false, onTextChange }: Props) {
  const elementStyle = (key: string): React.CSSProperties => {
    const item = customization[key];
    if (!item) return {};
    return {
      transform: `translate(${item.x || 0}%, ${item.y || 0}%) scale(${item.scale ?? 1}) rotate(${item.rotate || 0}deg)`,
      transformOrigin: "center",
      ...(item.color ? { color: item.color } : {}),
      ...(item.fontSize ? { fontSize: `${item.fontSize}px` } : {}),
      ...(item.fontFamily && item.fontFamily !== "inherit" ? { fontFamily: item.fontFamily } : {}),
      ...(item.opacity !== undefined ? { opacity: Math.max(0.1, Math.min(1, item.opacity / 100)) } : {}),
      ...(item.shadow ? { textShadow: "0 3px 14px rgba(0,0,0,.24)" } : {}),
    };
  };
  const background = customization._background || {};
  const decorations = Array.isArray(customization._decorations) ? customization._decorations : [];
  const ambientEffect = customization._ambientEffect || "none";
  const effectIntensity = Math.max(1, Math.min(3, Number(customization._effectIntensity) || 2));
  const effectSpeed = Math.max(1, Math.min(3, Number(customization._effectSpeed) || 2));
  const particleCount = ambientEffect === "snow" ? [0, 34, 58, 86][effectIntensity] : [0, 12, 20, 30][effectIntensity];
  const galleryLayout = customization._galleryLayout || "editorial";
  const moments = customization._moments && typeof customization._moments === "object" ? customization._moments : {};
  const templateText = customization._templateText && typeof customization._templateText === "object" ? customization._templateText as Record<string, string> : {};
  const makeEditableTextTree = (node: React.ReactNode, path = "gift"): React.ReactNode => {
    if (typeof node === "string" || typeof node === "number") {
      const key = `${templateId}:${path}`;
      const fallback = String(node);
      const value = typeof templateText[key] === "string" ? templateText[key] : fallback;
      return editableText
        ? <span key={key} className="template-editable-text" data-template-text-id={key} contentEditable suppressContentEditableWarning onBlur={event => onTextChange?.(key, event.currentTarget.textContent || "")}>{value}</span>
        : value;
    }
    if (!isValidElement(node)) return node;
    const props = node.props as { children?: React.ReactNode };
    const children = Children.map(props.children, (child, index) => makeEditableTextTree(child, `${path}.${index}`));
    return cloneElement(node as React.ReactElement<any>, { children });
  };
  const patternLayers = background.pattern === "dots"
    ? "radial-gradient(rgba(255,255,255,.24) 1.2px, transparent 1.4px)"
    : background.pattern === "grid"
      ? "linear-gradient(rgba(255,255,255,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.13) 1px, transparent 1px)"
      : background.pattern === "glow"
        ? "radial-gradient(ellipse at 18% 18%, rgba(255,255,255,.3), transparent 38%), radial-gradient(ellipse at 82% 76%, rgba(255,255,255,.2), transparent 40%)"
        : background.pattern === "blobs"
          ? "radial-gradient(ellipse 34% 24% at 12% 18%, rgba(255,255,255,.26) 0 45%, transparent 47%), radial-gradient(ellipse 28% 38% at 88% 32%, rgba(255,255,255,.2) 0 45%, transparent 47%), radial-gradient(ellipse 40% 25% at 48% 92%, rgba(255,255,255,.18) 0 45%, transparent 47%)"
          : background.pattern === "waves"
            ? "repeating-radial-gradient(ellipse at 50% 120%, transparent 0 22px, rgba(255,255,255,.2) 23px 25px, transparent 26px 42px)"
            : background.pattern === "rings"
              ? "repeating-radial-gradient(circle at 18% 22%, transparent 0 24px, rgba(255,255,255,.22) 25px 27px, transparent 28px 48px), repeating-radial-gradient(circle at 86% 78%, transparent 0 34px, rgba(255,255,255,.16) 35px 37px, transparent 38px 65px)"
              : background.pattern === "confetti"
                ? "radial-gradient(ellipse 3px 10px at 12% 18%, rgba(255,255,255,.3) 98%, transparent), radial-gradient(ellipse 3px 10px at 42% 68%, rgba(255,255,255,.25) 98%, transparent), radial-gradient(ellipse 3px 10px at 78% 24%, rgba(255,255,255,.28) 98%, transparent), radial-gradient(ellipse 3px 10px at 88% 82%, rgba(255,255,255,.22) 98%, transparent)"
                : background.pattern === "diagonal"
                  ? "repeating-linear-gradient(135deg, transparent 0 17px, rgba(255,255,255,.16) 18px 20px, transparent 21px 38px)"
                  : background.pattern === "arches"
                    ? "radial-gradient(ellipse 90% 65% at 50% 115%, transparent 58%, rgba(255,255,255,.2) 59% 60%, transparent 61% 68%, rgba(255,255,255,.16) 69% 70%, transparent 71%)"
                    : "";
  const customBackgroundImage = background.mode === "image" && background.imageUrl
    ? [`linear-gradient(rgba(0,0,0,${Math.max(0, Math.min(80, Number(background.overlay) || 0)) / 100}), rgba(0,0,0,${Math.max(0, Math.min(80, Number(background.overlay) || 0)) / 100}))`, patternLayers, `url("${background.imageUrl}")`].filter(Boolean).join(", ")
    : background.mode === "gradient"
      ? [`linear-gradient(${Number(background.angle) || 135}deg, ${background.from || themeBg}, ${background.to || themeAccent})`, patternLayers].filter(Boolean).join(", ")
      : patternLayers || "none";
  const customBackgroundStyle = {
    backgroundColor: background.mode === "solid" ? background.color || themeBg : themeBg,
    ...(customBackgroundImage !== "none" ? { backgroundImage: customBackgroundImage } : {}),
    backgroundSize: background.mode === "image" ? `cover, ${background.pattern === "dots" ? "20px 20px" : background.pattern === "grid" || background.pattern === "diagonal" ? "34px 34px" : "cover"}, cover` : background.pattern === "dots" ? "20px 20px" : background.pattern === "grid" ? "28px 28px, 28px 28px" : background.pattern === "diagonal" ? "38px 38px" : "cover",
    backgroundPosition: "center",
    backgroundAttachment: background.mode === "image" ? "fixed" : "scroll",
  } as React.CSSProperties;
  const hasCustomBackground = Boolean(background.mode);
  const experienceRoot = useRef<HTMLDivElement>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [capsuleOpen, setCapsuleOpen] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const safePhotos = photos.slice(0, 12);
  const isChristmas = occasion === "christmas" || templateId.startsWith("christmas-");
  const isOrbit = templateId === "christmas-tree-orbit";
  const isGlobe = templateId === "christmas-snow-globe";
  const isBirthday = occasion === "birthday";
  const isFriendship = occasion === "friendship";
  const isGraduation = occasion === "graduation";
  const isNewYear = occasion === "new-year";
  const isGiftExplosion = templateId === "gift-explosion";
  const music = customization?._music as { name?: string; artist?: string; provider?: "jamendo" | "youtube"; videoId?: string; audioUrl?: string; watchUrl?: string } | null | undefined;

  const label = occasion.replaceAll("-", " ");
  const activeImage = safePhotos.length ? safePhotos[activePhoto % safePhotos.length] : "";
  const orderedPhotos = useMemo(() => safePhotos.map((photo, i) => ({ photo, i })).sort((a, b) => ((a.i * 7) % 11) - ((b.i * 7) % 11)), [safePhotos]);
  useEffect(() => {
    const nodes = experienceRoot.current?.querySelectorAll<HTMLElement>(".celebrate-reveal") || [];
    if (!("IntersectionObserver" in window)) { nodes.forEach(n => n.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.1 });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [templateId, photos.length]);
  function goToMemories() { document.getElementById("celebrate-memories")?.scrollIntoView({ behavior: "smooth" }); }
  const coverKicker = isChristmas ? "A little Christmas magic" : isBirthday ? "Today is all about you" : isFriendship ? "A celebration of us" : isGraduation ? "A new chapter begins" : isNewYear ? "A fresh page, a bright beginning" : `A little ${label} magic`;
  const ending = isChristmas ? "May your days be merry & bright." : isBirthday ? "Here's to another beautiful trip around the sun." : isFriendship ? "Some people turn ordinary days into favourite memories." : isGraduation ? "This is not the end. It is your beginning." : isNewYear ? "May the next chapter surprise you beautifully." : "The best moments are the ones we share.";

  if (templateId !== "gift-explosion") {
    const photo = (index: number) => safePhotos[index % Math.max(1, safePhotos.length)];
    const image = (index: number, className = "") => photo(index)
      ? <img className={className} src={photo(index)} alt={moments[index]?.title || ("Celebration memory " + (index + 1))} style={customization["cover-photo-"+(index+1)] ? elementStyle("cover-photo-"+(index+1)) : elementStyle("gallery-"+(index+1))} loading="lazy" decoding="async" />
      : <div className={className + " template-empty-photo"}>{ornaments[index % ornaments.length]}</div>;
    const photoSet = safePhotos.map((src, i) => ({ src, i }));
    let design: React.ReactNode;
    switch (templateId) {
      case "birthday-confetti":
        design = <><header className="tpl-confetti-hero"><div className="tpl-confetti-rain">✦　✺　✧　✹　✦　✺</div><p>THE BIG DAY IS HERE</p><h1>{recipient}<br/><em>it's your day!</em></h1><div className="tpl-confetti-cake">🎂</div><strong>{title}</strong><button onClick={goToMemories}>LET'S CELEBRATE ↓</button></header><section className="tpl-confetti-wall"><h2>Reasons to celebrate</h2><div>{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title || captions[i%captions.length]}</figcaption></figure>)}</div></section><section className="tpl-confetti-note"><span>✦ A WISH FOR YOU ✦</span><p>{message}</p></section></>;
        break;
      case "birthday-memory-trail":
        design = <><header className="tpl-memory-hero"><small>A YEAR IN MOMENTS · {recipient.toUpperCase()}</small><h1>{title}</h1><p>One memory at a time. One beautiful story.</p><div className="tpl-memory-cover">{image(0)}</div></header><section className="tpl-memory-timeline"><h2>The memory trail</h2>{photoSet.map(({src,i})=><article key={src+i} className={i%2?"right":""}><b>MEMORY {String(i+1).padStart(2,"0")}</b>{image(i)}<div><h3>{moments[i]?.title || captions[i%captions.length]}</h3><p>{moments[i]?.description || "A little moment that deserves to stay."}</p></div></article>)}</section><section className="tpl-memory-end"><p>THE STORY CONTINUES</p><h2>{message}</h2></section></>;
        break;
      case "birthday-surprise":
        design = <><header className="tpl-reveal-hero"><span>PSST… THIS IS FOR YOU</span><h1>{title}</h1><p>{recipient}</p><button onClick={()=>setSurpriseOpen(v=>!v)}>{surpriseOpen?"CLOSE THE SURPRISE":"REVEAL YOUR SURPRISE ✦"}</button>{surpriseOpen&&<div className="tpl-reveal-message">{message}</div>}</header><section className="tpl-reveal-gallery"><div className="tpl-reveal-stamp">A FEW LITTLE TREASURES</div>{photoSet.map(({src,i})=><figure key={src+i} style={{transform:"rotate("+((i%2?1:-1)*(3+i%3))+"deg)"}}>{image(i)}<figcaption>{moments[i]?.title||captions[i%captions.length]}</figcaption></figure>)}</section><footer className="tpl-reveal-footer">SOMEONE THOUGHT OF YOU TODAY ♡</footer></>;
        break;
      case "justbecause-surprise":
        design = <><header className="tpl-justbecause-envelope"><span>AN UNEXPECTED LITTLE GIFT</span><h1>{title}</h1><p>For {recipient}, for absolutely no reason at all.</p><button className="tpl-justbecause-open" onClick={()=>setSurpriseOpen(v=>!v)} aria-expanded={surpriseOpen}>{surpriseOpen?"FOLD THE NOTE":"OPEN YOUR LITTLE NOTE"}</button><div className={"tpl-justbecause-letter "+(surpriseOpen?"is-open":"")}><span>HELLO, YOU.</span><p>{message}</p><b>Just because you matter.</b></div></header><section className="tpl-justbecause-reasons"><h2>Little things I wanted to keep</h2><div>{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||["A thought of you","A moment worth keeping","A little reason to smile"][i%3]}</figcaption></figure>)}</div></section><footer className="tpl-justbecause-ending">NO OCCASION. NO BIG REASON. JUST YOU. <span>✿</span></footer></>;
        break;
      case "friendship-scrapbook":
        design = <><header className="tpl-scrapbook-cover"><span>OUR LITTLE ARCHIVE</span><h1>{title}</h1><p>the story of {recipient} & me</p><div className="tpl-scrapbook-stack">{image(0)}<span>✿ GOOD TIMES ✿</span></div></header><section className="tpl-scrapbook-pages"><h2>Bits of us</h2><div>{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||["remember this?","we were laughing again","one for the books","same chaos, new day"][i%4]}</figcaption><i>✎</i></figure>)}</div></section><section className="tpl-scrapbook-letter"><span>DEAR {recipient.toUpperCase()},</span><p>{message}</p><b>— YOUR FRIEND</b></section></>;
        break;
      case "friendship-photo-walk":
        design = <><header className="tpl-photowalk-cover"><small>TAKE A WALK WITH ME</small><h1>{title}</h1><p>Through the places, faces and moments that became our story.</p><a href="#tpl-walk">START WALKING ↓</a></header><section id="tpl-walk" className="tpl-photo-walk">{photoSet.map(({src,i})=><article key={src+i} className={i%2?"walk-right":"walk-left"}>{image(i)}<div><small>STOP {String(i+1).padStart(2,"0")}</small><h2>{moments[i]?.title||captions[i%captions.length]}</h2><p>{moments[i]?.description||"I would take this walk a hundred times again."}</p></div></article>)}</section><footer className="tpl-walk-end">{message}</footer></>;
        break;
      case "christmas-tree-orbit":
        design = <><header className="tpl-orbit-cover"><span>✧ A CHRISTMAS WISH ✧</span><h1>{title}</h1><p>For {recipient}</p><Tree/><a href="#tpl-orbit">EXPLORE OUR ORBIT ↓</a></header><section id="tpl-orbit" className="tpl-orbit-gallery"><h2>Memories around our tree</h2><div>{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||"A little Christmas magic"}</figcaption></figure>)}</div></section><section className="tpl-orbit-note"><p>{message}</p><span>✦ MERRY & BRIGHT ✦</span></section></>;
        break;
      case "christmas-snow-globe":
        design = <><header className="tpl-globe-cover"><small>SHAKE UP A LITTLE MAGIC</small><h1>{title}</h1><div className="tpl-globe"><div className="tpl-globe-snow">❄　✧　❅　✦　❄</div>{image(0)}<span>{recipient}</span></div><p>Our little world, preserved in a snow globe.</p></header><section className="tpl-globe-memories"><h2>Inside this winter world</h2><div>{photoSet.slice(1).map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||captions[i%captions.length]}</figcaption></figure>)}</div></section><footer className="tpl-globe-footer">{message}</footer></>;
        break;
      case "christmas-memory-lights":
        design = <><header className="tpl-lights-cover"><div className="tpl-light-string">●　✧　●　✧　●　✧　●　✧　●</div><small>A SEASON OF LITTLE LIGHTS</small><h1>{title}</h1><p>For {recipient}</p></header><section className="tpl-lights-story"><p>{message}</p><div>{photoSet.map(({src,i})=><figure key={src+i}><span className="tpl-bulb">✦</span>{image(i)}<figcaption>{moments[i]?.title||"A light worth remembering"}</figcaption></figure>)}</div></section><footer className="tpl-lights-footer">MAY YOUR DAYS GLOW WARM AND BRIGHT</footer></>;
        break;
      case "graduation-chapters":
        design = <><header className="tpl-grad-chapters"><small>CLASS OF THE MOMENT · {recipient.toUpperCase()}</small><h1>{title}</h1><div className="tpl-grad-seal">✦<b>THE NEXT<br/>CHAPTER</b></div><p>Every ending is a beginning in disguise.</p></header><section className="tpl-grad-book"><h2>Chapters that brought you here</h2>{photoSet.map(({src,i})=><article key={src+i}><b>0{i+1}</b>{image(i)}<div><small>CHAPTER {i+1}</small><h3>{moments[i]?.title||["The beginning","The hard work","The breakthrough","The celebration"][i%4]}</h3><p>{moments[i]?.description||"A milestone on the way to something remarkable."}</p></div></article>)}</section><footer className="tpl-grad-end"><span>THE FUTURE IS YOURS</span><p>{message}</p></footer></>;
        break;
      case "graduation-spotlight":
        design = <><header className="tpl-spotlight-cover"><div className="tpl-spotlight-rays">✦　✧　✦　✧　✦</div><small>TONIGHT, WE CELEBRATE</small><h1>{recipient}</h1><div className="tpl-spotlight-photo">{image(0)}</div><h2>{title}</h2><span>THIS MOMENT IS YOURS</span></header><section className="tpl-spotlight-gallery"><h2>The work. The growth. The memories.</h2><div>{photoSet.slice(1).map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||captions[i%captions.length]}</figcaption></figure>)}</div></section><section className="tpl-spotlight-message">{message}</section></>;
        break;
      case "congrats-spotlight":
        design = <><header className="tpl-congrats-podium"><div className="tpl-congrats-medal">★<span>WELL<br/>EARNED</span></div><small>THE MOMENT YOU WORKED FOR</small><h1>{recipient}</h1><h2>{title}</h2><div className="tpl-congrats-feature">{image(0)}</div><p>Every effort brought you to this moment. Take it in.</p></header><section className="tpl-congrats-gallery"><h2>Proof of your progress</h2><div>{photoSet.slice(1).map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||"A milestone worth celebrating"}</figcaption></figure>)}</div></section><footer className="tpl-congrats-note"><span>THE NEXT LEVEL STARTS HERE</span><p>{message}</p><b>CONGRATULATIONS, {recipient.toUpperCase()}.</b></footer></>;
        break;
      case "newyear-midnight":
        design = <><header className="tpl-midnight-cover"><div className="tpl-midnight-stars">✦　·　✧　·　✦　·　✧</div><small>ONE MORE MOMENT BEFORE MIDNIGHT</small><div className="tpl-midnight-clock">12<span>:</span>00</div><h1>{title}</h1><p>Here's to you, {recipient}.</p><a href="#tpl-midnight">STEP INTO THE NEW YEAR ↓</a></header><section id="tpl-midnight" className="tpl-midnight-recap"><h2>The moments we carry forward</h2><div>{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||captions[i%captions.length]}</figcaption></figure>)}</div></section><footer className="tpl-midnight-wish"><span>3 · 2 · 1 · A NEW CHAPTER</span><p>{message}</p></footer></>;
        break;
      case "newyear-yearbook":
        design = <><header className="tpl-yearbook-cover"><small>THE YEARBOOK · A SPECIAL EDITION</small><h1>{title}</h1><p>Featuring {recipient}</p><div className="tpl-yearbook-feature">{image(0)}<b>THE YEAR WE'LL REMEMBER</b></div></header><section className="tpl-yearbook-grid"><h2>Highlights & happenings</h2><div>{photoSet.map(({src,i})=><article key={src+i}>{image(i)}<b>{String(i+1).padStart(2,"0")}</b><h3>{moments[i]?.title||captions[i%captions.length]}</h3><p>{moments[i]?.description||"A favourite from the collection."}</p></article>)}</div></section><footer className="tpl-yearbook-note">{message}</footer></>;
        break;
      case "anniversary-timeline":
        design = <><header className="tpl-anniversary-cover"><small>OUR STORY, STILL UNFOLDING</small><h1>{title}</h1><div className="tpl-anniversary-ring">∞</div><p>A collection made for {recipient}</p></header><section className="tpl-anniversary-line"><h2>Every moment brought us here</h2>{photoSet.map(({src,i})=><article key={src+i}><span>{String(i+1).padStart(2,"0")}</span>{image(i)}<div><h3>{moments[i]?.title||captions[i%captions.length]}</h3><p>{moments[i]?.description||"Another page in our favourite story."}</p></div></article>)}</section><footer className="tpl-anniversary-note"><p>{message}</p><b>AND THE STORY GOES ON…</b></footer></>;
        break;
      case "anniversary-gallery":
        design = <><header className="tpl-anniversary-editorial"><div><small>A STUDY IN US</small><h1>{title}</h1><p>For {recipient}</p></div>{image(0)}</header><section className="tpl-anniversary-mosaic"><h2>Collected moments</h2><div>{photoSet.slice(1).map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||captions[i%captions.length]}</figcaption></figure>)}</div></section><section className="tpl-anniversary-quote"><span>“</span><p>{message}</p></section></>;
        break;
      case "thanks-bloom":
        design = <><header className="tpl-bloom-cover"><div className="tpl-bloom-flower">✿<span>❀</span>✿</div><small>A GARDEN OF GRATITUDE</small><h1>{title}</h1><p>For {recipient}</p></header><section className="tpl-bloom-garden"><p>{message}</p><div>{photoSet.map(({src,i})=><figure key={src+i} className={"bloom-petal bloom-petal-"+(i%5)}>{image(i)}<figcaption>{moments[i]?.title||"Thank you for this moment"}</figcaption></figure>)}</div></section><footer className="tpl-bloom-end">WITH GRATITUDE, ALWAYS <span>✿</span></footer></>;
        break;
      case "thanks-story":
        design = <><header className="tpl-thanks-letter"><span>AN OPEN LETTER</span><h1>{title}</h1><p>To {recipient},</p><div className="tpl-letter-paper">{message}<b>With sincere thanks,</b></div></header><section className="tpl-thanks-proof"><h2>Moments that say it all</h2><div>{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||"A reason to say thank you"}</figcaption></figure>)}</div></section></>;
        break;
      case "congrats-journey":
        design = <><header className="tpl-journey-cover"><small>LOOK HOW FAR YOU'VE COME</small><h1>{title}</h1><div className="tpl-journey-path">START <span>↗</span> GROW <span>↗</span> ACHIEVE</div><p>Celebrating {recipient}</p></header><section className="tpl-journey-steps">{photoSet.map(({src,i})=><article key={src+i}><div className="tpl-journey-marker">{i+1}</div>{image(i)}<div><small>MILESTONE {String(i+1).padStart(2,"0")}</small><h2>{moments[i]?.title||captions[i%captions.length]}</h2><p>{moments[i]?.description||"Progress made one step at a time."}</p></div></article>)}</section><footer className="tpl-journey-finish"><span>THIS IS JUST THE BEGINNING</span><p>{message}</p></footer></>;
        break;
      case "justbecause-moments":
        design = <><header className="tpl-moments-cover"><span>NO OCCASION NEEDED</span><h1>{title}</h1><p>Just a little something for {recipient}.</p><div className="tpl-moments-hero">{image(0)}</div></header><section className="tpl-moments-board"><h2>Little things worth keeping</h2><div>{photoSet.slice(1).map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||["a random Tuesday","that laugh","the little details","just because"][i%4]}</figcaption></figure>)}</div></section><section className="tpl-moments-note"><p>{message}</p><span>THOUGHT OF YOU ♡</span></section></>;
        break;
      case "blank":
        design = <><header className="tpl-blank-cover"><p>MADE WITH CARE</p><h1>{title}</h1><span>For {recipient}</span></header><section className="tpl-blank-message"><p>{message}</p></section>{photoSet.length > 0 && <section className="tpl-blank-gallery">{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}{moments[i]?.title && <figcaption>{moments[i].title}</figcaption>}</figure>)}</section>}</>;
        break;
      default:
        design = <><header className="tpl-generic-cover"><small>{label.toUpperCase()}</small><h1>{title}</h1><p>Made especially for {recipient}</p>{image(0)}</header><section className="tpl-generic-gallery">{photoSet.map(({src,i})=><figure key={src+i}>{image(i)}<figcaption>{moments[i]?.title||captions[i%captions.length]}</figcaption></figure>)}</section><section className="tpl-generic-note">{message}</section></>;
    }
    let titleCustomizationApplied = false;
    let emblemCustomizationApplied = false;
    const applyTemplateCustomization = (node: React.ReactNode, path = "root"): React.ReactNode => {
      if (typeof node === "string" || typeof node === "number") {
        const key = `${templateId}:${path}`;
        const fallback = String(node);
        const value = typeof templateText[key] === "string" ? templateText[key] : fallback;
        return editableText
          ? <span key={key} className="template-editable-text" data-template-text-id={key} contentEditable suppressContentEditableWarning onBlur={event => onTextChange?.(key, event.currentTarget.textContent || "")}>{value}</span>
          : value;
      }
      if (!isValidElement(node)) return node;
      const element = node as React.ReactElement<any>;
      const props = element.props as { children?: React.ReactNode; style?: React.CSSProperties; className?: string };
      const childText = Children.toArray(props.children).filter((child): child is string => typeof child === "string").join(" ");
      let nextStyle: React.CSSProperties = { ...(props.style || {}) };
      if (element.type === "h1" && !titleCustomizationApplied) {
        nextStyle = { ...nextStyle, ...elementStyle("title") };
        titleCustomizationApplied = true;
      }
      if (recipient && childText.includes(recipient.trim())) nextStyle = { ...nextStyle, ...elementStyle("recipient") };
      if (!emblemCustomizationApplied && typeof props.className === "string" && /cake|seal|rays|medal|flower|ring|stars|light-string|scrapbook-stack|journey-path/.test(props.className)) {
        nextStyle = { ...nextStyle, ...elementStyle("emblem") };
        emblemCustomizationApplied = true;
      }
      const templateClass = typeof props.className === "string" ? props.className : "";
      if (typeof element.type === "string" && /^(header|section|footer)$/.test(element.type) && templateClass.includes("tpl-")) {
        nextStyle = { ...nextStyle, backgroundColor: "color-mix(in srgb, var(--celebrate-bg) 18%, transparent)" };
      }
      let momentDescription = "";
      if (element.type === "figure") {
        if (galleryLayout === "polaroid") nextStyle = { ...nextStyle, padding: "12px 12px 28px", borderRadius: "4px", background: "#fffdf8", boxShadow: "0 14px 34px rgba(35,25,30,.18)" };
        else if (galleryLayout === "cinematic") nextStyle = { ...nextStyle, padding: "0 0 12px", borderRadius: "14px", overflow: "hidden", boxShadow: "0 18px 40px rgba(35,25,30,.2)" };
        else if (galleryLayout === "masonry") nextStyle = { ...nextStyle, breakInside: "avoid", alignSelf: "start" };
        const imageNode = Children.toArray(props.children).find(child => isValidElement(child) && child.type === "img") as React.ReactElement<{src?:string}> | undefined;
        const momentIndex = imageNode?.props.src ? safePhotos.indexOf(imageNode.props.src) : -1;
        const moment = momentIndex >= 0 ? moments[momentIndex] : undefined;
        if (moment) {
          nextStyle = { ...nextStyle, backgroundColor: moment.background || undefined, color: moment.textColor || undefined };
          momentDescription = typeof moment.description === "string" ? moment.description.trim() : "";
          if (moment.layout === "polaroid") nextStyle = { ...nextStyle, padding: "12px 12px 28px", borderRadius: "4px", boxShadow: "0 14px 34px rgba(35,25,30,.18)" };
          if (moment.layout === "cinematic") nextStyle = { ...nextStyle, padding: "0 0 12px", borderRadius: "14px", overflow: "hidden", boxShadow: "0 18px 40px rgba(35,25,30,.2)" };
        }
      }
      const mappedChildren = Children.map(props.children, (child, index) => applyTemplateCustomization(child, `${path}.${index}`));
      const nextChildren = momentDescription
        ? [...(mappedChildren ? Children.toArray(mappedChildren) : []), <small key="moment-note" className="template-moment-description">{momentDescription}</small>]
        : mappedChildren;
      return typeof element.type === "string"
        ? cloneElement(element, { style: nextStyle, children: nextChildren })
        : cloneElement(element, { children: nextChildren });
    };
    const customizedDesign = Children.map(design, (child, index) => applyTemplateCustomization(child, `design.${index}`));
    const independentDecorations = decorations.map((item: any) => <span key={item.id} className={"celebrate-decoration decoration-"+(item.motion||"none")} style={{left:item.x+"%",top:item.y+"%",color:item.color,fontSize:item.size+"px",opacity:(Number(item.opacity)||85)/100,transform:"translate(-50%,-50%) rotate("+(Number(item.rotate)||0)+"deg)"}}>{item.symbol}</span>);
    const independentParticles = ambientEffect !== "none" ? Array.from({length:particleCount},(_,i)=><i key={i} style={{left:((i*47.73+11)%100)+"%",top:((i*31.17+7)%100)+"%",animationDelay:(-((i*1.73)%17))+"s",animationDuration:((ambientEffect==="snow"?[18,13,9][effectSpeed-1]:[24,16,10][effectSpeed-1])+(i%7)*.7)+"s"}}>{ambientEffect==="snow"?"❄":ambientEffect==="butterflies"?"🦋":ambientEffect==="petals"?(i%2===0?"✿":"❀"):""}</i>) : null;
    return <div ref={experienceRoot} className={"celebration-experience template-" + templateId + " template-independent gallery-layout-"+galleryLayout} style={{"--celebrate-bg":background.mode === "solid" ? (background.color || themeBg) : background.mode === "gradient" ? (background.from || themeBg) : themeBg,"--celebrate-ink":themeInk,"--celebrate-accent":themeAccent,...customBackgroundStyle,backgroundColor:background.mode==="solid"?(background.color||themeBg):themeBg,color:themeInk,position:"relative"} as React.CSSProperties}>
      {decorations.length>0&&<div className="celebrate-decorations" aria-hidden="true">{independentDecorations}</div>}
      {ambientEffect!=="none"&&<div className={"ambient-effect ambient-"+ambientEffect+" intensity-"+effectIntensity+" speed-"+effectSpeed} aria-hidden="true">{independentParticles}</div>}
      {music && <BackgroundMusicPlayer music={music} />}
      {design}
      {makeEditableTextTree(<footer className="tpl-independent-footer"><span>✦　♡　✦</span><p>{ending}</p><small>{creatorName ? "MADE FOR YOU BY "+creatorName.toUpperCase()+" · " : ""}MADE WITH CELEBRATE</small></footer>, "independent-footer")}
      <a className="make-yours-floating" href={`/create?occasion=${encodeURIComponent(occasion)}&template=${encodeURIComponent(templateId)}`} aria-label="Make your own celebration">Make yours <span aria-hidden="true">↗</span></a>
    </div>;
  }
  const giftExperience = <div ref={experienceRoot} className={`celebration-experience ${isChristmas ? "christmas-experience" : ""} ${hasCustomBackground ? "has-custom-background" : ""} occasion-${occasion} template-${templateId}`} style={{ "--celebrate-bg": background.mode === "solid" ? (background.color || themeBg) : background.mode === "gradient" ? (background.from || themeBg) : themeBg, "--celebrate-ink": themeInk, "--celebrate-accent": themeAccent, ...customBackgroundStyle } as React.CSSProperties}>
    <div className="celebrate-decorations" aria-hidden="true">{decorations.map((item: any) => <span key={item.id} className={"celebrate-decoration decoration-"+(item.motion||"none")} style={{left:item.x+"%",top:item.y+"%",color:item.color,fontSize:item.size+"px",opacity:(Number(item.opacity)||85)/100,transform:"translate(-50%,-50%) rotate("+(Number(item.rotate)||0)+"deg)"}}>{item.symbol}</span>)}</div>
    {ambientEffect!=="none" && <div className={"ambient-effect ambient-"+ambientEffect+" intensity-"+effectIntensity+" speed-"+effectSpeed} aria-hidden="true">{Array.from({length:particleCount},(_,i)=><i key={i} style={{left:((i*47.73+11)%100)+"%",top:((i*31.17+7)%100)+"%",animationDelay:(-((i*1.73)%17))+"s",animationDuration:((ambientEffect==="snow"?[18,13,9][effectSpeed-1]:[24,16,10][effectSpeed-1])+(i%7)*.7)+"s",["--drift" as any]:(((i*37)%150)-75)+"px",["--sway" as any]:(((i*19)%80)-40)+"px"} as React.CSSProperties}>{ambientEffect==="snow"?"❄":ambientEffect==="butterflies"?"🦋":ambientEffect==="petals"?(i%2===0?"✿":"❀"):""}</i>)}</div>}<div className="celebrate-atmosphere" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 43) % 100}%`, top: `${(i * 31) % 100}%`, animationDelay: `${(i % 7) * -.8}s`, animationDuration: `${8 + (i % 6)}s` }} />)}</div>\n    {isChristmas && <div className="snowfall" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * -1.7}s`, animationDuration: `${9 + (i % 7)}s`, opacity: .35 + (i % 5) * .12 }} />)}</div>}
    {music && <BackgroundMusicPlayer music={music} />}
    <section className="celebrate-cover">
      <div className="cover-glow" />
      {safePhotos[0] && <div className="cover-photo-fragment" style={elementStyle("cover-photo-1")}><img src={safePhotos[0]} alt="" loading="lazy" decoding="async" /></div>}
      {safePhotos[1] && <div className="cover-photo-fragment cover-photo-fragment-two" style={elementStyle("cover-photo-2")}><img src={safePhotos[1]} alt="" loading="lazy" decoding="async" /></div>}
      {isGiftExplosion && !giftOpened ? <div className="gift-opening">
        <span className="cover-kicker">A surprise is waiting for you</span>
        <p className="cover-overline">MADE ESPECIALLY FOR</p><h1 style={elementStyle("recipient")}>{recipient}</h1>{relationship && <p className="cover-relationship">My {relationship}</p>}
        <p className="gift-instruction">Something special is waiting inside.</p>
        <button className="gift-box-button" onClick={() => setGiftOpened(true)} aria-label="Open your surprise gift">
          <span className="gift-spark gift-spark-one">✦</span><span className="gift-spark gift-spark-two">✧</span><span className="gift-spark gift-spark-three">✺</span>
          <span className="gift-box"><i className="gift-lid" /><i className="gift-box-body" /><i className="gift-ribbon-vertical" /><i className="gift-ribbon-horizontal" /><i className="gift-bow" /></span>
        </button>
        <p className="gift-hint">TAP THE GIFT TO OPEN</p>
      </div> : <>
        {isGiftExplosion && <div className="gift-photo-burst" aria-hidden="true">{safePhotos.map((photo, i) => <img key={photo + i} src={photo} alt="" style={{ "--burst-index": i, "--burst-total": safePhotos.length, "--burst-x": `${burstOffsets[i % burstOffsets.length][0] / 12}vw`, "--burst-y": `${burstOffsets[i % burstOffsets.length][1] / 8}vh`, "--burst-rotation": `${(i - 5) * 5}deg` } as React.CSSProperties} />)}</div>}
        <span className="cover-kicker">{isGiftExplosion ? "Your surprise is here" : coverKicker}</span><div className="cover-emblem" style={elementStyle("emblem")}>{isGiftExplosion ? "✦" : isChristmas ? "✧" : isBirthday ? "✺" : isGraduation ? "✦" : isNewYear ? "✷" : "♡"}</div>
        <p className="cover-overline">MADE ESPECIALLY FOR</p><h1 style={elementStyle("title")}>{title}</h1><p className="cover-recipient" style={elementStyle("recipient")}>{recipient}</p>{relationship && <p className="cover-relationship">My {relationship}</p>}
        <div className="cover-rule"><span />{isChristmas ? "MERRY CHRISTMAS" : isBirthday ? "HAPPY BIRTHDAY" : isGraduation ? "THE NEXT CHAPTER" : isNewYear ? "HAPPY NEW YEAR" : label.toUpperCase()}<span /></div>
        <button className="experience-button cover-action" onClick={goToMemories}>Explore your surprise <span>↓</span></button>
        <div className="cover-scroll"><span className="scroll-line" />SCROLL TO EXPLORE</div>
      </>}
    </section>

    <section className="celebrate-letter celebrate-reveal" id="celebrate-note">
      <span className="section-ornament">{isChristmas ? "❄" : isBirthday ? "✺" : isFriendship ? "♡" : "✧"}</span>
      <p className="section-label">{isChristmas ? "A note beneath the tree" : isBirthday ? "A birthday note" : isFriendship ? "A note to my favourite human" : isGraduation ? "A note for the graduate" : "A note from the heart"}</p>
      <div className={letterOpen ? "letter-content letter-content-open" : "letter-content"}><p className="letter-copy">{message}</p><span className="letter-signoff">{isChristmas ? "Wishing you warmth, wonder & joy." : "Made just for you."}</span></div>
      <button className="experience-button experience-button-outline" onClick={() => setLetterOpen(v => !v)}>{letterOpen ? "Fold this note" : "Open your personal note"} <span>{letterOpen ? "−" : "+"}</span></button>
    </section>

    {safePhotos.length > 0 && <section id="celebrate-memories" className={`experience-memory-section ${isChristmas ? "tree-gallery-section" : ""}`}>
      <div className="tree-gallery-heading celebrate-reveal"><p className="section-label">{isChristmas ? "Memories dressed for the season" : isBirthday ? "A little gallery of you" : isFriendship ? "The story of us" : isGraduation ? "The moments that brought you here" : isNewYear ? "A look back before we look ahead" : "A collection of little moments"}</p><h2>{isChristmas ? "Our little world of Christmas." : isBirthday ? "A life full of little celebrations." : isFriendship ? "Look how far our memories go." : isGraduation ? "Every step led to this moment." : isNewYear ? "The year, in little snapshots." : "Memories we made."}</h2><p>Scroll around. Every picture holds a little piece of the story.</p></div>
      {isOrbit ? <div className="tree-orbit-stage"><Tree /><div className="orbit-ring" /><div className="orbit-track">{safePhotos.map((photo, i) => <figure className="orbit-photo" key={photo + i} style={{ "--photo-index": i, "--photo-count": safePhotos.length } as React.CSSProperties}><img src={photo} alt={`Christmas memory ${i + 1}`} loading="lazy" decoding="async" /><figcaption>{captions[i % captions.length]}</figcaption></figure>)}</div></div>
      : isGlobe ? <div className="snowglobe"><div className="globe-snow">{ornaments.map((o, i) => <span key={i} style={{ left: `${(i * 29) % 90 + 5}%`, top: `${(i * 43) % 85 + 5}%` }}>{o}</span>)}</div>{safePhotos.slice(0, 5).map((photo, i) => <img key={photo + i} src={photo} alt={`Memory ${i + 1}`} className={`globe-photo globe-photo-${i + 1}`} loading="lazy" decoding="async" />)}</div>
      : <div className={`scattered-gallery gallery-layout-${galleryLayout} ${isFriendship ? "friendship-gallery" : ""} ${isBirthday ? "birthday-gallery" : ""} ${isGraduation ? "graduation-gallery" : ""} ${isNewYear ? "newyear-gallery" : ""}`}>
        {orderedPhotos.map(({ photo, i }) => <figure key={photo + i} style={{ ...elementStyle(`gallery-${i + 1}`), backgroundColor: moments[i]?.background || undefined, color: moments[i]?.textColor || undefined, ...(moments[i]?.layout === "polaroid" ? { padding: "12px 12px 18px", borderRadius: "5px", boxShadow: "0 12px 30px rgba(35,25,30,.16)" } : moments[i]?.layout === "cinematic" ? { padding: "0 0 12px", borderRadius: "14px", overflow: "hidden", boxShadow: "0 18px 40px rgba(35,25,30,.18)" } : {}) }} className={`scattered-photo scattered-photo-${i % 12}`}><img src={photo} alt={moments[i]?.title || `Celebration memory ${i + 1}`} loading="lazy" decoding="async" /><figcaption><span>0{i + 1}</span><strong className="block">{moments[i]?.title || captions[i % captions.length]}</strong>{moments[i]?.description && <small className="mt-1 block normal-case">{moments[i].description}</small>}</figcaption></figure>)}
      </div>}
      <div className="memory-interaction celebrate-reveal">
        <p className="section-label">One more memory</p><div className="memory-feature">{activeImage && <img src={activeImage} alt="Selected memory" />}<div><span>MEMORY {String((activePhoto % safePhotos.length) + 1).padStart(2, "0")} / {String(safePhotos.length).padStart(2, "0")}</span><h3>{captions[activePhoto % captions.length]}</h3><p>Every photo is a little time capsule. Take a moment to revisit them.</p><button className="experience-button" onClick={() => setActivePhoto(i => (i + 1) % safePhotos.length)}>Show me another <span>→</span></button></div></div>
      </div>
    </section>}

    <section className="story-chapters celebrate-reveal">
      <div className="story-chapters-heading"><p className="section-label">A story told in moments</p><h2>Little chapters of a bigger story.</h2><p>Some memories deserve more than a quick scroll. Pick a chapter and take another look.</p></div>
      <div className="chapter-grid">
        {[
          { title: "The beginning", note: "Every great story starts somewhere.", photo: safePhotos[0], index: 0 },
          { title: "The moments", note: "The small things became the big things.", photo: safePhotos[Math.min(1, safePhotos.length - 1)], index: Math.min(1, safePhotos.length - 1) },
          { title: "What comes next", note: "There are still so many memories to make.", photo: safePhotos[Math.min(2, safePhotos.length - 1)], index: Math.min(2, safePhotos.length - 1) }
        ].map((chapter, i) => <button type="button" key={chapter.title} className={`chapter-card chapter-card-${i + 1}`} onClick={() => { if (safePhotos.length) { setActivePhoto(chapter.index); document.querySelector(".memory-interaction")?.scrollIntoView({ behavior: "smooth", block: "center" }); } }}>
          <span className="chapter-number">0{i + 1} / CHAPTER</span>
          {chapter.photo ? <img src={chapter.photo} alt={chapter.title} loading="lazy" decoding="async" /> : <span className="chapter-placeholder">{ornaments[i]}</span>}
          <span className="chapter-copy"><strong>{chapter.title}</strong><small>{chapter.note}</small><em>Revisit this moment ↗</em></span>
        </button>)}
      </div>
    </section>

    <section className="memory-capsule celebrate-reveal">
      <div className="capsule-orbit" aria-hidden="true"><span>✦</span><span>✧</span><span>♡</span></div>
      <p className="section-label">A message to keep</p>
      <h2>There is one more thing...</h2>
      <p className="capsule-intro">Not every surprise needs a big reveal. Some are just words worth keeping close.</p>
      <button className="experience-button capsule-button" onClick={() => setCapsuleOpen(v => !v)}>{capsuleOpen ? "Close your message" : "Open the memory capsule"} <span>{capsuleOpen ? "−" : "✦"}</span></button>
      {capsuleOpen && <div className="capsule-message"><span>✧ A LITTLE REMINDER ✧</span><p>{ending} {message.split(/[.!?]/).filter(Boolean)[0] || "You are appreciated more than you know."}</p><small>THIS MOMENT WAS MADE FOR YOU</small></div>}
    </section>

    <section className="surprise-section celebrate-reveal"><span className="surprise-star">{isBirthday ? "✺" : isFriendship ? "♡" : isGraduation ? "✦" : "✧"}</span><p className="section-label">A little something extra</p><h2>{isBirthday ? "Ready for your birthday surprise?" : isFriendship ? "There's something I want you to know." : isGraduation ? "The world is waiting for you." : "One last little surprise."}</h2>
      <button className="experience-button surprise-button" onClick={() => setSurpriseOpen(v => !v)}>{surpriseOpen ? "Close surprise" : "Tap to reveal"} <span>{surpriseOpen ? "−" : "✦"}</span></button>
      {surpriseOpen && <div className="surprise-reveal"><p>{isBirthday ? "May this year bring new adventures, kind people and countless reasons to smile." : isFriendship ? "Thank you for every laugh, every conversation and every ordinary day you made unforgettable." : isGraduation ? "Be proud of how far you have come, and stay curious about how far you can go." : isNewYear ? "Here is to fresh beginnings, brave ideas and moments worth remembering." : "You matter more than this little website can ever say."}</p></div>}
    </section>

    <footer className="celebrate-ending celebrate-reveal"><span>{isChristmas ? "✧ ❄ ✧" : isBirthday ? "✺ ♡ ✺" : "✧ ♡ ✧"}</span><h2>{ending}</h2><p>Keep this little corner of the internet close. Come back whenever you want to relive this moment.</p><small>{creatorName ? `MADE FOR YOU BY ${creatorName.toUpperCase()} · MADE WITH CELEBRATE` : "MADE WITH LOVE ON CELEBRATE"}</small></footer>
      <a className="make-yours-floating" href={`/create?occasion=${encodeURIComponent(occasion)}&template=${encodeURIComponent(templateId)}`} aria-label="Make your own celebration">Make yours <span aria-hidden="true">↗</span></a>
  </div>;
  return <>{makeEditableTextTree(giftExperience)}</>;
}
