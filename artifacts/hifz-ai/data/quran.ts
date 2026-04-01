export interface Ayah {
  number: number;
  text: string;
  words: string[];
  surahNumber: number;
  surahName: string;
  ayahInSurah: number;
}

export interface QuranPage {
  pageNumber: number;
  juzNumber: number;
  ayahs: Ayah[];
}

export const JUZ_INFO: Record<number, { startPage: number; name: string }> = {
  1: { startPage: 1, name: "Alif-Lam-Meem" },
  2: { startPage: 22, name: "Sayaqool" },
  3: { startPage: 42, name: "Tilka'r-Rusul" },
  4: { startPage: 62, name: "Lan Tanaloo" },
  5: { startPage: 82, name: "Wal Mohsanat" },
  6: { startPage: 102, name: "La Yuhibbullah" },
  7: { startPage: 121, name: "Wa Iza Samiu" },
  8: { startPage: 142, name: "Wa Lau Annana" },
  9: { startPage: 162, name: "Qalal Malao" },
  10: { startPage: 182, name: "Wa Aalamu" },
  11: { startPage: 202, name: "Yatazeroon" },
  12: { startPage: 222, name: "Wa Mamin Dabbah" },
  13: { startPage: 242, name: "Wa Ma Ubrioo" },
  14: { startPage: 262, name: "Rubama" },
  15: { startPage: 282, name: "Subhanallazi" },
  16: { startPage: 302, name: "Qal Alam" },
  17: { startPage: 322, name: "Iqtaraba" },
  18: { startPage: 342, name: "Qad Aflaha" },
  19: { startPage: 362, name: "Wa Qalallazina" },
  20: { startPage: 382, name: "Amman Khalaqa" },
  21: { startPage: 402, name: "Utlu Ma Oohi" },
  22: { startPage: 422, name: "Wa Manyaqnut" },
  23: { startPage: 442, name: "Wa Mali" },
  24: { startPage: 462, name: "Faman Azlam" },
  25: { startPage: 482, name: "Elahe Yoraddo" },
  26: { startPage: 502, name: "Ha Meem" },
  27: { startPage: 522, name: "Qala Fama Khatbukum" },
  28: { startPage: 542, name: "Qad Sami Allah" },
  29: { startPage: 562, name: "Tabarakallazi" },
  30: { startPage: 582, name: "Amma" },
};

export const SURAH_INFO: Record<number, { name: string; arabicName: string; totalAyahs: number }> = {
  1: { name: "Al-Fatihah", arabicName: "الفاتحة", totalAyahs: 7 },
  2: { name: "Al-Baqarah", arabicName: "البقرة", totalAyahs: 286 },
  112: { name: "Al-Ikhlas", arabicName: "الإخلاص", totalAyahs: 4 },
  113: { name: "Al-Falaq", arabicName: "الفلق", totalAyahs: 5 },
  114: { name: "An-Nas", arabicName: "الناس", totalAyahs: 6 },
};

