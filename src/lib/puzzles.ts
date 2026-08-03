// Puzzle data for TTS Master.
// Each level has a list of entries (answer + clue). The crossword grid is
// generated automatically by the layout engine in `crossword.ts`.

export type LevelId = "level1" | "level2" | "level3" | "level4" | "daily";

export interface RawEntry {
  answer: string; // uppercase, no spaces
  clue: string;
}

export interface LevelConfig {
  id: LevelId;
  order: number;
  name: string;
  emoji: string;
  subtitle: string;
  theme: string;
  color: string; // tailwind gradient classes
  ring: string;
  questionCount: number;
  timer: number; // seconds, 0 = no timer
  basePoints: number; // points per correct word
  entries: RawEntry[];
}

export const LEVELS: LevelConfig[] = [
  {
    id: "level1",
    order: 1,
    name: "Pemula",
    emoji: "🌱",
    subtitle: "Level 1 – Kata Mudah",
    theme: "Pengetahuan Umum",
    color: "from-green-400 to-emerald-500",
    ring: "ring-emerald-300",
    questionCount: 5,
    timer: 0,
    basePoints: 100,
    entries: [
      { answer: "APEL", clue: "Buah berwarna merah, kesukaan Snow White" },
      { answer: "KUCING", clue: "Hewan peliharaan yang suka mengeong" },
      { answer: "PELANGI", clue: "Muncul di langit setelah hujan, punya 7 warna" },
      { answer: "MATAHARI", clue: "Bintang yang menyinari bumi di siang hari" },
      { answer: "SEPEDA", clue: "Kendaraan roda dua yang dikayuh" },
    ],
  },
  {
    id: "level2",
    order: 2,
    name: "Menengah",
    emoji: "📚",
    subtitle: "Level 2 – Kata Lebih Panjang",
    theme: "Sekolah & Sains",
    color: "from-amber-400 to-yellow-500",
    ring: "ring-amber-300",
    questionCount: 8,
    timer: 0,
    basePoints: 150,
    entries: [
      { answer: "PENGGARIS", clue: "Alat untuk mengukur dan membuat garis lurus" },
      { answer: "MIKROSKOP", clue: "Alat untuk melihat benda yang sangat kecil" },
      { answer: "GRAVITASI", clue: "Gaya tarik bumi yang membuat benda jatuh" },
      { answer: "FOTOSINTESIS", clue: "Proses tumbuhan membuat makanan dengan cahaya" },
      { answer: "PERPUSTAKAAN", clue: "Tempat meminjam dan membaca buku di sekolah" },
      { answer: "MAGNET", clue: "Benda yang bisa menarik logam besi" },
      { answer: "OKSIGEN", clue: "Gas yang kita hirup untuk bernapas" },
      { answer: "KALKULATOR", clue: "Alat elektronik untuk berhitung" },
    ],
  },
  {
    id: "level3",
    order: 3,
    name: "Ahli",
    emoji: "🧠",
    subtitle: "Level 3 – Soal Lebih Sulit",
    theme: "Sejarah, Geografi & Teknologi",
    color: "from-orange-400 to-red-500",
    ring: "ring-orange-300",
    questionCount: 10,
    timer: 0,
    basePoints: 200,
    entries: [
      { answer: "PROKLAMASI", clue: "Pernyataan kemerdekaan Indonesia tahun 1945" },
      { answer: "KHATULISTIWA", clue: "Garis imajiner yang membagi bumi jadi dua bagian" },
      { answer: "ALGORITMA", clue: "Langkah-langkah logis untuk menyelesaikan masalah" },
      { answer: "MERAPI", clue: "Gunung berapi aktif di Yogyakarta" },
      { answer: "BENUA", clue: "Daratan sangat luas, seperti Asia dan Afrika" },
      { answer: "INTERNET", clue: "Jaringan global yang menghubungkan komputer" },
      { answer: "KERAJAAN", clue: "Sistem pemerintahan yang dipimpin seorang raja" },
      { answer: "SATELIT", clue: "Benda yang mengorbit planet, misalnya bulan" },
      { answer: "ASEAN", clue: "Organisasi kerja sama negara-negara Asia Tenggara" },
      { answer: "ROBOT", clue: "Mesin canggih yang bisa bekerja otomatis" },
    ],
  },
  {
    id: "level4",
    order: 4,
    name: "Master",
    emoji: "👑",
    subtitle: "Level 4 – Puzzle Besar (Timer!)",
    theme: "Tantangan Campuran",
    color: "from-fuchsia-500 to-purple-600",
    ring: "ring-fuchsia-300",
    questionCount: 12,
    timer: 300,
    basePoints: 300,
    entries: [
      { answer: "MAJAPAHIT", clue: "Kerajaan besar Nusantara dengan Patih Gajah Mada" },
      { answer: "ATMOSFER", clue: "Lapisan udara yang menyelimuti bumi" },
      { answer: "DEMOKRASI", clue: "Sistem pemerintahan dari, oleh, dan untuk rakyat" },
      { answer: "EKOSISTEM", clue: "Hubungan timbal balik makhluk hidup & lingkungannya" },
      { answer: "PROGRAMER", clue: "Orang yang membuat aplikasi dan menulis kode" },
      { answer: "KATULISTIWA", clue: "Julukan Indonesia: negara di garis ini" },
      { answer: "VULKANIK", clue: "Berkaitan dengan aktivitas gunung berapi" },
      { answer: "NEBULA", clue: "Awan gas dan debu di luar angkasa" },
      { answer: "PANCASILA", clue: "Dasar negara Republik Indonesia" },
      { answer: "MOLEKUL", clue: "Gabungan dua atau lebih atom" },
      { answer: "GALAKSI", clue: "Kumpulan miliaran bintang, contohnya Bima Sakti" },
      { answer: "REVOLUSI", clue: "Perubahan besar dan cepat dalam masyarakat" },
    ],
  },
];

