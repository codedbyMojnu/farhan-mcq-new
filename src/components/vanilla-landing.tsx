"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Exact content/token copy from Landing-Page-Farhan-MCQ/index.html */
const CFG = { price: 199, old: 249, wa: "8801788262433", demoFeed: true };
const BN = (s: string | number) => String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)] ?? d);
const WA = `https://wa.me/${CFG.wa}?text=${encodeURIComponent("বই")}`;

type DemoPage = { s: string; w: number; h: number; t: string; k?: number };
const PAGES: DemoPage[] = [
  { s: "/book/ref/demo-01.jpg", w: 786, h: 1111, t: "কভার" },
  { s: "/book/ref/demo-02.jpg", w: 786, h: 1111, t: "সূচিপত্র" },
  { s: "/book/ref/demo-03.jpg", w: 786, h: 1111, t: "ডেটা ও পদ্ধতি" },
  { s: "/book/ref/demo-04.jpg", w: 786, h: 1111, t: "মাস্টার প্রায়োরিটি" },
  { s: "/book/ref/demo-05.jpg", w: 786, h: 1111, t: "অগ্রাধিকার-পিরামিড" },
  { s: "/book/ref/demo-06.jpg", w: 786, h: 1111, t: "টপিক ও সাব-টপিক সূচি" },
  { s: "/book/ref/demo-07.jpg", w: 1111, h: 786, t: "প্রশ্নব্যাংক" },
  { s: "/book/ref/demo-08.jpg", w: 1111, h: 786, t: "প্রশ্নব্যাংক: ফ্রিকুয়েন্সি ট্যাগ" },
  { s: "/book/ref/demo-09.jpg", w: 1111, h: 786, t: "সুপার ১০০" },
  { s: "/book/ref/demo-10.jpg", w: 786, h: 1111, t: "৯০ দিনের রোডম্যাপ" },
];
const LAND: DemoPage[] = [
  { s: "/book/ref/demo-11.jpg", w: 1111, h: 786, t: "ইংরেজি প্রশ্নব্যাংক", k: 1 },
  { s: "/book/ref/demo-12.jpg", w: 1111, h: 786, t: "গণিত প্রশ্নব্যাংক", k: 1 },
  { s: "/book/ref/demo-13.jpg", w: 1111, h: 786, t: "সাধারণ জ্ঞান প্রশ্নব্যাংক", k: 1 },
];
const T = [...PAGES, ...LAND];

const DEMO_BUYERS: Array<[string, string]> = [
  ["আব্দুল", "চট্টগ্রাম"], ["রাকিব", "ঢাকা"], ["সুমাইয়া", "রাজশাহী"],
  ["তানভীর", "সিলেট"], ["নুসরাত", "খুলনা"], ["মেহেদী", "বরিশাল"],
  ["ফারজানা", "রংপুর"], ["ইমরান", "কুমিল্লা"], ["জান্নাতুল", "ময়মনসিংহ"],
  ["শাহিন", "বগুড়া"], ["লিমা", "যশোর"], ["আরিফ", "নারায়ণগঞ্জ"],
  ["তাসনিম", "গাজীপুর"], ["সাজ্জাদ", "ফেনী"],
];
const MSG = ["এইমাত্র বইটি কিনলেন", "অর্ডার কনফার্ম করলেন", "বইটির লঞ্চ অফার নিলেন", "পুরো রোডম্যাপ সংগ্রহ করলেন"];

function Mas({ className = "mas" }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href="#mas" />
    </svg>
  );
}

function Scene({ n }: { n: number }) {
  return <span className="sl">দৃশ্য {BN(`0${n}`)}</span>;
}

