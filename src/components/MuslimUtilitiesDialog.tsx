import {
  BookOpen,
  ChevronLeft,
  Clock3,
  Compass,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type MuslimUtilitiesDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

type UtilityTab = 'jadwal' | 'quran' | 'kiblat';

type PrayerSchedule = {
  tanggal: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
};

type QuranSurah = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi?: string;
};

type QuranVerse = {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
};

type QuranDetail = QuranSurah & {
  ayat: QuranVerse[];
  audioFull?: Record<string, string>;
};

const tabs: Array<{ key: UtilityTab; label: string; icon: typeof Clock3 }> = [
  { key: 'jadwal', label: 'Jadwal Sholat', icon: Clock3 },
  { key: 'quran', label: 'Al-Quran', icon: BookOpen },
  { key: 'kiblat', label: 'Arah Kiblat', icon: Compass },
];

const jombang = {
  cityId: '1608',
  label: 'KAB. JOMBANG, JAWA TIMUR',
  lat: -7.561464,
  lon: 112.2413044,
};

const kaaba = {
  lat: 21.4225,
  lon: 39.8262,
};

export type ArabicFont = 'almarai' | 'amiri' | 'noto';

const arabicFonts: Array<{ key: ArabicFont; label: string }> = [
  { key: 'noto', label: 'Noto Naskh' },
  { key: 'almarai', label: 'Almarai' },
  { key: 'amiri', label: 'Amiri' },
];

const arabicFontClass: Record<ArabicFont, string> = {
  almarai: 'font-arabic-almarai',
  amiri: 'font-arabic-amiri',
  noto: 'font-arabic-noto',
};

