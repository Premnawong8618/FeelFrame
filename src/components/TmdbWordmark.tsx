/**
 * โลโก้ TMDB ชั่วคราวในรูปแบบ SVG Wordmark
 * หมายเหตุสำคัญ: ก่อนนำไปเผยแพร่จริง โปรดดาวน์โหลดโลโก้ทางการจาก
 * TMDB Brand Guidelines (https://www.themoviedb.org/about/logos-attribution)
 * มาแทนที่ SVG ชั่วคราวนี้เพื่อให้ถูกต้องตามข้อกำหนดของ TMDB อย่างสมบูรณ์
 */
export function TmdbWordmark({ className = 'h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 20"
      fill="none"
      role="img"
      aria-label="TMDB"
      className={className}
    >
      <rect x="0.75" y="1.5" width="22" height="17" rx="8.5" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="8" cy="10" r="2.2" fill="currentColor" />
      <circle cx="15.5" cy="10" r="2.2" fill="#C84B31" />
      <text
        x="30"
        y="14.5"
        fill="currentColor"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="12"
        fontWeight="500"
        letterSpacing="2.4"
      >
        TMDB
      </text>
    </svg>
  );
}