export function VanillaLanding() {
  const [page, setPage] = useState(0);
  const [lightbox, setLightbox] = useState<DemoPage | null>(null);
  const [zoom, setZoom] = useState(1);
  const [buyer, setBuyer] = useState<{ name: string; city: string; msg: string; ago: number } | null>(null);
  const [toastOn, setToastOn] = useState(false);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const coverRef = useRef<HTMLImageElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((n: number) => {
    setPage(Math.max(0, Math.min(T.length - 1, n)));
  }, []);

  // viewer page-flip feel
  useEffect(() => {
    const fr = frameRef.current;
    const img = fr?.querySelector<HTMLElement>(".pg");
    if (!img) return;
    img.style.opacity = "0";
    img.style.transform = "rotateY(18deg) scale(.94)";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      img.style.opacity = "1";
      img.style.transform = "none";
    }));
    const sd = sideRef.current;
    const el = sd?.children[page] as HTMLElement | undefined;
    if (!sd || !el) return;
    [...sd.children].forEach((c, i) => c.classList.toggle("on", i === page));
    if (getComputedStyle(sd).flexDirection === "row") {
      sd.scrollTo({ left: el.offsetLeft - sd.clientWidth / 2 + 68, behavior: "smooth" });
    } else {
      sd.scrollTo({ top: el.offsetTop - sd.clientHeight / 2 + 30, behavior: "smooth" });
    }
  }, [page]);

  // viewport for responsive page zoom / rotation
  useEffect(() => {
    const sync = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  // intro / pointer glow / cinema letterbox
  useEffect(() => {
    rootRef.current?.classList.add("on");
    const move = (e: PointerEvent) => {
      const s = document.documentElement.style;
      s.setProperty("--x", `${e.clientX}px`);
      s.setProperty("--y", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // cover tilt
  useEffect(() => {
    if (!window.matchMedia("(hover:hover)").matches) return;
    const move = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      const cv = coverRef.current;
      if (!cv) return;
      cv.style.animation = "none";
      cv.style.transform = `rotateY(${-14 + x * 22}deg) rotateX(${4 - y * 14}deg)`;
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  // reveal + counters
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        e.target.querySelectorAll<HTMLElement>("[data-n]").forEach((b) => {
          const target = Number(b.dataset.n ?? 0);
          const t0 = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / 1400);
            const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
            b.textContent = BN(v.toLocaleString("en-IN"));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        io.unobserve(e.target);
      }
    }, { threshold: 0.15 });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // 47% counter
  useEffect(() => {
    const el = document.getElementById("c47");
    if (!el) return;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1800);
      el.textContent = `${BN(Math.round(47 * (1 - Math.pow(1 - p, 3))))}%`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []);

  // trailer autoplay while visible
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver((e) => {
      for (const x of e) {
        if (x.isIntersecting) void v.play().catch(() => {});
        else v.pause();
      }
    }, { threshold: 0.55 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // letter rain canvas
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const c = canvasRef.current;
    if (!c) return;
    const x = c.getContext("2d");
    if (!x) return;
    const words = ["ক)", "খ)", "গ)", "ঘ)", "?", "৪৭%", "✓", "১০০", "৯০", "সমাস", "সন্ধি", "শতকরা", "GDP", "Tense", "৪২", "১১২", "Synonym", "লাভ-ক্ষতি"];
    let W = 0, H = 0, on = true, raf = 0;
    let ps: Array<{ x: number; y: number; v: number; s: string; z: number; a: number }> = [];
    const rs = () => {
      W = c.width = c.offsetWidth; H = c.height = c.offsetHeight;
      ps = Array.from({ length: Math.min(46, (W / 24) | 0) }, () => ({
        x: Math.random() * W, y: Math.random() * H, v: 0.15 + Math.random() * 0.5,
        s: words[(Math.random() * words.length) | 0]!, z: 12 + Math.random() * 16,
        a: 0.07 + Math.random() * 0.2,
      }));
    };
    rs();
    window.addEventListener("resize", rs);
    const io = new IntersectionObserver((e) => { on = e[0]?.isIntersecting ?? false; });
    io.observe(c);
    const frame = () => {
      if (on) {
        x.clearRect(0, 0, W, H);
        for (const p of ps) {
          p.y -= p.v;
          if (p.y < -30) { p.y = H + 20; p.x = Math.random() * W; }
          x.font = `600 ${p.z}px "Hind Siliguri"`;
          x.fillStyle = `rgba(95,230,240,${p.a})`;
          x.fillText(p.s, p.x, p.y);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", rs); io.disconnect(); };
  }, []);

  // repeating demo purchase toast
  useEffect(() => {
    if (!CFG.demoFeed) return;
    let queue: Array<{ n: string; c: string }> = [];
    let hideTimer = 0, loopTimer = 0;
    const next = () => {
      if (!queue.length) queue = [...DEMO_BUYERS.map(([n, c]) => ({ n, c }))].sort(() => Math.random() - 0.5);
      const b = queue.pop()!;
      setBuyer({ name: b.n, city: b.c, msg: MSG[(Math.random() * MSG.length) | 0]!, ago: 1 + ((Math.random() * 9) | 0) });
      setToastOn(true);
      hideTimer = window.setTimeout(() => setToastOn(false), 4800);
    };
    const loop = () => { next(); loopTimer = window.setTimeout(loop, 7000 + Math.random() * 5000); };
    loopTimer = window.setTimeout(loop, 3500);
    return () => { window.clearTimeout(hideTimer); window.clearTimeout(loopTimer); };
  }, []);

  // keyboard + swipe viewer
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setLightbox(null); return; }
      if (lightbox) return;
      if (e.key === "ArrowRight") go(page + 1);
      if (e.key === "ArrowLeft") go(page - 1);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [go, lightbox, page]);

  const current = T[page]!;
  const isLocked = Boolean(current.k);

  return (
    <div className="vanilla" ref={rootRef}>
      <div className="grain" /><div className="vig" /><div className="lbx t" /><div className="lbx b" /><div className="glow" />
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <symbol id="mas" viewBox="0 0 132 150">
          <g>
            <rect x="16" y="40" width="86" height="92" rx="15" fill="#0fa3b1" />
            <rect x="25" y="49" width="68" height="74" rx="10" fill="#ffd36e" />
            <circle cx="46" cy="76" r="9" fill="#fff" /><circle cx="72" cy="76" r="9" fill="#fff" />
            <circle className="ey" cx="48" cy="77" r="4.5" fill="#0b1d3a" /><circle className="ey" cx="74" cy="77" r="4.5" fill="#0b1d3a" />
            <path d="M45 97q14 13 28 0" stroke="#0b1d3a" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <circle cx="36" cy="92" r="5" fill="#ef6f6c" opacity=".6" /><circle cx="82" cy="92" r="5" fill="#ef6f6c" opacity=".6" />
            <path d="M26 40l33-18 33 18-33 15z" fill="#0b1d3a" /><path d="M92 40v18" stroke="#f4b942" strokeWidth="3" />
            <rect x="38" y="132" width="14" height="14" rx="5" fill="#0b1d3a" /><rect x="66" y="132" width="14" height="14" rx="5" fill="#0b1d3a" />
            <path className="wv" d="M102 84q24-4 22-34" stroke="#0fa3b1" strokeWidth="9" fill="none" strokeLinecap="round" />
          </g>
        </symbol>
      </svg>

      <header className="hero">
        <canvas id="rain" ref={canvasRef} />
        <div className="w">
          <div>
            <span className="sl">দৃশ্য ০১ · ওপেনিং</span>
            <h1>সরকারি চাকরির প্রশ্নের <span className="big" id="c47">৪৭%</span>আগেই এসেছে!</h1>
            <p>১,০৩,৫২৮ প্রশ্নের ডেটা-বিশ্লেষণ—কোন টপিক আগে, কোনটা বারবার আসে, সব এক বইয়ে। এবার আন্দাজে নয়, প্রমাণ দেখে পড়ুন।</p>
            <div className="cta">
              <a className="btn" href="#demo">ভেতরটা দেখুন ▸</a>
              <a className="btn wa" href={WA} target="_blank" rel="noreferrer">হোয়াটসঅ্যাপে অর্ডার</a>
            </div>
            <div className="trust"><span>৪ বিষয়</span><span>৪২ টপিক</span><span>৩৬১ পৃষ্ঠা</span><span className="gold">লঞ্চ অফার ৳১৯৯</span></div>
          </div>
          <div className="cvw">
            <div className="orb" />
            <img className="cv" ref={coverRef} alt="বইয়ের কভার" src="/book/ref/cover.jpg" />
            <div className="refl" />
            <Mas />
          </div>
        </div>
      </header>

      <section className="teacher-promo" style={{ paddingTop: 0 }}>
        <div className="w teacher-promo-in">
          <div>
            <span className="sl">শিক্ষকদের জন্য</span>
            <h2>নিজের নামে <span className="gold">MCQ শপ</span> খুলুন — ফ্রিতে</h2>
            <p>আপনার প্রশ্ন, আপনার ব্যাখ্যা, আপনার পরীক্ষা। শিক্ষার্থীরা আপনার লিংকে এসে পড়বে, আর আপনি পাবেন বিক্রির ৭০%।</p>
          </div>
          <div className="teacher-promo-cta">
            <a className="btn wa" href="/register?next=/teacher/onboarding">শিক্ষক হিসেবে যোগ দিন</a>
            <a className="btn" href="/teacher">শপ কেমন দেখায় দেখুন</a>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="w stats rv">
          <div className="st"><b data-n="103528">১,০৩,৫২৮</b><span>প্রশ্ন বিশ্লেষিত</span></div>
          <div className="st"><b data-n="42">৪২</b><span>টপিক</span></div>
          <div className="st"><b data-n="112">১১২</b><span>সাব-টপিক</span></div>
          <div className="st"><b data-n="1027">১,০২৭</b><span>বাছাই করা প্রশ্ন</span></div>
        </div>
      </section>

      <section id="trailer">
        <div className="w">
          <Scene n={2} />
          <h2 className="rv">৪৬ সেকেন্ডে <span className="gold">পুরো বই</span></h2>
          <p className="sub rv">ট্রেইলারটা দেখুন—কী পাচ্ছেন, কীভাবে কাজে লাগবে।</p>
          <div className="tr rv">
            <div>
              <h3>ট্রেইলারে যা দেখবেন</h3>
              <ul>
                <li>৪৭% প্রশ্ন কেন আগেই এসেছে</li>
                <li>চার বিষয়ের অগ্রাধিকার-পিরামিড</li>
                <li>প্রতিটি প্রশ্ন কতবার, কোন পরীক্ষায়</li>
                <li>লঞ্চ অফার ও অর্ডারের উপায়</li>
              </ul>
            </div>
            <div className="cine">
              <video id="tv" ref={videoRef} src="/book/ref/trailer-1.mp4" playsInline muted loop controls preload="metadata" />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="w">
          <Scene n={3} />
          <h2 className="rv">ডেটা বলছে—<span className="gold">কোনটা আগে</span></h2>
          <p className="sub rv">প্রতিটি টপিক স্ক্যান করে তিন ধাপে সাজানো—এভাবেই সময় বাঁচে।</p>
          <div className="sn rv">
            <div className="sf"><img id="scn" alt="অগ্রাধিকার-পিরামিড" src="/book/ref/demo-05.jpg" /></div>
            <div>
              <div className="stp"><i style={{ background: "#f4b942" }}>১</i><div><b>অগ্রাধিকার ১ — অবশ্যই আয়ত্ত করুন</b><span>অল্প কয়েকটি টপিক থেকেই প্রায় অর্ধেক প্রশ্ন আসে।</span></div></div>
              <div className="stp"><i style={{ background: "#0fa3b1" }}>২</i><div><b>অগ্রাধিকার ২ — শক্ত ভিত তৈরি</b><span>পরের ধাপে কভারেজ প্রায় ৮৫%-এ পৌঁছায়।</span></div></div>
              <div className="stp"><i style={{ background: "#9fb3c8" }}>৩</i><div><b>অগ্রাধিকার ৩ — সময় থাকলে</b><span>বাকিটা রিভিশনে—চাপ ছাড়াই।</span></div></div>
              <a className="btn" href="#demo">আসল পৃষ্ঠায় দেখুন ▸</a>
            </div>
          </div>
        </div>
      </section>

      <section id="demo">
        <div className="w">
          <Scene n={4} />
          <h2 className="rv">বইয়ের <span className="gold">ভেতরটা</span> দেখে নিন</h2>
          <p className="sub rv">কেনার আগে আসল পৃষ্ঠাগুলো পড়ুন—ছবিতে ট্যাপ/ক্লিক করে বড় করে দেখুন।</p>
          <div className="rd rv">
            <div className="rm">
              <div
                className="fr"
                id="fr"
                ref={frameRef}
                onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
                onTouchEnd={(e) => {
                  if (touchX.current === null) return;
                  const d = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
                  if (Math.abs(d) > 45) go(page + (d < 0 ? 1 : -1));
                  touchX.current = null;
                }}
              >
                <img
                  className="pg"
                  src={current.s}
                  alt={current.t}
                  style={isLocked ? { filter: "blur(3px)", cursor: "default" } : undefined}
                  onClick={() => { if (!isLocked) { setZoom(1); setLightbox(current); } }}
                />
                {!isLocked && (
                  <button className="zb" onClick={() => { setZoom(1); setLightbox(current); }}>
                    {current.w > current.h && viewport.w < viewport.h ? "↻ ঘুরিয়ে বড় দেখুন" : "⤢ বড় করে পড়ুন"}
                  </button>
                )}
                {isLocked && (
                  <div className="lkc">
                    <b>🔒 পুরো বইয়ে পাবেন</b>
                    <p>প্রতিটি টপিকের টেবিল, সুপার ১০০ ও ৯০ দিনের রোডম্যাপ—মোট ৩৬১ পৃষ্ঠা।</p>
                    <a className="btn wa" href={WA} target="_blank" rel="noreferrer">অর্ডার করুন ৳{BN(CFG.price)}</a>
                  </div>
                )}
              </div>
              <div className="ct">
                <button className="cb" id="pv" onClick={() => go(page - 1)}>‹ আগের</button>
                <div className="mid">
                  <div className="cap" id="cap">{isLocked ? "🔒 " : `পৃষ্ঠা ${BN(page + 1)}/${BN(PAGES.length)} · `}{current.t}</div>
                  <div className="pbar"><i id="pb" style={{ width: `${((page + 1) / T.length) * 100}%` }} /></div>
                </div>
                <button className="cb" id="nx" onClick={() => go(page + 1)}>পরের ›</button>
              </div>
              <div className="ft">
                <a className="btn g" id="dl" href="/book/demo-book.pdf" download="Demo_Book_Sample.pdf" style={{ padding: "10px 20px", fontSize: 15 }}>⬇ ডেমো PDF নামান</a>
                <span className="fre">১০ পৃষ্ঠা ফ্রি · পুরো বইয়ে ৩৬১ পৃষ্ঠা</span>
              </div>
            </div>
            <aside className="sd" id="sd" ref={sideRef}>
              {T.map((p, k) => (
                <button key={p.s} className={`si${p.k ? " lk2" : ""}${k === page ? " on" : ""}`} onClick={() => go(k)}>
                  <img src={p.s} alt="" />
                  <span><b>{p.k ? "🔒 " : `${BN(k + 1)}. `}{p.t}</b><small>{p.k ? "পুরো বইয়ে" : "ফ্রি পৃষ্ঠা"}</small></span>
                </button>
              ))}
            </aside>
          </div>
        </div>
      </section>

      <section>
        <div className="w">
          <Scene n={5} />
          <h2 className="rv">বইয়ে <span className="gold">কী কী</span> পাচ্ছেন</h2>
          <p className="sub rv">শুধু প্রশ্ন নয়—কোথায় সময় দেবেন, তার পুরো ম্যাপ।</p>
          <div className="fg">
            <div className="f rv"><i>🔺</i><h3>অগ্রাধিকার-পিরামিড</h3><p>চার বিষয়ের প্রতিটি টপিক ডেটা দেখে সাজানো—আগে কোনটা, পরে কোনটা।</p></div>
            <div className="f rv"><i>📊</i><h3>কতবার, কোন পরীক্ষায়</h3><p>প্রতিটি প্রশ্নের পাশে মোট উপস্থিতি, ফ্রিকুয়েন্সি ট্যাগ ও পরীক্ষার নাম।</p></div>
            <div className="f rv"><i>🗂️</i><h3>টপিক ও সাব-টপিক টেবিল</h3><p>প্রতিটি টপিকের আলাদা টেবিলে ৫–১০টি বারবার-আসা প্রশ্ন।</p></div>
            <div className="f rv"><i>⭐</i><h3>সুপার ১০০</h3><p>প্রতিটি বিষয়ের সর্বাধিক পুনরাবৃত্ত ১০০ প্রশ্নের দ্রুত রিভিশন তালিকা।</p></div>
            <div className="f rv"><i>🗓️</i><h3>৯০ দিনের রোডম্যাপ</h3><p>ধাপে ধাপে পড়ার পরিকল্পনা ও দৈনিক সময়-বণ্টন।</p></div>
            <div className="f rv"><i>🎯</i><h3>নেগেটিভ মার্কিং কৌশল</h3><p>কখন আন্দাজ করবেন, কখন নয়—গাণিতিক হিসাবসহ।</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="w">
          <div className="pr rv">
            <Mas />
            <span className="tag">লঞ্চ অফার · প্রথম ১০০ জন</span>
            <div className="old">৳<span id="old">{BN(CFG.old)}</span></div>
            <div className="now">৳<span id="now">{BN(CFG.price)}</span></div>
            <ul>
              <li>৩৬১ পৃষ্ঠার ডিজিটাল পিডিএফ বই</li>
              <li>১,০২৭টি টপিক-ভিত্তিক বাছাই প্রশ্ন</li>
              <li>৪টি সুপার ১০০ তালিকা</li>
              <li>৯০ দিনের রোডম্যাপ ও পরীক্ষা-কৌশল</li>
            </ul>
            <a className="btn wa" href={WA} target="_blank" rel="noreferrer" style={{ width: "100%", justifyContent: "center" }}>হোয়াটসঅ্যাপে অর্ডার করুন</a>
            <div className="note">“বই” লিখে মেসেজ দিন—পেমেন্ট ও পিডিএফ পাঠানোর নিয়ম সেখানেই জানানো হবে।</div>
          </div>
        </div>
      </section>

      <section>
        <div className="w">
          <Scene n={6} />
          <h2 className="rv">সাধারণ <span className="gold">প্রশ্ন</span></h2>
          <div style={{ height: 20 }} />
          <details><summary>বইটি কি ছাপানো, নাকি পিডিএফ?</summary><p>এটি ডিজিটাল পিডিএফ; অর্ডারের পর হোয়াটসঅ্যাপে পাঠানো হবে।</p></details>
          <details><summary>কোন কোন পরীক্ষার জন্য কাজে লাগবে?</summary><p>৯ম–২০তম গ্রেড, বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক ও এনটিআরসিএ—এই পরীক্ষাগুলোর প্রশ্ন বিশ্লেষণ করে বানানো।</p></details>
          <details><summary>বই পড়লেই কি চাকরি নিশ্চিত?</summary><p>না। এটি আপনার সময় ঠিকভাবে ভাগ করে নিতে সাহায্য করে; সাফল্য আপনার পরিশ্রমের ওপর নির্ভর করে।</p></details>
        </div>
      </section>

      <footer>© ২০২৬ Farhan MCQ · farhanmcq.com · সর্বস্বত্ব সংরক্ষিত।<br />অনুমতি ছাড়া কপি বা শেয়ার করা আইনত দণ্ডনীয়।</footer>

      <div className="sc">
        <div>লঞ্চ অফার<br /><b>৳<span className="pn">{BN(CFG.price)}</span></b></div>
        <a className="btn wa" href={WA} target="_blank" rel="noreferrer" style={{ padding: "12px 22px" }}>অর্ডার করুন</a>
      </div>

      <div className={`toast${toastOn && buyer ? " on" : ""}`} id="ts">
        <div className="av" id="av">{buyer?.name?.[0] ?? "F"}</div>
        <div>
          <b id="tn"><span className="dot" />{buyer ? `${buyer.name} · ${buyer.city}` : ""}<span className="smp">নমুনা</span></b>
          <small id="tm">{buyer ? `${buyer.msg} · ${BN(buyer.ago)} মিনিট আগে` : ""}</small>
        </div>
      </div>

      <div className={`lb${lightbox ? " on" : ""}`} id="lb" onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).id === "lbs") setLightbox(null); }}>
        <div className="lbs" id="lbs">
          {lightbox && <img
            id="lbi"
            alt=""
            src={lightbox.s}
            style={lightbox.w > lightbox.h && viewport.w < viewport.h
              ? { position: "fixed", top: "50%", left: "50%", maxWidth: "none", width: viewport.h - 110, transform: "translate(-50%,-50%) rotate(90deg)" }
              : { display: "block", margin: "0 auto", maxWidth: "none", width: Math.min(viewport.w - 24, 1100) * zoom }}
          />}
        </div>
        <div className="lbt">
          <button id="zo" onClick={() => setZoom((z) => Math.max(1, z - 0.6))}>− ছোট</button>
          <button id="zm" onClick={() => setZoom((z) => Math.min(3, z + 0.6))}>＋ বড়</button>
          <button id="cl" onClick={() => setLightbox(null)}>✕ বন্ধ</button>
        </div>
      </div>
    </div>
  );
}
