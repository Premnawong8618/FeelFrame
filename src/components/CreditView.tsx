import { RegistrationMark } from './EditorialIcons';
import { TmdbWordmark } from './TmdbWordmark';

/**
 * หน้า Credit — แสดงเฉพาะเครดิตแหล่งข้อมูล เครื่องมือ ฟอนต์ และไลบรารีที่ใช้ในโปรเจกต์
 */
export function CreditView() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 pb-24 sm:px-6 lg:px-10 lg:pt-14">
      <header className="border-b border-[var(--rule-hairline)] pb-8">
        <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-ash)] uppercase">
          <RegistrationMark className="h-3 w-3 text-[var(--accent-tungsten)]" />
          <span>Credit · Attribution</span>
        </div>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,5.4vw,4.5rem)] italic leading-[1.02] text-[var(--ink-bone)]">
          Credit
          <span className="ml-3 font-thai-serif not-italic text-[clamp(1.5rem,2.8vw,2.3rem)] text-[var(--ink-ash)]">
            เครดิต
          </span>
        </h1>
      </header>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {/* 01 TMDB */}
        <section className="border border-[var(--rule-strong)] bg-[var(--bg-charcoal)] p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
              01 · Film Data &amp; Media API
            </span>
            <TmdbWordmark className="h-4 text-[var(--ink-bone)]" />
          </div>
          <h2 className="mt-3 font-thai-serif text-xl text-[var(--ink-bone)]">
            The Movie Database (TMDB)
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-ash)]">
            ข้อมูลภาพยนตร์ โปสเตอร์ ภาพแบ็กดรอป ตัวอย่างทางการ และรีวิวผู้ชม
          </p>
          <p className="mt-3 border-t border-[var(--rule-hairline)] pt-3 font-mono text-[10.5px] leading-relaxed text-[var(--ink-bone)]">
            “68313874 เปรมณวงศ์ จันทร์เทศ”
          </p>
        </section>

        {/* 02 JustWatch */}
        <section className="border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] p-6">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
            02 · Watch Providers Data
          </span>
          <h2 className="mt-3 font-thai-serif text-xl text-[var(--ink-bone)]">
            JustWatch
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-ash)]">
            ข้อมูลช่องทางสตรีมมิง การเช่า และการซื้อภาพยนตร์ในภูมิภาคประเทศไทย (ผ่าน TMDB API)
          </p>
        </section>

        {/* 03 Gemini AI */}
        <section className="border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] p-6">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
            03 · AI Recommendation
          </span>
          <h2 className="mt-3 font-thai-serif text-xl text-[var(--ink-bone)]">
            Google Gemini API
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-ash)]">
            ระบบวิเคราะห์ความรู้สึกและคำอธิบายประกอบการคัดสรรภาพยนตร์ในหน้า AI Curator
          </p>
        </section>

        {/* 04 Typography */}
        <section className="border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] p-6">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
            04 · Typography
          </span>
          <h2 className="mt-3 font-thai-serif text-xl text-[var(--ink-bone)]">
            Google Fonts
          </h2>
          <p className="mt-2.5 font-mono text-xs leading-relaxed text-[var(--ink-ash)]">
            Instrument Serif · Noto Serif Thai · IBM Plex Sans Thai · IBM Plex Mono
          </p>
        </section>

        {/* 05 Open-Source Stack */}
        <section className="border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] p-6 md:col-span-2">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[var(--accent-tungsten)] uppercase">
            05 · Open-Source Stack &amp; Libraries
          </span>
          <h2 className="mt-3 font-thai-serif text-xl text-[var(--ink-bone)]">
            เทคโนโลยีและไลบรารีโอเพนซอร์ส
          </h2>
          <p className="mt-2.5 font-mono text-xs leading-relaxed text-[var(--ink-ash)]">
            React · Vite · TypeScript · Tailwind CSS · Framer Motion · Lenis · Lucide Icons
          </p>
        </section>
      </div>
    </div>
  );
}
