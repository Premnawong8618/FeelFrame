import type {
  MoodConfig,
  MoodKey,
  PosterMotif,
  RuntimeFilter,
  SortFilter,
  YearRangeFilter,
} from '../types/cinema';

export const MOOD_CONFIG: Record<MoodKey, MoodConfig> = {
  warm: {
    key: 'warm',
    code: '01',
    labelTh: 'อบอุ่นใจ',
    labelEn: 'Warmth & Solace',
    descriptionTh: 'จังหวะละเมียดละไม เยียวยาใจหลังวันที่เหน็ดเหนื่อยด้วยแสงอ่อนๆ และมิตรภาพธรรมดา',
  },
  laughter: {
    key: 'laughter',
    code: '02',
    labelTh: 'ขำคลายเครียด',
    labelEn: 'Wit & Levity',
    descriptionTh: 'อารมณ์ขันมีชั้นเชิง จังหวะตัดต่อเฉียบคม และการเล่าเรื่องขี้เล่นที่ช่วยคลายความตึง',
  },
  moving: {
    key: 'moving',
    code: '03',
    labelTh: 'ซึ้งเคล้าน้ำตา',
    labelEn: 'Tender Melancholy',
    descriptionTh: 'ความรู้สึกค้างคาที่งดงาม พูดถึงเวลาที่ผ่านพ้น ความทรงจำ และการจากลาอย่างอ่อนโยน',
  },
  thrill: {
    key: 'thrill',
    code: '04',
    labelTh: 'ลุ้นระทึก',
    labelEn: 'Taut Suspense',
    descriptionTh: 'บรรยากาศกดดัน เงื่อนงำที่ค่อยๆ คลี่คลาย และความแม่นยำของมุมกล้องที่ตรึงสายตา',
  },
  inspire: {
    key: 'inspire',
    code: '05',
    labelTh: 'ปลุกไฟ',
    labelEn: 'Creative Spark',
    descriptionTh: 'แรงผลักดันของการสร้างสรรค์ ความกล้าตั้งคำถาม และการตามหาเสียงของตัวเอง',
  },
};

export const MOOD_ORDER: MoodKey[] = ['warm', 'laughter', 'moving', 'thrill', 'inspire'];

export const YEAR_RANGE_OPTIONS: { key: YearRangeFilter; label: string }[] = [
  { key: 'all', label: 'ทุกยุคสมัย' },
  { key: '2020s', label: '2020–ปัจจุบัน' },
  { key: '2010s', label: '2010–2019' },
  { key: '2000s', label: '2000–2009' },
  { key: '1990s', label: '1990–1999' },
  { key: 'classic', label: 'ก่อนปี 1990 (คลาสสิก)' },
];

export const RUNTIME_OPTIONS: { key: RuntimeFilter; label: string }[] = [
  { key: 'all', label: 'ทุกความยาว' },
  { key: 'short', label: '≤ 90 นาที' },
  { key: 'medium', label: '91–120 นาที' },
  { key: 'long', label: '> 120 นาที' },
];

export const SORT_OPTIONS: { key: SortFilter; label: string }[] = [
  { key: 'popular', label: 'ยอดนิยม' },
  { key: 'rating', label: 'คะแนนสูงสุด' },
  { key: 'newest', label: 'ใหม่ล่าสุด' },
];

export const AI_QUICK_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: 'ฝนตกฮีลใจ',
    prompt: 'คืนฝนตกอยากดูหนังอบอุ่นฮีลใจ จังหวะช้าๆ ไม่ดราม่าหนักจนเครียด',
  },
  {
    label: 'ศุกร์ขำกับเพื่อน',
    prompt: 'ดูกับเพื่อนคืนวันศุกร์ ขอหนังตลกมีชั้นเชิง จังหวะสนุกดูเพลิน',
  },
  {
    label: 'หักมุมลุ้นระทึก',
    prompt: 'อยากได้หนังลุ้นระทึก สืบสวนหรือหักมุมฉลาดๆ ที่เดาตอนจบไม่ถูก',
  },
  {
    label: 'หมดไฟปลุกแรงบันดาลใจ',
    prompt: 'ช่วงนี้หมดไฟทำงาน อยากได้หนังสร้างแรงบันดาลใจหรือเรื่องราวดนตรี/ศิลปะ',
  },
  {
    label: 'ซึ้งคิดถึงคนเก่า',
    prompt: 'อยากดูหนังรักซึ้งๆ ละเมียดละไม เกี่ยวกับความทรงจำและช่วงเวลาที่ผ่านพ้น',
  },
];

export const REGION_TONE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'ไม่จำกัดภูมิภาค' },
  { value: 'Asian cinema (Japanese, Korean, Thai, Hong Kong, Taiwanese)', label: 'ภาพยนตร์เอเชีย' },
  { value: 'European art-house or indie cinema', label: 'ภาพยนตร์ยุโรป / อินดี้' },
  { value: 'English-language Hollywood or independent cinema', label: 'ภาพยนตร์ภาษาอังกฤษ' },
  { value: 'Animated feature films', label: 'แอนิเมชัน' },
];

export const POSTER_PALETTES: { start: string; end: string }[] = [
  { start: '#2C2320', end: '#A94F39' },
  { start: '#233025', end: '#8B7D55' },
  { start: '#4A1F18', end: '#B88438' },
  { start: '#232829', end: '#8E7963' },
  { start: '#4B2129', end: '#C28A6D' },
  { start: '#1E2A26', end: '#B9783E' },
  { start: '#2E1E14', end: '#C1924E' },
  { start: '#1C231F', end: '#6D7A62' },
];

export const POSTER_MOTIFS: PosterMotif[] = [
  'aperture',
  'blinds',
  'spotlight',
  'monolith',
  'waves',
  'split-frame',
  'grid-echo',
  'eclipse',
];

export function inferMoodFromGenreIds(genreIds: number[]): MoodKey {
  if (genreIds.includes(53) || genreIds.includes(9648) || genreIds.includes(80)) return 'thrill';
  if (genreIds.includes(35) && !genreIds.includes(18)) return 'laughter';
  if (genreIds.includes(16) || genreIds.includes(10751)) return 'warm';
  if (genreIds.includes(10402) || genreIds.includes(36)) return 'inspire';
  if (genreIds.includes(10749) || genreIds.includes(18)) return 'moving';
  return 'warm';
}
