"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Download } from "lucide-react";

const WA = "https://wa.me/8801788262433?text=%E0%A6%AC%E0%A6%87";
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const PAGES = [
  "কভার", "সূচিপত্র", "ডেটা ও পদ্ধতি", "মাস্টার প্রায়োরিটি", "অগ্রাধিকার-পিরামিড",
  "টপিক ও সাব-টপিক সূচি", "প্রশ্নব্যাংক", "ফ্রিকুয়েন্সি ট্যাগ", "সুপার ১০০", "৯০ দিনের রোডম্যাপ",
];
const FEATURES = [
  { ic: "🔺", title: "অগ্রাধিকার-পিরামিড", text: "চার বিষয়ের প্রতিটি টপিক ডেটা দেখে সাজানো—আগে কোনটা, পরে কোনটা।" },
  { ic: "📊", title: "কতবার, কোন পরীক্ষায়", text: "প্রতিটি প্রশ্নের পাশে মোট উপস্থিতি, ফ্রিকুয়েন্সি ট্যাগ ও পরীক্ষার নাম।" },
  { ic: "🗂️", title: "টপিক ও সাব-টপিক টেবিল", text: "প্রতিটি টপিকের আলাদা টেবিলে বারবার-আসা প্রশ্ন।" },
  { ic: "⭐", title: "সুপার ১০০", text: "সর্বাধিক পুনরাবৃত্ত ১০০ প্রশ্নের দ্রুত রিভিশন তালিকা।" },
  { ic: "🗓️", title: "৯০ দিনের রোডম্যাপ", text: "ধাপে ধাপে পড়ার পরিকল্পনা ও দৈনিক সময়-বণ্টন।" },
  { ic: "🎯", title: "নেগেটিভ মার্কিং কৌশল", text: "কখন আন্দাজ করবেন, কখন নয়—গাণিতিক হিসাবসহ।" },
];
const FAQS = [
  ["বইটি কি ছাপানো, নাকি পিডিএফ?", "এটি ডিজিটাল বই; অর্ডারের পর হোয়াটসঅ্যাপে পাঠানো হবে।"],
  ["কোন কোন পরীক্ষার জন্য কাজে লাগবে?", "৯ম–২০তম গ্রেড, বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক ও এনটিআরসিএ—এই পরীক্ষাগুলোর প্রশ্ন বিশ্লেষণ করে বানানো।"],
  ["বই পড়লেই কি চাকরি নিশ্চিত?", "না। এটি আপনার সময় ঠিকভাবে ভাগ করে নিতে সাহায্য করে; সাফল্য আপনার পরিশ্রমের ওপর নির্ভর করে।"],
];

