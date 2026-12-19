import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type {
  AiRecommendation,
  MovieSummary,
  RuntimeFilter,
  YearRangeFilter,
} from '../types/cinema';
import {
  AI_QUICK_PROMPTS,
  REGION_TONE_OPTIONS,
  RUNTIME_OPTIONS,
  YEAR_RANGE_OPTIONS,
} from '../data/moods';
import { fetchAiRecommendations } from '../lib/api';
import { RegistrationMark } from './EditorialIcons';
import { TmdbPoster } from './TmdbPoster';
import { TiltFrame } from './TiltFrame';

interface AiCuratorViewProps {
  seedPrompt: string | null;
  onConsumeSeedPrompt: () => void;
  onOpenMovie: (movie: MovieSummary) => void;
}

const MAX_PROMPT_LENGTH = 400;

export function AiCuratorView({
  seedPrompt,
  onConsumeSeedPrompt,
  onOpenMovie,
}: AiCuratorViewProps) {
  const [prompt, setPrompt] = useState('');
  const [yearRange, setYearRange] = useState<YearRangeFilter>('all');
  const [runtime, setRuntime] = useState<RuntimeFilter>('all');
  const [regionTone, setRegionTone] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadStage, setLoadStage] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AiRecommendation[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const stageTimerRef = useRef<number | null>(null);

  const runCurate = async (inputPrompt: string) => {
    const trimmed = inputPrompt.trim();
    if (!trimmed) {
      setError('กรุณาพิมพ์อารมณ์หรือเลือกคำแนะนำลัดด้านบนก่อนเริ่มคัดสรร');
      return;
    }
    if (trimmed.length > MAX_PROMPT_LENGTH) {
      setError(`ข้อความต้องยาวไม่เกิน ${MAX_PROMPT_LENGTH} ตัวอักษร`);
      return;
    }

    setLoading(true);
    setLoadStage(1);
    setError(null);
    setNotice(null);
    setHasSearched(true);

    if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
    stageTimerRef.current = window.setTimeout(() => {
      setLoadStage(2);
    }, 950);

    try {
      const res = await fetchAiRecommendations({
        prompt: trimmed,
        yearRange,
        runtime,
        regionTone,
      });
      setResults(res.recommendations);
      setNotice(res.notice ?? null);
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : 'ไม่สามารถขอคำแนะนำได้ชั่วคราว');
    } finally {
      if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!seedPrompt) return;
    const clipped = seedPrompt.slice(0, MAX_PROMPT_LENGTH);
    setPrompt(clipped);
    onConsumeSeedPrompt();
    void runCurate(clipped);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPrompt]);

  useEffect(() => {
    return () => {
      if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runCurate(prompt);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-10 pb-24 sm:px-6 lg:px-10 lg:pt-14">
      {/* Header */}
      <section className="border-b border-[var(--rule-hairline)] pb-10">
        <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-ash)] uppercase">
          <RegistrationMark className="h-3 w-3 text-[var(--accent-tungsten)]" />
          <span>AI Curator · Mood-Based Film Programming</span>
        </div>

        <h1 className="mt-4 font-thai-serif text-[clamp(2.1rem,4.5vw,3.6rem)] leading-[1.12] text-[var(--ink-bone)]">
          ผู้ช่วยจัดโปรแกรมหนัง
          <span className="ml-2.5 font-display italic font-normal text-[var(--accent-tungsten)]">
            by mood
          </span>
        </h1>

        <p className="mt-3 max-w-[60ch] text-[14.5px] leading-[1.8] text-[var(--ink-ash)]">
          บอกความรู้สึก บรรยากาศ หรือคืนที่คุณอยากดูหนัง ระบบจะให้ AI เสนอชื่อภาพยนตร์ที่เข้ากับอารมณ์
        </p>

        {/* Quick Prompt Chips */}
        <div className="mt-7 flex flex-wrap gap-2">
          {AI_QUICK_PROMPTS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setPrompt(chip.prompt);
                void runCurate(chip.prompt);
              }}
              className="min-h-[44px] border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] px-4 text-xs text-[var(--ink-bone)] transition-colors hover:border-[var(--accent-tungsten)] hover:bg-[var(--accent-tungsten-soft)]"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Prompt Desk Form (editorial archive style — NOT chat bubbles) */}
        <form onSubmit={handleSubmit} className="mt-6 border border-[var(--rule-strong)] bg-[var(--bg-charcoal)] p-5 sm:p-6">
          <label
            htmlFor="ai-mood-input"
            className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[var(--ink-ash)] uppercase"
          >
            <span>Mood Brief / อธิบายอารมณ์ของคุณ</span>
            <span
              className={
                prompt.length > MAX_PROMPT_LENGTH - 30
                  ? 'text-[var(--accent-tungsten)]'
                  : 'text-[var(--ink-ash-dim)]'
              }
            >
              {prompt.length}/{MAX_PROMPT_LENGTH}
            </span>
          </label>

          <textarea
            id="ai-mood-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={MAX_PROMPT_LENGTH}
            rows={3}
            placeholder="เช่น วันนี้อยากได้หนังเงียบๆ อบอุ่นใจ ไม่ยาวเกินสองชั่วโมง โทนสีอุ่นเหมือนนั่งร้านกาแฟตอนฝนตก..."
            className="mt-2.5 w-full resize-y border border-[var(--rule-hairline)] bg-[var(--bg-obsidian)] px-4 py-3 text-[15px] leading-relaxed text-[var(--ink-bone)] placeholder:text-[var(--ink-ash-dim)] focus:border-[var(--accent-tungsten)] focus:outline-none"
          />

          {/* Optional Constraints Row */}
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="ai-year-range"
                className="block font-mono text-[9.5px] tracking-[0.16em] text-[var(--ink-ash)] uppercase"
              >
                ช่วงปีฉาย
              </label>
              <select
                id="ai-year-range"
                value={yearRange}
                onChange={(e) => setYearRange(e.target.value as YearRangeFilter)}
                className="mt-1.5 min-h-[44px] w-full border border-[var(--rule-hairline)] bg-[var(--bg-obsidian)] px-3 text-xs text-[var(--ink-bone)] focus:border-[var(--accent-tungsten)] focus:outline-none"
              >
                {YEAR_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ai-runtime"
                className="block font-mono text-[9.5px] tracking-[0.16em] text-[var(--ink-ash)] uppercase"
              >
                ความยาวเวลา
              </label>
              <select
                id="ai-runtime"
                value={runtime}
                onChange={(e) => setRuntime(e.target.value as RuntimeFilter)}
                className="mt-1.5 min-h-[44px] w-full border border-[var(--rule-hairline)] bg-[var(--bg-obsidian)] px-3 text-xs text-[var(--ink-bone)] focus:border-[var(--accent-tungsten)] focus:outline-none"
              >
                {RUNTIME_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ai-region"
                className="block font-mono text-[9.5px] tracking-[0.16em] text-[var(--ink-ash)] uppercase"
              >
                โทนภาษา / ภูมิภาค
              </label>
              <select
                id="ai-region"
                value={regionTone}
                onChange={(e) => setRegionTone(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full border border-[var(--rule-hairline)] bg-[var(--bg-obsidian)] px-3 text-xs text-[var(--ink-bone)] focus:border-[var(--accent-tungsten)] focus:outline-none"
              >
                {REGION_TONE_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-[var(--rule-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[9.5px] tracking-[0.1em] text-[var(--ink-ash-dim)]">
              คำอธิบายประกอบคัดสรรโดย Gemini AI · ข้อมูล ภาพ และรีวิวตรวจสอบจาก TMDB
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[var(--accent-tungsten)] px-6 text-xs font-medium tracking-[0.06em] text-[var(--ink-bone)] transition-colors hover:bg-[#DC5A3F] disabled:cursor-wait disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.4} />
              <span>{loading ? 'กำลังคัดสรรโปรแกรม…' : 'ให้ AI คัดสรรหนัง'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Polite Notice Banner (Safe Mock or Fallback) */}
      {notice && !loading && (
        <div
          role="status"
          className="mt-6 border-l-2 border-[var(--accent-tungsten)] bg-[var(--accent-tungsten-soft)] px-4 py-3 text-xs text-[var(--ink-bone)]"
        >
          {notice}
        </div>
      )}

      {/* Error Banner with Retry */}
      {error && !loading && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[var(--accent-tungsten)]/60 bg-[var(--accent-tungsten-soft)] p-4">
          <div className="flex items-start gap-2.5 text-sm text-[var(--ink-bone)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-tungsten)]" strokeWidth={1.4} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void runCurate(prompt)}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--rule-strong)] px-4 font-mono text-[10px] tracking-[0.12em] uppercase hover:bg-[var(--bg-charcoal)]"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.4} />
            <span>ลองใหม่</span>
          </button>
        </div>
      )}

      {/* Two-Stage Cinematic Loading State */}
      {loading && (
        <section className="mt-10 border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] p-8 sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.16em] uppercase">
                <span
                  className={`h-2 w-2 rounded-full ${
                    loadStage === 1 ? 'animate-pulse bg-[var(--accent-tungsten)]' : 'bg-[var(--ink-bone)]'
                  }`}
                />
                <span className={loadStage === 1 ? 'text-[var(--ink-bone)]' : 'text-[var(--ink-ash)]'}>
                  01 · กำลังวิเคราะห์อารมณ์และความต้องการ…
                </span>
              </div>
              <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.16em] uppercase">
                <span
                  className={`h-2 w-2 rounded-full ${
                    loadStage === 2 ? 'animate-pulse bg-[var(--accent-tungsten)]' : 'bg-[var(--rule-strong)]'
                  }`}
                />
                <span className={loadStage === 2 ? 'text-[var(--ink-bone)]' : 'text-[var(--ink-ash-dim)]'}>
                  02 · กำลังตรวจยืนยันรายชื่อกับฐานข้อมูล TMDB…
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="grid grid-cols-[120px_1fr] gap-4 border border-[var(--rule-hairline)] p-4">
                <div className="aspect-[3/4] animate-pulse bg-[var(--bg-elevated)]" />
                <div className="space-y-3 py-1">
                  <div className="h-3 w-24 animate-pulse bg-[var(--bg-elevated)]" />
                  <div className="h-6 w-3/4 animate-pulse bg-[var(--bg-elevated)]" />
                  <div className="h-14 w-full animate-pulse bg-[var(--bg-elevated)]" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Results Grid */}
      {!loading && results.length > 0 && (
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] text-[var(--ink-ash)] uppercase">
            <span className="text-[var(--ink-bone)]">
              Curated Selection · {results.length} Films
            </span>
            <span>คำอธิบายประกอบคัดสรรโดย Gemini AI · ตรวจสอบจาก TMDB</span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {results.map((rec, idx) => (
              <motion.article
                key={rec.movie.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="ticket-notch-horizontal border border-[var(--rule-hairline)] bg-[var(--bg-charcoal)] p-4 sm:p-5"
              >
                <div className="grid grid-cols-[105px_1fr] gap-4 sm:grid-cols-[140px_1fr] sm:gap-5">
                  <button
                    type="button"
                    onClick={() => onOpenMovie(rec.movie)}
                    className="block text-left"
                    aria-label={`เปิดรายละเอียด ${rec.movie.title}`}
                  >
                    <TiltFrame maxDeg={4.5}>
                      <TmdbPoster movie={rec.movie} showCaption={false} />
                    </TiltFrame>
                  </button>

                  <div className="flex min-w-0 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] tracking-[0.14em] text-[var(--ink-ash)] uppercase">
                        <span className="text-[var(--accent-tungsten)]">
                          MATCH {rec.moodMatchScore}%
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-[var(--ink-bone)]" strokeWidth={1.5} />
                          <span>{rec.verifiedByTmdb ? 'TMDB Verified' : 'Mock Sample'}</span>
                        </span>
                      </div>

                      {/* Mood Match Progress Bar */}
                      <div className="mt-1.5 h-[3px] w-full bg-[var(--bg-elevated)]">
                        <div
                          className="h-full bg-[var(--accent-tungsten)] transition-all duration-700"
                          style={{ width: `${rec.moodMatchScore}%` }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenMovie(rec.movie)}
                        className="mt-3 block text-left"
                      >
                        <h3 className="font-display text-[26px] italic leading-[1.08] text-[var(--ink-bone)] transition-colors hover:text-[var(--accent-tungsten)] sm:text-[28px]">
                          {rec.movie.title}
                        </h3>
                        <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-[var(--ink-ash)]">
                          {rec.movie.year} · ★ {rec.movie.voteAverage > 0 ? rec.movie.voteAverage.toFixed(1) : '—'}
                        </p>
                      </button>

                      <p className="mt-2.5 text-[13.5px] leading-[1.7] text-[var(--ink-bone)]/90">
                        {rec.curatorNoteTh}
                      </p>

                      {rec.toneTagsTh.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {rec.toneTagsTh.map((tag) => (
                            <span
                              key={tag}
                              className="border border-[var(--rule-hairline)] bg-[var(--bg-obsidian)] px-2 py-0.5 font-mono text-[9.5px] text-[var(--ink-ash)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--rule-hairline)]">
                      <button
                        type="button"
                        onClick={() => onOpenMovie(rec.movie)}
                        className="inline-flex min-h-[42px] items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-bone)] uppercase transition-colors hover:text-[var(--accent-tungsten)]"
                      >
                        <span>เปิดรายละเอียด · รีวิว · ตัวอย่างหนัง</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.4} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      {/* Initial Empty State */}
      {!loading && !error && hasSearched && results.length === 0 && (
        <div className="mt-10 border border-dashed border-[var(--rule-strong)] bg-[var(--bg-charcoal)] px-6 py-12 text-center">
          <p className="font-thai-serif text-xl text-[var(--ink-bone)]">
            ไม่พบรายชื่อที่ตรงกับเงื่อนไขนี้
          </p>
          <p className="mt-2 text-xs text-[var(--ink-ash)]">
            ลองปรับคำอธิบายอารมณ์ให้กว้างขึ้น หรือเลือกช่วงปีฉายเป็น “ทุกยุคสมัย”
          </p>
        </div>
      )}
    </div>
  );
}
