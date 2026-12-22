import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, Image as ImageIcon, Link2, Sparkles, WandSparkles, Gift, Camera, PartyPopper, Flower2, GraduationCap, CalendarHeart, Play, Star } from "lucide-react";

const occasions = [
  { name: "Birthday", note: "Make their day unforgettable", image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=85", href: "/create?occasion=birthday", number: "01" },
  { name: "Friendship", note: "For the people who feel like home", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85", href: "/create?occasion=friendship", number: "02" },
  { name: "Anniversary", note: "A story worth celebrating", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=85", href: "/create?occasion=anniversary", number: "03" },
  { name: "Graduation", note: "Mark the moment they earned", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=85", href: "/create?occasion=graduation", number: "04" },
  { name: "Christmas", note: "Gather the season's best moments", image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=900&q=85", href: "/create?occasion=christmas", number: "05" },
  { name: "Just because", note: "No occasion needed", image: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=900&q=85", href: "/create?occasion=just-because", number: "06" },
];

const steps = [
  { number: "01", icon: ImageIcon, title: "Choose a direction", body: "Start with a design that fits the person and the occasion, or open a completely blank canvas." },
  { number: "02", icon: WandSparkles, title: "Make it yours", body: "Add your photos and words. Shape the colours, sections and details until it feels personal." },
  { number: "03", icon: Link2, title: "Send one link", body: "Share a private celebration website that they can open, explore and revisit whenever they like." },
];

export default function Home() {
  return <main className="public-home">
    <section className="public-hero">
      <div className="public-hero-grain" />
      <div className="container relative z-10 grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[.92fr_1.08fr]">
        <div className="max-w-[620px]">
          <p className="public-kicker"><span /> A more thoughtful way to celebrate</p>
          <h1 className="public-display mt-7">Some moments deserve <em>more than a message.</em></h1>
          <p className="public-lead mt-7">Create a beautiful little website filled with photos, stories and details that mean something. Then share it with one simple link.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/create" className="public-button">Create a celebration <ArrowUpRight size={17}/></Link>
            <a href="#how-it-works" className="public-text-link">See how it works <ArrowRight size={16}/></a>
          </div>
          <div className="public-proof mt-12"><div className="flex -space-x-2"><span>✦</span><span>♡</span><span>✳</span></div><p>Personal by design. Made to be remembered.</p></div>
        </div>
        <div className="public-hero-art">
          <div className="public-art-label"><span>THE LITTLE THINGS</span><span>VOL. 01 — A CELEBRATION</span></div>
          <div className="public-art-main">
            <img src="https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1400&q=90" alt="Friends celebrating a special moment"/>
            <div className="public-art-shade"/>
            <div className="public-art-copy"><span>A PAGE MADE FOR YOU</span><h2>Here’s to<br/><i>your story.</i></h2><p>All the little moments, in one place.</p></div>
            <div className="public-art-index">01 <span> / </span> 04</div>
          </div>
          <div className="public-art-note"><Heart size={15} fill="currentColor"/> A thoughtful surprise, made personal.</div>
          <div className="public-art-side">CELEBRATE THE EVERYDAY</div>
        </div>
      </div>
      <div className="public-hero-bottom"><span>CREATE SOMETHING THEY CAN KEEP</span><span>SCROLL TO EXPLORE ↓</span></div>
    </section>

    <section id="about" className="public-intro section-pad">
      <div className="container grid gap-10 lg:grid-cols-[.7fr_1.3fr]">
        <div><p className="public-kicker"><span/> A different kind of greeting</p><p className="public-side-note mt-6">Not another card.<br/>A whole experience.</p></div>
        <div><h2 className="public-heading">A message is lovely.<br/><em>A world made for them is unforgettable.</em></h2><p className="public-body mt-7 max-w-[650px]">Celebrate turns your feelings into an interactive mini-website. It can be a photo journey, a letter, a timeline or a surprise waiting to be opened. You decide what belongs in it.</p></div>
      </div>
    </section>

    <section id="occasions" className="public-occasions section-pad">
      <div className="container">
        <div className="public-section-head"><div><p className="public-kicker"><span/> FIND YOUR REASON</p><h2 className="public-heading mt-5">Every occasion has<br/><em>its own feeling.</em></h2></div><p className="public-body max-w-[330px]">Choose a starting point. Your celebration can be as simple or as detailed as you want it to be.</p></div>
        <div className="public-occasion-grid mt-14">{occasions.map((item) => <Link key={item.name} href={item.href} className="public-occasion-card"><div className="public-occasion-photo"><img src={item.image} alt={item.name + " celebration"}/><span>{item.number}</span><div className="public-occasion-arrow"><ArrowUpRight size={19}/></div></div><div className="public-occasion-meta"><div><h3>{item.name}</h3><p>{item.note}</p></div><ArrowRight size={17}/></div></Link>)}</div>
        <p className="public-more-occasions">Also made for New Year, thank-yous, congratulations and all the “just because” moments.</p>
      </div>
    </section>

    <section id="how-it-works" className="public-process section-pad">
      <div className="container">
        <div className="max-w-[620px]"><p className="public-kicker"><span/> MADE TO FEEL EASY</p><h2 className="public-heading mt-5">From a thought<br/><em>to something they can open.</em></h2></div>
        <div className="public-steps mt-14">{steps.map((step) => <article key={step.number} className="public-step"><div className="public-step-top"><span>{step.number}</span><step.icon size={23}/></div><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
      </div>
    </section>

    <section id="inspiration" className="public-editorial section-pad">
      <div className="container grid items-center gap-14 lg:grid-cols-2">
        <div className="public-editorial-image"><img src="https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1200&q=90" alt="Friends sharing a meaningful moment"/><div className="public-image-caption">THE MEMORIES THAT MAKE US</div><div className="public-image-stamp">made<br/><i>with care</i></div></div>
        <div><p className="public-kicker"><span/> YOUR SPACE, YOUR STORY</p><h2 className="public-heading mt-5">Every detail can<br/><em>feel like them.</em></h2><p className="public-body mt-7">Choose the look. Add your favourite photographs. Write something only you could say. Arrange the experience in your own way, then share it privately with the people who matter.</p><ul className="public-feature-list mt-8"><li><Camera size={17}/> Your photos and personal messages</li><li><Sparkles size={17}/> Distinct designs for different occasions</li><li><Gift size={17}/> Interactive moments and surprises</li></ul><Link href="/create" className="public-button mt-9">Explore the creator <ArrowUpRight size={17}/></Link></div>
      </div>
    </section>

    <section className="public-quote-section"><div className="container"><span className="public-quote-mark">“</span><p>A little effort can turn an ordinary day into a memory someone keeps.</p><span className="public-quote-rule"/></div></section>

    <section className="public-final-cta"><div className="container public-final-inner"><div><p className="public-kicker"><span/> START WITH A FEELING</p><h2 className="public-heading mt-5">Make it personal.<br/><em>Make it Celebrate.</em></h2><p className="public-body mt-5 max-w-[430px]">Your next thoughtful surprise can start right here.</p></div><Link href="/create" className="public-button public-button-light">Create your celebration <ArrowUpRight size={18}/></Link></div></section>

    <footer className="public-footer"><div className="container"><div className="public-footer-top"><Link href="/" className="public-wordmark">celebrate<span>.</span></Link><p>For the moments that deserve a little more.</p><Link href="/create" className="public-footer-cta">Make something meaningful <ArrowUpRight size={16}/></Link></div><div className="public-footer-bottom"><span>© {new Date().getFullYear()} Celebrate. Made for moments that matter.</span><div><Link href="/sign-in">Log in</Link><Link href="/create">Start creating</Link><a href="#about">About</a><a href="#occasions">Occasions</a></div></div></div></footer>
  </main>;
}