function Scene({ n, title }: { n: string; title: ReactNode }) {
  return (
    <>
      <span className="sl">দৃশ্য {bn(n)}</span>
      <h2>{title}</h2>
    </>
  );
}

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".cine .cine-rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function BookLanding() {
  useReveal();
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / 1800);
      setCount(Math.round(47 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const buyers = ["আব্দুল · চট্টগ্রাম", "রাকিব · ঢাকা", "সুমাইয়া · রাজশাহী", "তানভীর · সিলেট", "নুসরাত · খুলনা"];
    let i = 0;
    const show = () => {
      setToast(`${buyers[i % buyers.length]} — এইমাত্র বইটি কিনলেন`);
      i++;
    };
    const t = setTimeout(show, 3500);
    const iv = setInterval(show, 9000);
    return () => { clearTimeout(t); clearInterval(iv); };
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const locked = page >= 10;
  const src = `/book/page-${String(page + 1).padStart(2, "0")}.jpg`;

  return (
    <div className="cine">
      <nav className="cine-nav">
        <div className="cine-w cine-nav-in">
          <Link href="/" className="cine-logo">Farhan <b>MCQ</b></Link>
          <div className="flex items-center gap-3">
            <nav className="hidden items-center gap-4 text-sm text-[#c9d6ea] md:flex">
              <Link href="/mcq" className="hover:text-white">ফ্রি প্রশ্ন</Link>
              <Link href="/pdf-library" className="hover:text-white">PDF</Link>
              <Link href="/routines" className="hover:text-white">Routines</Link>
              <Link href="/docs" className="hover:text-white">Docx</Link>
              <Link href="/job-circular" className="hover:text-white">Job</Link>
              <Link href="/videos" className="hover:text-white">Video</Link>
            </nav>
            <Link href="/login" className="hidden text-sm text-[#c9d6ea] sm:block">লগইন</Link>
            <a href={WA} target="_blank" rel="noreferrer" className="cine-btn sm">অর্ডার করুন</a>
          </div>
        </div>
      </nav>

      <header className="cine-hero">
        <div className="cine-w cine-hero-grid">
          <div className="cine-rv in">
            <span className="sl">দৃশ্য ০১ · ওপেনিং</span>
            <h1>
              সরকারি চাকরির প্রশ্নের <span className="big">{bn(count)}%</span>
              <br />আগেই এসেছে!
            </h1>
            <p>১,০৩,৫২৮ প্রশ্নের ডেটা-বিশ্লেষণ—কোন টপিক আগে, কোনটা বারবার আসে, সব এক বইয়ে। এবার আন্দাজে নয়, প্রমাণ দেখে পড়ুন।</p>
            <div className="cine-cta">
              <a href="#demo" className="cine-btn">ভেতরটা দেখুন <ArrowRight className="size-4" /></a>
              <a href={WA} target="_blank" rel="noreferrer" className="cine-btn wa">হোয়াটসঅ্যাপে অর্ডার</a>
            </div>
            <div className="cine-trust">
              <span className="cine-chip">৪ বিষয়</span>
              <span className="cine-chip">৪২ টপিক</span>
              <span className="cine-chip">৩৬১ পৃষ্ঠা</span>
              <span className="cine-chip g">লঞ্চ অফার ৳১৯৯</span>
            </div>
          </div>
          <div className="cine-cover cine-rv in">
            <div className="cine-orb" />
            <Image src="/book/cover.jpg" alt="বইয়ের কভার" width={520} height={736} priority />
            <svg className="cine-mascot" viewBox="0 0 132 150" aria-hidden="true">
              <ellipse cx="66" cy="140" rx="36" ry="7" fill="#0006" />
              <rect x="26" y="46" width="80" height="96" rx="14" fill="#0fa3b1" />
              <rect x="34" y="58" width="64" height="72" rx="8" fill="#ffd36e" />
              <circle cx="52" cy="86" r="7" fill="#fff" /><circle cx="80" cy="86" r="7" fill="#fff" />
              <circle cx="54" cy="87" r="3" fill="#07142a" className="animate-pulse" /><circle cx="82" cy="87" r="3" fill="#07142a" className="animate-pulse" />
              <circle cx="42" cy="104" r="6" fill="#ef6f6c" opacity=".7" /><circle cx="90" cy="104" r="6" fill="#ef6f6c" opacity=".7" />
              <path d="M56 112q10 9 20 0" stroke="#07142a" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </header>

      <section style={{ paddingTop: 0 }}>
        <div className="cine-w cine-stats cine-rv">
          {[
            ["১,০৩,৫২৮", "প্রশ্ন বিশ্লেষিত"], ["৪২", "টপিক"], ["১১২", "সাব-টপিক"], ["১,৪২৭", "বাছাই করা প্রশ্ন"],
          ].map(([v, l]) => (
            <div className="cine-st" key={l}><b>{v}</b><span>{l}</span></div>
          ))}
        </div>
      </section>

      <section id="trailer">
        <div className="cine-w">
          <div className="cine-rv"><Scene n="০২" title={<>৪৬ সেকেন্ডে <span className="gold">পুরো বই</span></>} />
            <p className="sub">ট্রেইলারটা দেখুন—কী পাচ্ছেন, কীভাবে কাজে লাগবে।</p>
          </div>
          <div className="cine-w cine-grid3 cine-rv" style={{ maxWidth: 980 }}>
            <div className="cine-glass">
              <h3 className="font-bold mb-3">ট্রেইলারে যা দেখবেন</h3>
              {["৪৭% প্রশ্ন কেন আগেই এসেছে", "চার বিষয়ের অগ্রাধিকার-পিরামিড", "প্রতিটি প্রশ্ন কতবার, কোন পরীক্ষায়", "লঞ্চ অফার ও অর্ডারের উপায়"].map((s) => (
                <p key={s} className="text-sm text-[#c9d6ea] mb-2">▸ {s}</p>
              ))}
            </div>
            <div className="cine-frame" style={{ maxWidth: 340, margin: "0 auto", gridColumn: "span 2" }}>
              <video ref={video} src="/book/trailer.mp4" muted loop playsInline controls aria-label="বইয়ের ট্রেইলার" />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="cine-w">
          <div className="cine-rv"><Scene n="০৩" title={<>ডেটা বলছে—<span className="gold">কোনটা আগে</span></>} />
            <p className="sub">প্রতিটি টপিক স্ক্যান করে তিন ধাপে সাজানো—এভাবেই সময় বাঁচে।</p>
          </div>
          <div className="cine-w cine-grid3 cine-rv" style={{ maxWidth: 1000 }}>
            <div className="cine-frame"><Image src="/book/page-05.jpg" alt="অগ্রাধিকার পিরামিড" width={786} height={1111} /></div>
            {[
              ["১", "অগ্রাধিকার ১ — অবশ্যই আয়ত্ত", "অল্প কয়েকটি টপিক থেকেই প্রায় অর্ধেক প্রশ্ন আসে।", "#f4b942"],
              ["২", "অগ্রাধিকার ২ — শক্ত ভিত", "পরের ধাপে কভারেজ প্রায় ৮৫%-এ পৌঁছায়।", "#0fa3b1"],
              ["৩", "অগ্রাধিকার ৩ — সময় থাকলে", "বাকিটা রিভিশনে—চাপ ছাড়াই।", "#9fb3c8"],
            ].map(([n, t, d, c]) => (
              <div className="cine-glass" key={n}>
                <span className="inline-flex size-9 items-center justify-center rounded-lg font-bold" style={{ background: `${c}22`, color: c }}>{bn(n)}</span>
                <h3 className="mt-3 font-bold">{t}</h3>
                <p className="mt-1 text-sm text-[#c9d6ea]">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="demo">
        <div className="cine-w">
          <div className="cine-rv"><Scene n="০৪" title={<>বইয়ের <span className="gold">ভেতরটা</span> দেখে নিন</>} />
            <p className="sub">কেনার আগে আসল পৃষ্ঠাগুলো পড়ুন—ছবিতে ক্লিক করে বড় করে দেখুন।</p>
          </div>
          <div className="cine-w cine-reader cine-rv" style={{ position: "relative" }}>
            <div className="cine-reader-main">
              <Image src={src} alt={PAGES[page] || "বইয়ের পৃষ্ঠা"} width={1111} height={786} style={{ maxHeight: "58vh", width: "auto" }} />
              {locked && (
                <div className="cine-lock">
                  <div><div className="text-3xl mb-2">🔒</div><p className="font-bold">পুরো বইয়ে পাবেন</p><p className="text-sm text-[#c9d6ea] mt-1">প্রতিটি টপিকের টেবিল, সুপার ১০০ ও রোডম্যাপ।</p>
                    <a href={WA} target="_blank" rel="noreferrer" className="cine-btn mt-4 inline-flex">অর্ডার করুন ৳১৯৯</a></div>
                </div>
              )}
              <div className="mt-3 flex items-center gap-2">
                <button className="cine-btn ghost sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}><ChevronLeft className="size-4" /> আগের</button>
                <span className="text-sm text-[#c9d6ea] min-w-32 text-center">{bn(page + 1)} / {bn(13)} — {PAGES[page] || "লক করা পৃষ্ঠা"}</span>
                <button className="cine-btn ghost sm" onClick={() => setPage((p) => Math.min(12, p + 1))} disabled={page === 12}>পরের <ChevronRight className="size-4" /></button>
              </div>
            </div>
            <div className="cine-thumbs">
              {[...PAGES, "ইংরেজি প্রশ্নব্যাংক", "গণিত প্রশ্নব্যাংক", "সাধারণ জ্ঞান"].map((t, i) => (
                <button key={t} className={`cine-thumb ${i === page ? "on" : ""} ${i >= 10 ? "locked" : ""}`} onClick={() => setPage(i)}>
                  {bn(i + 1)} · {t}
                </button>
              ))}
            </div>
          </div>
          <div className="cine-w mt-5 flex flex-wrap items-center justify-center gap-3 cine-rv">
            <a href="/book/demo-book.pdf" download="Demo_Book_Sample.pdf" className="cine-btn ghost"><Download className="size-4" /> ডেমো PDF নামান</a>
            <span className="text-sm text-[#9fb3c8]">১০ পৃষ্ঠা ফ্রি · পুরো বইয়ে ৩৬১ পৃষ্ঠা</span>
          </div>
        </div>
      </section>

      <section>
        <div className="cine-w">
          <div className="cine-rv"><Scene n="০৫" title={<>বইয়ে <span className="gold">কী কী</span> পাচ্ছেন</>} />
            <p className="sub">শুধু প্রশ্ন নয়—কোথায় সময় দেবেন, তার পুরো ম্যাপ।</p>
          </div>
          <div className="cine-w cine-grid3 cine-rv">
            {FEATURES.map((f) => (
              <div className="cine-glass cine-card" key={f.title}><div className="ic">{f.ic}</div><h3>{f.title}</h3><p>{f.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="cine-w cine-rv">
          <Scene n="০৬" title={<>বইয়ের প্রশ্ন <span className="gold">অনলাইনেও</span></>} />
          <p className="sub">কিতাবের ১,৪২৭টি প্রশ্ন এখন অনলাইনে—বিষয় ও টপিক অনুযায়ী পরীক্ষা দিন, উত্তর দেখুন, ফেভারিটে রাখুন।</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/exams/farhan-mcq-book" className="cine-btn">Farhan MCQ book দেখুন <ArrowRight className="size-4" /></Link>
            <Link href="/mcq" className="cine-btn ghost">ফ্রি প্রশ্ন ব্রাউজ করুন</Link>
          </div>
        </div>
      </section>

      <section>
        <div className="cine-w cine-rv">
          <Scene n="০৭" title={<>লঞ্চ <span className="gold">অফার</span></>} />
          <div className="cine-price">
            <span className="cine-chip g">প্রথম ১০০ জন</span>
            <p className="old mt-4">৳ <s>{bn(249)}</s></p>
            <p className="now">৳ {bn(199)}</p>
            <ul>
              <li>৩৬১ পৃষ্ঠার ডিজিটাল বই</li>
              <li>১,৪২৭টি টপিক-ভিত্তিক বাছাই প্রশ্ন</li>
              <li>সুপার ১০০ তালিকা ও রোডম্যাপ</li>
              <li>অনলাইন পরীক্ষা ও উত্তর দেখার সুবিধা</li>
            </ul>
            <a href={WA} target="_blank" rel="noreferrer" className="cine-btn wa w-full">হোয়াটসঅ্যাপে অর্ডার করুন</a>
            <p className="mt-3 text-xs text-[#9fb3c8]">“বই” লিখে মেসেজ দিন—পেমেন্ট ও বই পাঠানোর নিয়ম সেখানেই।</p>
          </div>
        </div>
      </section>

      <section>
        <div className="cine-w">
          <div className="cine-rv"><Scene n="০৮" title={<>সাধারণ <span className="gold">প্রশ্ন</span></>} /></div>
          <div className="cine-w cine-rv" style={{ maxWidth: 760 }}>
            {FAQS.map(([q, a]) => (
              <details key={q} className="cine-glass mb-3">
                <summary className="cursor-pointer font-semibold">{q}</summary>
                <p className="mt-2 text-sm text-[#c9d6ea]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-[#9fb3c8]">
        © ২০২৬ Farhan MCQ · farhanmcq.com · সর্বস্বত্ব সংরক্ষিত।
      </footer>

      <div className="cine-mobile-cta">
        <span>লঞ্চ অফার <b className="text-[#f4b942]">৳{bn(199)}</b></span>
        <a href={WA} target="_blank" rel="noreferrer" className="cine-btn wa sm">অর্ডার করুন</a>
      </div>

      {toast && (
        <div className="cine-toast">
          <span className="dot mr-2" /> {toast}
        </div>
      )}
    </div>
  );
}