export const SAMPLE_PAGES: Record<number, QuranPage> = {
  1: {
    pageNumber: 1,
    juzNumber: 1,
    ayahs: [
      {
        number: 1,
        text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        words: ["بِسْمِ", "اللَّهِ", "الرَّحْمَٰنِ", "الرَّحِيمِ"],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 1,
      },
      {
        number: 2,
        text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
        words: ["الْحَمْدُ", "لِلَّهِ", "رَبِّ", "الْعَالَمِينَ"],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 2,
      },
      {
        number: 3,
        text: "الرَّحْمَٰنِ الرَّحِيمِ",
        words: ["الرَّحْمَٰنِ", "الرَّحِيمِ"],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 3,
      },
      {
        number: 4,
        text: "مَالِكِ يَوْمِ الدِّينِ",
        words: ["مَالِكِ", "يَوْمِ", "الدِّينِ"],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 4,
      },
      {
        number: 5,
        text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
        words: ["إِيَّاكَ", "نَعْبُدُ", "وَإِيَّاكَ", "نَسْتَعِينُ"],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 5,
      },
      {
        number: 6,
        text: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
        words: ["اهْدِنَا", "الصِّرَاطَ", "الْمُسْتَقِيمَ"],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 6,
      },
      {
        number: 7,
        text: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
        words: [
          "صِرَاطَ",
          "الَّذِينَ",
          "أَنْعَمْتَ",
          "عَلَيْهِمْ",
          "غَيْرِ",
          "الْمَغْضُوبِ",
          "عَلَيْهِمْ",
          "وَلَا",
          "الضَّالِّينَ",
        ],
        surahNumber: 1,
        surahName: "Al-Fatihah",
        ayahInSurah: 7,
      },
    ],
  },
  582: {
    pageNumber: 582,
    juzNumber: 30,
    ayahs: [
      {
        number: 1,
        text: "عَمَّ يَتَسَاءَلُونَ",
        words: ["عَمَّ", "يَتَسَاءَلُونَ"],
        surahNumber: 78,
        surahName: "An-Naba",
        ayahInSurah: 1,
      },
      {
        number: 2,
        text: "عَنِ النَّبَإِ الْعَظِيمِ",
        words: ["عَنِ", "النَّبَإِ", "الْعَظِيمِ"],
        surahNumber: 78,
        surahName: "An-Naba",
        ayahInSurah: 2,
      },
      {
        number: 3,
        text: "الَّذِي هُمْ فِيهِ مُخْتَلِفُونَ",
        words: ["الَّذِي", "هُمْ", "فِيهِ", "مُخْتَلِفُونَ"],
        surahNumber: 78,
        surahName: "An-Naba",
        ayahInSurah: 3,
      },
    ],
  },
};

export function getPageForJuz(juzNumber: number): number[] {
  const start = JUZ_INFO[juzNumber]?.startPage ?? (juzNumber - 1) * 20 + 1;
  const pages: number[] = [];
  for (let i = 0; i < 20; i++) {
    pages.push(start + i);
  }
  return pages;
}

export function getJuzForPage(pageNumber: number): number {
  for (let juz = 30; juz >= 1; juz--) {
    if (pageNumber >= (JUZ_INFO[juz]?.startPage ?? (juz - 1) * 20 + 1)) {
      return juz;
    }
  }
  return 1;
}

export function getPageContent(pageNumber: number): QuranPage {
  if (SAMPLE_PAGES[pageNumber]) return SAMPLE_PAGES[pageNumber];
  return {
    pageNumber,
    juzNumber: getJuzForPage(pageNumber),
    ayahs: [
      {
        number: 1,
        text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        words: ["بِسْمِ", "اللَّهِ", "الرَّحْمَٰنِ", "الرَّحِيمِ"],
        surahNumber: 1,
        surahName: "Page " + pageNumber,
        ayahInSurah: 1,
      },
      {
        number: 2,
        text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
        words: ["الْحَمْدُ", "لِلَّهِ", "رَبِّ", "الْعَالَمِينَ"],
        surahNumber: 1,
        surahName: "Page " + pageNumber,
        ayahInSurah: 2,
      },
      {
        number: 3,
        text: "الرَّحْمَٰنِ الرَّحِيمِ مَالِكِ يَوْمِ الدِّينِ",
        words: ["الرَّحْمَٰنِ", "الرَّحِيمِ", "مَالِكِ", "يَوْمِ", "الدِّينِ"],
        surahNumber: 1,
        surahName: "Page " + pageNumber,
        ayahInSurah: 3,
      },
    ],
  };
}

export const RECITERS = [
  { id: "mishary", name: "Mishary Rashid Alafasy", arabicName: "مشاري راشد العفاسي" },
  { id: "sudais", name: "Abdul Rahman Al-Sudais", arabicName: "عبدالرحمن السديس" },
  { id: "minshawi", name: "Mohamed Siddiq El-Minshawi", arabicName: "محمد صديق المنشاوي" },
  { id: "husary", name: "Mahmoud Khalil Al-Husary", arabicName: "محمود خليل الحصري" },
  { id: "ghamdi", name: "Saad Al-Ghamdi", arabicName: "سعد الغامدي" },
  { id: "ajamy", name: "Ahmad Al-Ajamy", arabicName: "أحمد العجمي" },
];
