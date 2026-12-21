"use client";
import { useEffect } from "react";

type Props = {
  title: string;
  recipient: string;
  message: string;
  occasion: string;
  photos: string[];
  templateId: string;
  themeBg?: string;
  themeInk?: string;
  themeAccent?: string;
};

const ornaments = ["✦", "❄", "✧", "❅", "✦", "❄", "✧", "❅"];

function Tree() {
  return <div className="christmas-tree" aria-label="Decorated Christmas tree">
    <span className="tree-star">★</span>
    <span className="tree-layer tree-layer-one" />
    <span className="tree-layer tree-layer-two" />
    <span className="tree-layer tree-layer-three" />
    <span className="tree-trunk" />
    <span className="tree-garland garland-one" />
    <span className="tree-garland garland-two" />
    <span className="tree-garland garland-three" />
    {["#f7d77b", "#d96b65", "#e9eee2", "#d7b5d9", "#f7d77b", "#d96b65"].map((c, i) =>
      <i key={i} className={`tree-bauble bauble-${i + 1}`} style={{ background: c }} />
    )}
    <span className="tree-present present-one" /><span className="tree-present present-two" />
  </div>;
}

export default function CelebrationExperience({
  title, recipient, message, occasion, photos, templateId,
  themeBg = "#fff0ed", themeInk = "#49333b", themeAccent = "#e87989",
}: Props) {
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".celebrate-reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(node => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [templateId, photos.length]);

  const isChristmas = occasion === "christmas" || templateId.startsWith("christmas-");
  const isOrbit = templateId === "christmas-tree-orbit";
  const isGlobe = templateId === "christmas-snow-globe";
  const isPostcards = templateId === "christmas-postcards";
  const safePhotos = photos.slice(0, 12);

  return <main className={`celebration-experience ${isChristmas ? "christmas-experience" : "general-experience"}`}
    style={{ "--celebrate-bg": themeBg, "--celebrate-ink": themeInk, "--celebrate-accent": themeAccent } as React.CSSProperties}>
    {isChristmas && <div className="snowfall" aria-hidden="true">{Array.from({ length: 28 }, (_, i) =>
      <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * -1.7}s`, animationDuration: `${9 + (i % 7)}s`, opacity: .35 + (i % 5) * .12 }} />
    )}</div>}
    <section className="celebrate-cover">
      <div className="cover-glow" />
      <span className="cover-kicker">{isChristmas ? "A little Christmas magic" : `A ${occasion.replaceAll("-", " ")} moment`}</span>
      <div className="cover-emblem">{isChristmas ? "✧" : "✦"}</div>
      <p className="cover-overline">MADE ESPECIALLY FOR</p>
      <h1>{title}</h1>
      <p className="cover-recipient">{recipient}</p>
      <div className="cover-rule"><span />{isChristmas ? "MERRY CHRISTMAS" : "A MOMENT TO REMEMBER"}<span /></div>
      <div className="cover-scroll"><span className="scroll-line" />SCROLL TO UNWRAP</div>
    </section>

    <section className="celebrate-letter celebrate-reveal">
      <span className="section-ornament">{isChristmas ? "❄" : "✧"}</span>
      <p className="section-label">{isChristmas ? "A note beneath the tree" : "A note from the heart"}</p>
      <p className="letter-copy">{message}</p>
      <span className="letter-signoff">{isChristmas ? "Wishing you warmth, wonder & joy." : "With love, always."}</span>
    </section>

    {safePhotos.length > 0 && isOrbit && <section className="tree-gallery-section">
      <div className="tree-gallery-heading celebrate-reveal">
        <p className="section-label">Memories dressed for the season</p>
        <h2>Our little world of Christmas.</h2>
        <p>Every picture, a tiny light in the season.</p>
      </div>
      <div className="tree-orbit-stage">
        <Tree />
        <div className="orbit-ring" />
        <div className="orbit-track">
          {safePhotos.map((photo, i) => <figure className="orbit-photo" key={photo + i} style={{ "--photo-index": i, "--photo-count": safePhotos.length } as React.CSSProperties}>
            <img src={photo} alt={`Christmas memory ${i + 1}`} />
            <figcaption>{["A moment to keep", "Little lights", "The joy we share", "Wrapped in memories"][i % 4]}</figcaption>
          </figure>)}
        </div>
      </div>
      <p className="gallery-footnote">A few moments worth keeping close <span>✧</span></p>
    </section>}

    {safePhotos.length > 0 && isGlobe && <section className="snowglobe-section celebrate-reveal">
      <p className="section-label">A snow globe of memories</p><h2>Wish you were here.</h2>
      <div className="snowglobe">
        <div className="globe-snow">{ornaments.map((o, i) => <span key={i} style={{ left: `${(i * 29) % 90 + 5}%`, top: `${(i * 43) % 85 + 5}%` }}>{o}</span>)}</div>
        {safePhotos.slice(0, 5).map((photo, i) => <img key={photo + i} src={photo} alt={`Memory ${i + 1}`} className={`globe-photo globe-photo-${i + 1}`} />)}
      </div>
      <p className="gallery-footnote">Shake up the memories. Keep the magic.</p>
    </section>}

    {safePhotos.length > 0 && isPostcards && <section className="postcard-section">
      <div className="tree-gallery-heading celebrate-reveal"><p className="section-label">Postcards from our favourite moments</p><h2>Wish you could step inside these memories.</h2></div>
      <div className="postcard-stack">{safePhotos.map((photo, i) => <article key={photo + i} className={`holiday-postcard celebrate-reveal postcard-${i % 2 ? "right" : "left"}`}>
        <img src={photo} alt={`Holiday memory ${i + 1}`} /><div><span>DECEMBER MEMORIES · 0{i + 1}</span><p>{["The little things become the big things.", "A day wrapped in warmth.", "A memory that feels like home."][i % 3]}</p></div>
      </article>)}</div>
    </section>}

    {safePhotos.length > 0 && !isChristmas && <section className="general-gallery celebrate-reveal">
      <p className="section-label">A collection of little moments</p><h2>Memories we made.</h2>
      <div className="memory-editorial">{safePhotos.map((photo, i) => <figure key={photo + i} className={`memory-frame memory-frame-${i % 4}`}><img src={photo} alt={`Celebration memory ${i + 1}`} /><figcaption>{["The day we laughed", "One for the memory book", "A moment worth keeping", "The good old days"][i % 4]}</figcaption></figure>)}</div>
    </section>}

    <footer className="celebrate-ending celebrate-reveal">
      <span>{isChristmas ? "✧ ❄ ✧" : "✧ ♡ ✧"}</span>
      <h2>{isChristmas ? "May your days be merry & bright." : "The best moments are the ones we share."}</h2>
      <p>Keep this little corner of the internet close. Come back whenever you want to relive this moment.</p>
      <small>MADE WITH LOVE ON CELEBRATE</small>
    </footer>
  </main>;
}