export function MuslimUtilitiesDialog({ isOpen, onClose }: MuslimUtilitiesDialogProps) {
  const [activeTab, setActiveTab] = useState<UtilityTab>('jadwal');
  const [arabicFont, setArabicFont] = useState<ArabicFont>('noto');

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="muslim-utilities-title"
      className="fixed inset-0 z-[120] flex items-end bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div className="mx-auto flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-[#C8A95B]/55 bg-[#00281f] text-[#E1E0CC] shadow-[0_30px_120px_rgba(0,0,0,0.7)]">
        <header className="flex items-start justify-between gap-4 border-b border-[#C8A95B]/25 p-4 sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#C8A95B]">
              Muslim Utilities
            </p>
            <h2 id="muslim-utilities-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Jadwal, Al-Quran, dan Kiblat
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-primary/70">
              Jadwal sholat memakai lokasi Jombang. Data Al-Quran diambil dari EQuran.id
              dan dapat dibuka per surah.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Muslim Utilities"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C8A95B]/40 bg-black/20 text-primary transition hover:bg-[#C8A95B]/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        <div className="grid border-b border-[#C8A95B]/20 sm:grid-cols-3">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`flex min-h-12 items-center justify-center gap-2 px-4 text-sm font-bold transition ${
                activeTab === key ? 'bg-[#C8A95B] text-[#062017]' : 'text-primary hover:bg-[#C8A95B]/10'
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          {activeTab === 'jadwal' ? <PrayerTimesPanel /> : null}
          {activeTab === 'quran' ? <QuranPanel arabicFont={arabicFont} onFontChange={setArabicFont} /> : null}
          {activeTab === 'kiblat' ? <QiblaPanel /> : null}
        </div>
      </div>
    </div>
  );
}

function PrayerTimesPanel() {
  const [schedule, setSchedule] = useState<PrayerSchedule | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');

  async function loadSchedule() {
    setStatus('loading');
    setError('');
    try {
      const datePath = getJakartaDatePath();
      const response = await fetch(
        `https://api.myquran.com/v2/sholat/jadwal/${jombang.cityId}/${datePath}`,
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json = await response.json();
      if (!json.status || !json.data?.jadwal) {
        throw new Error('Format response jadwal tidak sesuai.');
      }
      setSchedule(json.data.jadwal);
      setStatus('success');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Gagal mengambil jadwal.');
      setStatus('error');
    }
  }

  useEffect(() => {
    void loadSchedule();
  }, []);

  if (status === 'loading') {
    return <LoadingState label="Mengambil jadwal sholat Jombang..." />;
  }

  if (status === 'error' || !schedule) {
    return <ErrorState message={error} onRetry={loadSchedule} />;
  }

  const prayers = [
    ['Imsak', schedule.imsak],
    ['Subuh', schedule.subuh],
    ['Terbit', schedule.terbit],
    ['Dhuha', schedule.dhuha],
    ['Dzuhur', schedule.dzuhur],
    ['Ashar', schedule.ashar],
    ['Maghrib', schedule.maghrib],
    ['Isya', schedule.isya],
  ];

  const nextPrayer = getNextPrayer(prayers);

  return (
    <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <div className="flex items-center gap-3 text-[#C8A95B]">
          <MapPin aria-hidden="true" className="h-5 w-5" />
          <p className="text-sm font-bold uppercase tracking-[0.16em]">{jombang.label}</p>
        </div>
        <h3 className="mt-5 text-3xl font-extrabold">Jadwal Sholat Hari Ini</h3>
        <p className="mt-2 text-primary/75">{schedule.tanggal}</p>
        <div className="mt-6 rounded-2xl border border-primary/10 bg-black/15 p-4">
          <p className="text-sm text-primary/65">Sholat berikutnya</p>
          <p className="mt-1 text-2xl font-extrabold text-[#C8A95B]">{nextPrayer}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {prayers.map(([label, time]) => (
          <div key={label} className="rounded-2xl border border-[#C8A95B]/25 bg-[#003326] p-4">
            <p className="text-sm font-bold text-primary/65">{label}</p>
            <p className="mt-2 text-3xl font-extrabold text-primary">{time}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function QuranPanel({ arabicFont, onFontChange }: { arabicFont: ArabicFont; onFontChange: (font: ArabicFont) => void }) {
  const [surahs, setSurahs] = useState<QuranSurah[]>([]);
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number | null>(null);
  const [detail, setDetail] = useState<QuranDetail | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [detailStatus, setDetailStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  async function loadSurahs() {
    setStatus('loading');
    setError('');
    try {
      const response = await fetch('https://equran.id/api/v2/surat');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json = await response.json();
      if (json.code !== 200 || !Array.isArray(json.data)) {
        throw new Error('Format daftar surah tidak sesuai.');
      }
      setSurahs(json.data);
      setStatus('success');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Gagal mengambil daftar surah.');
      setStatus('error');
    }
  }

  async function loadDetail(surahNumber: number) {
    setSelectedSurahNumber(surahNumber);
    setDetail(null);
    setDetailStatus('loading');
    try {
      const response = await fetch(`https://equran.id/api/v2/surat/${surahNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json = await response.json();
      if (json.code !== 200 || !json.data?.ayat) {
        throw new Error('Format detail surah tidak sesuai.');
      }
      setDetail(json.data);
      setDetailStatus('success');
    } catch {
      setDetailStatus('error');
    }
  }

  useEffect(() => {
    void loadSurahs();
  }, []);

  const filteredSurahs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return surahs;
    }
    return surahs.filter((surah) =>
      `${surah.nomor} ${surah.namaLatin} ${surah.arti}`.toLowerCase().includes(normalizedQuery),
    );
  }, [query, surahs]);

  if (status === 'loading') {
    return <LoadingState label="Mengambil daftar 114 surah..." />;
  }

  if (status === 'error') {
    return <ErrorState message={error} onRetry={loadSurahs} />;
  }

  if (selectedSurahNumber) {
    return (
      <QuranDetailView
        detail={detail}
        status={detailStatus}
        arabicFont={arabicFont}
        onBack={() => {
          setSelectedSurahNumber(null);
          setDetail(null);
          setDetailStatus('idle');
        }}
        onRetry={() => void loadDetail(selectedSurahNumber)}
      />
    );
  }

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-2xl font-extrabold">Daftar Surah Al-Quran</h3>
          <p className="mt-1 text-sm text-primary/70">
            {surahs.length} surah dari EQuran.id. Klik surah untuk membuka detail ayat.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={arabicFont}
            onChange={(event) => onFontChange(event.target.value as ArabicFont)}
            className="min-h-12 rounded-2xl border border-[#C8A95B]/25 bg-[#001a14] px-4 text-sm font-bold text-primary"
            aria-label="Pilih font Arab"
          >
            {arabicFonts.map(({ key, label }) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <label className="relative block sm:w-72">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/50" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari surah atau arti..."
              className="min-h-12 w-full rounded-2xl border border-[#C8A95B]/25 bg-[#001a14] pl-10 pr-4 text-primary placeholder:text-primary/45"
            />
          </label>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSurahs.map((surah) => (
          <button
            key={surah.nomor}
            type="button"
            onClick={() => void loadDetail(surah.nomor)}
            className="rounded-2xl border border-[#C8A95B]/25 bg-[#003326] p-4 text-left transition hover:border-[#C8A95B]/70 hover:bg-[#064331]"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8A95B]/15 text-sm font-extrabold text-[#C8A95B]">
                {surah.nomor}
              </span>
              <span className="font-arabic-amiri text-right text-2xl leading-none text-primary">{surah.nama}</span>
            </div>
            <p className="mt-4 text-lg font-extrabold">{surah.namaLatin}</p>
            <p className="mt-1 text-sm text-primary/70">
              {surah.arti} • {surah.jumlahAyat} ayat • {surah.tempatTurun}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}

function QuranDetailView({
  detail,
  status,
  arabicFont,
  onBack,
  onRetry,
}: {
  detail: QuranDetail | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  arabicFont: ArabicFont;
  onBack: () => void;
  onRetry: () => void;
}) {
  if (status === 'loading') {
    return <LoadingState label="Mengambil detail surah..." />;
  }

  if (status === 'error' || !detail) {
    return <ErrorState message="Detail surah belum dapat dimuat." onRetry={onRetry} />;
  }

  const audioUrl = detail.audioFull?.['05'] ?? Object.values(detail.audioFull ?? {})[0];

  return (
    <section>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#C8A95B]/35 px-4 text-sm font-bold text-[#C8A95B] hover:bg-[#C8A95B]/10"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Kembali ke daftar surah
      </button>

      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#C8A95B]">
              Surah {detail.nomor}
            </p>
            <h3 className="mt-2 text-3xl font-extrabold">{detail.namaLatin}</h3>
            <p className="mt-1 text-primary/70">
              {detail.arti} • {detail.jumlahAyat} ayat • {detail.tempatTurun}
            </p>
          </div>
              <p className={`${arabicFontClass[arabicFont]} text-right text-5xl leading-none text-primary`}>{detail.nama}</p>
        </div>

        {audioUrl ? (
          <audio controls className="mt-5 w-full" src={audioUrl}>
            Browser tidak mendukung audio.
          </audio>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        {detail.ayat.map((verse) => (
          <article
            key={verse.nomorAyat}
            className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C8A95B]/15 text-sm font-bold text-[#C8A95B]">
                {verse.nomorAyat}
              </span>
              <p className={`${arabicFontClass[arabicFont]} flex-1 text-right text-3xl leading-loose text-primary`} dir="rtl">
                {verse.teksArab}
              </p>
            </div>
            <p className="mt-4 text-sm italic leading-relaxed text-[#C8A95B]">{verse.teksLatin}</p>
            <p className="mt-3 text-base leading-relaxed text-primary/85">{verse.teksIndonesia}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function QiblaPanel() {
  const bearing = calculateQiblaBearing(jombang.lat, jombang.lon);

  return (
    <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <div className="flex items-center gap-3 text-[#C8A95B]">
          <Compass aria-hidden="true" className="h-6 w-6" />
          <h3 className="text-2xl font-extrabold">Arah Kiblat Jombang</h3>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-primary/75">
          Arah dihitung dari koordinat Kabupaten Jombang menuju Ka&apos;bah dengan rumus
          initial bearing great-circle. Angka derajat dihitung dari utara searah jarum jam.
        </p>
        <div className="mt-5 grid gap-3 text-sm">
          <InfoPill label="Lokasi" value={jombang.label} />
          <InfoPill label="Koordinat Jombang" value={`${jombang.lat}, ${jombang.lon}`} />
          <InfoPill label="Koordinat Ka'bah" value={`${kaaba.lat}, ${kaaba.lon}`} />
          <InfoPill label="Bearing Kiblat" value={`${bearing.toFixed(1)} derajat`} />
        </div>
      </div>

      <div className="flex min-h-80 items-center justify-center rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-6">
        <div className="relative h-64 w-64 rounded-full border-2 border-[#C8A95B]/70 bg-[radial-gradient(circle,#064331,#001a14)] shadow-inner">
          {['U', 'T', 'S', 'B'].map((label, index) => (
            <span
              key={label}
              className={`absolute text-sm font-extrabold text-primary/75 ${
                index === 0
                  ? 'left-1/2 top-3 -translate-x-1/2'
                  : index === 1
                    ? 'right-4 top-1/2 -translate-y-1/2'
                    : index === 2
                      ? 'bottom-3 left-1/2 -translate-x-1/2'
                      : 'left-4 top-1/2 -translate-y-1/2'
              }`}
            >
              {label}
            </span>
          ))}
          <div
            className="absolute left-1/2 top-1/2 h-28 w-3 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-[#C8A95B] shadow-[0_0_30px_rgba(200,169,91,0.5)]"
            style={{ transform: `translate(-50%, -100%) rotate(${bearing}deg)` }}
          />
          <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#C8A95B] bg-[#001a14]" />
          <p className="absolute bottom-12 left-1/2 w-full -translate-x-1/2 text-center text-sm font-bold text-[#C8A95B]">
            {bearing.toFixed(1)} derajat dari utara
          </p>
        </div>
      </div>
    </section>
  );
}

function getJakartaDatePath() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === 'year')?.value ?? '2026';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';
  return `${year}/${month}/${day}`;
}

function getNextPrayer(prayers: string[][]) {
  const nowParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(nowParts.find((part) => part.type === 'hour')?.value ?? 0);
  const minute = Number(nowParts.find((part) => part.type === 'minute')?.value ?? 0);
  const nowMinutes = hour * 60 + minute;
  const next = prayers.find(([, time]) => {
    const [timeHour, timeMinute] = time.split(':').map(Number);
    return timeHour * 60 + timeMinute >= nowMinutes;
  });
  return next ? `${next[0]} • ${next[1]} WIB` : `${prayers[1][0]} • ${prayers[1][1]} WIB besok`;
}

function calculateQiblaBearing(latitude: number, longitude: number) {
  const lat1 = toRadians(latitude);
  const lat2 = toRadians(kaaba.lat);
  const deltaLon = toRadians(kaaba.lon - longitude);
  const y = Math.sin(deltaLon);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(deltaLon);
  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function toDegrees(value: number) {
  return (value * 180) / Math.PI;
}

function LoadingState({ label }: { label: string }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-6 text-center">
      <Loader2 aria-hidden="true" className="h-9 w-9 animate-spin text-[#C8A95B]" />
      <p className="mt-4 font-bold text-primary">{label}</p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-6 text-center">
      <p className="max-w-md font-bold text-primary">Data belum dapat dimuat.</p>
      <p className="mt-2 max-w-md text-sm text-primary/70">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C8A95B] px-4 font-bold text-[#062017]"
      >
        <RefreshCw aria-hidden="true" className="h-4 w-4" />
        Coba Lagi
      </button>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-primary/10 bg-black/15 p-4">
      <p className="text-primary/60">{label}</p>
      <p className="mt-1 font-extrabold text-primary">{value}</p>
    </div>
  );
}
