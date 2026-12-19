import type { MoodKey, TmdbMovieDetail, TmdbMovieSummary } from './tmdb.js';

interface MockEntry extends TmdbMovieDetail {
  moods: MoodKey[];
}

/**
 * Safe Mock Mode dataset (ทั้งหมดเป็นภาพยนตร์ปี 2000 ขึ้นไปเท่านั้น)
 * ใช้เฉพาะเมื่อยังไม่ได้ตั้งค่า TMDB_API_KEY / TMDB_READ_ACCESS_TOKEN ในเครื่อง
 * โดยตั้ง posterPath: null เพื่อให้ UI แสดง <ProceduralPoster /> Fallback อย่างงดงาม
 */
const MOCK_ENTRIES: MockEntry[] = [
  {
    id: 194,
    title: 'Amélie',
    originalTitle: 'Le Fabuleux Destin d’Amélie Poulain',
    releaseDate: '2001-04-25',
    year: 2001,
    overview:
      'หญิงสาวช่างสังเกตในย่านมงมาร์ตตัดสินใจเติมความสุขเล็กๆ ให้กับผู้คนรอบข้างด้วยวิธีน่ารักที่เธอคิดขึ้นเอง ท่ามกลางกรุงปารีสโทนสีอุ่น',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.9,
    voteCount: 11200,
    genreIds: [35, 10749],
    originalLanguage: 'fr',
    runtime: 122,
    tagline: 'One person can change your life forever.',
    genres: [
      { id: 35, name: 'ตลก' },
      { id: 10749, name: 'โรแมนติก' },
    ],
    director: 'Jean-Pierre Jeunet',
    cast: [
      { name: 'Audrey Tautou', character: 'Amélie Poulain' },
      { name: 'Mathieu Kassovitz', character: 'Nino Quincampoix' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['warm', 'laughter'],
  },
  {
    id: 843,
    title: 'In the Mood for Love',
    originalTitle: '花樣年華',
    releaseDate: '2000-09-29',
    year: 2000,
    overview:
      'ปี 1962 ในฮ่องกง เพื่อนบ้านสองคนที่เพิ่งย้ายเข้ามาใกล้กันค่อยๆ พบว่าคู่ครองของตนต่างมีความสัมพันธ์ลับ ทิ้งไว้เพียงความรู้สึกละเมียดละไมที่ไม่อาจเอ่ยปาก',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.1,
    voteCount: 2800,
    genreIds: [18, 10749],
    originalLanguage: 'cn',
    runtime: 98,
    tagline: 'Feel the heat, keep the feeling burning.',
    genres: [
      { id: 18, name: 'ดราม่า' },
      { id: 10749, name: 'โรแมนติก' },
    ],
    director: 'Wong Kar-wai',
    cast: [
      { name: 'Tony Leung Chiu-wai', character: 'Chow Mo-wan' },
      { name: 'Maggie Cheung', character: 'Su Li-zhen' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['moving', 'warm'],
  },
  {
    id: 120467,
    title: 'The Grand Budapest Hotel',
    originalTitle: 'The Grand Budapest Hotel',
    releaseDate: '2014-02-26',
    year: 2014,
    overview:
      'ผู้จัดการโรงแรมสุดเนี้ยบและเด็กยกกระเป๋าคู่ใจต้องพัวพันกับคดีมรดกภาพเขียนหายากและการหลบหนีสุดป่วนทั่วทวีปยุโรปจำลอง',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.0,
    voteCount: 14600,
    genreIds: [35, 18],
    originalLanguage: 'en',
    runtime: 99,
    tagline: 'A perfect holiday without leaving home.',
    genres: [
      { id: 35, name: 'ตลก' },
      { id: 18, name: 'ดราม่า' },
    ],
    director: 'Wes Anderson',
    cast: [
      { name: 'Ralph Fiennes', character: 'Monsieur Gustave H.' },
      { name: 'Tony Revolori', character: 'Zero Moustafa' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['laughter', 'warm'],
  },
  {
    id: 496243,
    title: 'Parasite',
    originalTitle: '기생충',
    releaseDate: '2019-05-30',
    year: 2019,
    overview:
      'ครอบครัวหนึ่งค่อยๆ แทรกซึมเข้าไปทำงานในบ้านหรูของมหาเศรษฐี ก่อนที่ความลับใต้ชั้นล่างของบ้านจะพลิกชีวิตทุกคนไปตลอดกาล',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.5,
    voteCount: 18100,
    genreIds: [35, 53, 18],
    originalLanguage: 'ko',
    runtime: 132,
    tagline: 'Act like you own the place.',
    genres: [
      { id: 53, name: 'ระทึกขวัญ' },
      { id: 35, name: 'ตลก' },
      { id: 18, name: 'ดราม่า' },
    ],
    director: 'Bong Joon-ho',
    cast: [
      { name: 'Song Kang-ho', character: 'Kim Ki-taek' },
      { name: 'Choi Woo-shik', character: 'Kim Ki-woo' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['thrill', 'laughter'],
  },
  {
    id: 244786,
    title: 'Whiplash',
    originalTitle: 'Whiplash',
    releaseDate: '2014-10-10',
    year: 2014,
    overview:
      'มือกลองแจ๊ซดาวรุ่งต้องเผชิญกับอาจารย์ผู้เข้มงวดที่สุดในสถาบันดนตรี เพื่อพิสูจน์ว่าเขาจะก้าวข้ามขีดจำกัดของตัวเองไปได้ไกลแค่ไหน',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.4,
    voteCount: 14900,
    genreIds: [18, 10402],
    originalLanguage: 'en',
    runtime: 107,
    tagline: 'The road to greatness can take you to the edge.',
    genres: [
      { id: 18, name: 'ดราม่า' },
      { id: 10402, name: 'ดนตรี' },
    ],
    director: 'Damien Chazelle',
    cast: [
      { name: 'Miles Teller', character: 'Andrew Neiman' },
      { name: 'J.K. Simmons', character: 'Terence Fletcher' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['inspire', 'thrill'],
  },
  {
    id: 666277,
    title: 'Past Lives',
    originalTitle: 'Past Lives',
    releaseDate: '2023-06-02',
    year: 2023,
    overview:
      'เพื่อนวัยเด็กที่แยกย้ายกันไปคนละทวีปได้กลับมาพบกันอีกครั้งในนิวยอร์กเป็นเวลาหนึ่งสัปดาห์ เพื่อทบทวนโชคชะตาและความเป็นไปได้ของชีวิต',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.8,
    voteCount: 1700,
    genreIds: [18, 10749],
    originalLanguage: 'en',
    runtime: 106,
    tagline: 'What if this is a past life as well?',
    genres: [
      { id: 18, name: 'ดราม่า' },
      { id: 10749, name: 'โรแมนติก' },
    ],
    director: 'Celine Song',
    cast: [
      { name: 'Greta Lee', character: 'Nora' },
      { name: 'Teo Yoo', character: 'Hae Sung' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['moving', 'warm'],
  },
  {
    id: 370755,
    title: 'Paterson',
    originalTitle: 'Paterson',
    releaseDate: '2016-11-17',
    year: 2016,
    overview:
      'หนึ่งสัปดาห์อันเงียบสงบของคนขับรถเมล์ผู้เขียนบทกวีใส่สมุดเล่มเล็กๆ ระหว่างรอเวลาเข้ากะในเมืองเล็กๆ ที่เรียบง่าย',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.1,
    voteCount: 1650,
    genreIds: [18, 35],
    originalLanguage: 'en',
    runtime: 118,
    tagline: 'A quiet poetry of everyday life.',
    genres: [
      { id: 18, name: 'ดราม่า' },
      { id: 35, name: 'ตลก' },
    ],
    director: 'Jim Jarmusch',
    cast: [
      { name: 'Adam Driver', character: 'Paterson' },
      { name: 'Golshifteh Farahani', character: 'Laura' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['warm', 'inspire'],
  },
  {
    id: 508442,
    title: 'Soul',
    originalTitle: 'Soul',
    releaseDate: '2020-12-25',
    year: 2020,
    overview:
      'ครูสอนดนตรีแจ๊ซผู้ฝันอยากขึ้นเวทีใหญ่ได้ออกเดินทางค้นพบความหมายที่แท้จริงของการมีชีวิตอยู่ผ่านรายละเอียดธรรมดาๆ รอบตัว',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.1,
    voteCount: 10300,
    genreIds: [16, 10751, 35],
    originalLanguage: 'en',
    runtime: 100,
    tagline: 'Is all this living really worth dying for?',
    genres: [
      { id: 16, name: 'แอนิเมชัน' },
      { id: 10751, name: 'ครอบครัว' },
      { id: 10402, name: 'ดนตรี' },
    ],
    director: 'Pete Docter',
    cast: [
      { name: 'Jamie Foxx', character: 'Joe Gardner (voice)' },
      { name: 'Tina Fey', character: '22 (voice)' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['warm', 'inspire'],
  },
  {
    id: 546554,
    title: 'Knives Out',
    originalTitle: 'Knives Out',
    releaseDate: '2019-11-27',
    year: 2019,
    overview:
      'นักสืบเอกชนได้รับว่าจ้างให้คลี่คลายปริศนาการเสียชีวิตของนักเขียนนิยายสืบสวนชื่อดัง ท่ามกลางสมาชิกครอบครัวที่ต่างมีแรงจูงใจซ่อนเร้น',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.8,
    voteCount: 12200,
    genreIds: [35, 80, 9648],
    originalLanguage: 'en',
    runtime: 130,
    tagline: 'Hell, any of them could have done it.',
    genres: [
      { id: 9648, name: 'ลึกลับ' },
      { id: 80, name: 'อาชญากรรม' },
      { id: 35, name: 'ตลก' },
    ],
    director: 'Rian Johnson',
    cast: [
      { name: 'Daniel Craig', character: 'Benoit Blanc' },
      { name: 'Ana de Armas', character: 'Marta Cabrera' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['thrill', 'laughter'],
  },
  {
    id: 346648,
    title: 'Paddington 2',
    originalTitle: 'Paddington 2',
    releaseDate: '2017-11-09',
    year: 2017,
    overview:
      'เจ้าหมีแพดดิงตันพยายามเก็บเงินซื้อหนังสือป๊อปอัปหายากเป็นของขวัญวันเกิดคุณป้า แต่กลับถูกใส่ร้ายในคดีโจรกรรมจนต้องพิสูจน์ความบริสุทธิ์',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.5,
    voteCount: 2400,
    genreIds: [10751, 35],
    originalLanguage: 'en',
    runtime: 103,
    tagline: 'Big adventure, bigger heart.',
    genres: [
      { id: 10751, name: 'ครอบครัว' },
      { id: 35, name: 'ตลก' },
    ],
    director: 'Paul King',
    cast: [
      { name: 'Ben Whishaw', character: 'Paddington (voice)' },
      { name: 'Hugh Grant', character: 'Phoenix Buchanan' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['warm', 'laughter'],
  },
  {
    id: 329865,
    title: 'Arrival',
    originalTitle: 'Arrival',
    releaseDate: '2016-11-10',
    year: 2016,
    overview:
      'นักภาษาศาสตร์ถูกเชิญตัวให้ถอดรหัสภาษาของยานต่างดาวสิบสองลำที่ลงจอดทั่วโลก ก่อนที่ความเข้าใจผิดจะนำไปสู่ความขัดแย้งระดับสากล',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.6,
    voteCount: 17500,
    genreIds: [18, 9648, 878],
    originalLanguage: 'en',
    runtime: 116,
    tagline: 'Why are they here?',
    genres: [
      { id: 18, name: 'ดราม่า' },
      { id: 9648, name: 'ลึกลับ' },
    ],
    director: 'Denis Villeneuve',
    cast: [
      { name: 'Amy Adams', character: 'Louise Banks' },
      { name: 'Jeremy Renner', character: 'Ian Donnelly' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['moving', 'thrill'],
  },
  {
    id: 129,
    title: 'Spirited Away',
    originalTitle: '千と千尋の神隠し',
    releaseDate: '2001-07-20',
    year: 2001,
    overview:
      'เด็กหญิงวัยสิบขวบพลัดหลงเข้าสู่โลกแห่งวิญญาณและต้องทำงานในโรงอาบน้ำเพื่อช่วยพ่อแม่ให้กลับคืนสู่ร่างเดิม',
    overviewFallbackEn: false,
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.5,
    voteCount: 16200,
    genreIds: [16, 10751, 14],
    originalLanguage: 'ja',
    runtime: 125,
    tagline: 'Nothing that happens is ever forgotten.',
    genres: [
      { id: 16, name: 'แอนิเมชัน' },
      { id: 10751, name: 'ครอบครัว' },
    ],
    director: 'Hayao Miyazaki',
    cast: [
      { name: 'Rumi Hiiragi', character: 'Chihiro Ogino (voice)' },
      { name: 'Miyu Irino', character: 'Haku (voice)' },
    ],
    trailer: null,
    reviews: [],
    watchProviders: null,
    moods: ['warm', 'moving'],
  },
];

export function getMockMovies(filters: {
  mood?: MoodKey | 'all';
  yearRange?: 'all' | '2020s' | '2010s' | '2000s' | '1990s' | 'classic';
  runtime?: 'all' | 'short' | 'medium' | 'long';
  q?: string;
  sort?: 'popular' | 'rating' | 'newest';
}): TmdbMovieSummary[] {
  let list = [...MOCK_ENTRIES];
  if (filters.mood && filters.mood !== 'all') {
    list = list.filter((m) => m.moods.includes(filters.mood as MoodKey));
  }
  if (filters.yearRange === 'classic') {
    list = list.filter((m) => m.year < 1990);
  } else if (filters.yearRange === '1990s') {
    list = list.filter((m) => m.year >= 1990 && m.year <= 1999);
  } else if (filters.yearRange === '2000s') {
    list = list.filter((m) => m.year >= 2000 && m.year <= 2009);
  } else if (filters.yearRange === '2010s') {
    list = list.filter((m) => m.year >= 2010 && m.year <= 2019);
  } else if (filters.yearRange === '2020s') {
    list = list.filter((m) => m.year >= 2020);
  }
  if (filters.runtime === 'short') {
    list = list.filter((m) => (m.runtime ?? 0) <= 90);
  } else if (filters.runtime === 'medium') {
    list = list.filter((m) => (m.runtime ?? 0) > 90 && (m.runtime ?? 0) <= 120);
  } else if (filters.runtime === 'long') {
    list = list.filter((m) => (m.runtime ?? 0) > 120);
  }
  if (filters.q) {
    const lower = filters.q.toLowerCase();
    list = list.filter(
      (m) =>
        m.title.toLowerCase().includes(lower) ||
        m.originalTitle.toLowerCase().includes(lower) ||
        m.director.toLowerCase().includes(lower)
    );
  }
  if (filters.sort === 'rating') {
    list.sort((a, b) => b.voteAverage - a.voteAverage);
  } else if (filters.sort === 'newest') {
    list.sort((a, b) => b.year - a.year);
  } else {
    list.sort((a, b) => b.voteCount - a.voteCount);
  }

  return list.map(({ moods: _m, runtime: _r, tagline: _t, genres: _g, director: _d, cast: _c, trailer: _tr, reviews: _rv, watchProviders: _wp, ...summary }) => summary);
}

export function getMockMovieDetail(id: number): TmdbMovieDetail | null {
  const found = MOCK_ENTRIES.find((m) => m.id === id);
  if (!found) return null;
  const { moods: _m, ...detail } = found;
  return detail;
}