// Daily challenge pool — pick a set based on the date so everyone gets the
// same puzzle on the same day.
const DAILY_POOL: RawEntry[][] = [
  [
    { answer: "BUKU", clue: "Kumpulan halaman berisi tulisan untuk dibaca" },
    { answer: "AWAN", clue: "Gumpalan putih di langit" },
    { answer: "GUNUNG", clue: "Daratan yang menjulang sangat tinggi" },
    { answer: "IKAN", clue: "Hewan yang hidup di air dan bernapas dengan insang" },
    { answer: "LAMPU", clue: "Alat penerang ruangan" },
    { answer: "MUSIM", clue: "Kemarau dan hujan adalah dua ... di Indonesia" },
  ],
  [
    { answer: "PLANET", clue: "Benda langit yang mengelilingi matahari" },
    { answer: "KAMUS", clue: "Buku berisi arti kata-kata" },
    { answer: "ENERGI", clue: "Kemampuan untuk melakukan kerja" },
    { answer: "SUNGAI", clue: "Aliran air tawar menuju laut" },
    { answer: "PETA", clue: "Gambar permukaan bumi pada bidang datar" },
    { answer: "OTAK", clue: "Organ pusat kendali tubuh manusia" },
  ],
  [
    { answer: "BENDERA", clue: "Merah putih adalah ... Indonesia" },
    { answer: "KOMPAS", clue: "Alat penunjuk arah mata angin" },
    { answer: "VIRUS", clue: "Mikroorganisme penyebab penyakit, mis. flu" },
    { answer: "ORBIT", clue: "Jalur benda langit mengelilingi bintang" },
    { answer: "SENI", clue: "Karya kreatif seperti lukisan dan musik" },
    { answer: "TANI", clue: "Pak ... menanam padi di sawah" },
  ],
];

export function getDailyEntries(date = new Date()): RawEntry[] {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  return DAILY_POOL[dayNumber % DAILY_POOL.length];
}

export function getDailyKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getLevel(id: string): LevelConfig | undefined {
  return LEVELS.find((l) => l.id === id);
}

export const BADGES: Record<string, { emoji: string; label: string }> = {
  level1: { emoji: "🥉", label: "Pemula Hebat" },
  level2: { emoji: "🥈", label: "Pelajar Cerdas" },
  level3: { emoji: "🥇", label: "Sang Ahli" },
  level4: { emoji: "👑", label: "TTS Master" },
  daily: { emoji: "🔥", label: "Rajin Harian" },
  nohint: { emoji: "🧠", label: "Tanpa Petunjuk" },
  speed: { emoji: "⚡", label: "Si Kilat" },
};
