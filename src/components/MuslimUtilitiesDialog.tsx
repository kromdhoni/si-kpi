import {
  BookOpen,
  ChevronLeft,
  Clock3,
  Compass,
  MapPin,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EmptyState } from './ui/EmptyState';
import { Modal } from './ui/Modal';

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

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      labelledBy="muslim-utilities-title"
      maxWidth="max-w-6xl"
      panelClassName="flex max-h-[92dvh] flex-col overflow-hidden"
      closeLabel="Tutup Muslim Utilities"
    >
      <header className="flex items-start justify-between gap-4 border-b border-line p-4 pr-14 sm:p-6 sm:pr-16">
        <div className="min-w-0">
          <p className="eyebrow">Muslim Utilities</p>
          <h2 id="muslim-utilities-title" className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            Jadwal, Al-Quran, dan Kiblat
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Jadwal sholat memakai lokasi Jombang. Data Al-Quran diambil dari EQuran.id
            dan dapat dibuka per surah.
          </p>
        </div>
      </header>

      <div className="border-b border-line p-3 sm:p-4">
        <div
          className="segmented flex w-full sm:inline-flex"
          role="group"
          aria-label="Menu Muslim Utilities"
        >
          {tabs.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(key)}
                className={`segmented-item flex-1 whitespace-nowrap px-2 text-[13px] sm:flex-none sm:px-4 sm:text-sm ${
                  active ? 'segmented-item-active' : ''
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        {activeTab === 'jadwal' ? <PrayerTimesPanel /> : null}
        {activeTab === 'quran' ? <QuranPanel arabicFont={arabicFont} onFontChange={setArabicFont} /> : null}
        {activeTab === 'kiblat' ? <QiblaPanel /> : null}
      </div>
    </Modal>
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
    return <LoadingState variant="prayer" label="Mengambil jadwal sholat Jombang..." />;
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
      <div className="card flex flex-col p-5">
        <div className="flex items-center gap-3 text-gold">
          <MapPin aria-hidden="true" className="h-5 w-5 shrink-0" />
          <p className="text-xs font-bold uppercase tracking-[0.16em] sm:text-sm">{jombang.label}</p>
        </div>
        <h3 className="mt-4 text-2xl font-extrabold text-primary sm:text-3xl">Jadwal Sholat Hari Ini</h3>
        <p className="mt-2 text-sm text-muted">{schedule.tanggal}</p>

        <div className="mt-5 rounded-2xl border border-gold/25 bg-surface-dark p-4">
          <p className="text-sm text-muted">Sholat berikutnya</p>
          <p className="mt-1 text-2xl font-extrabold text-gold">{nextPrayer}</p>
        </div>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
            <dt className="text-muted">Zona waktu</dt>
            <dd className="font-bold text-primary">WIB (Asia/Jakarta)</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
            <dt className="text-muted">Sumber</dt>
            <dd className="font-bold text-primary">myquran.com</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {prayers.map(([label, time]) => (
          <div key={label} className="card p-4">
            <p className="text-sm font-bold text-muted">{label}</p>
            <p className="mt-1.5 text-3xl font-extrabold tabular-nums text-primary">{time}</p>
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
    return <LoadingState variant="quran-list" label="Mengambil daftar 114 surah..." />;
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-2xl font-extrabold text-primary">Daftar Surah Al-Quran</h3>
          <p className="mt-1 text-sm text-muted">
            {surahs.length} surah dari EQuran.id. Pilih surah untuk membuka detail ayat.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={arabicFont}
            onChange={(event) => onFontChange(event.target.value as ArabicFont)}
            className="field w-full font-bold sm:w-auto"
            aria-label="Pilih font Arab"
          >
            {arabicFonts.map(({ key, label }) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <label className="relative block sm:w-72">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari surah atau arti..."
              aria-label="Cari surah atau arti"
              className="field pl-10"
            />
          </label>
        </div>
      </div>

      {filteredSurahs.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={Search}
            title="Surah tidak ditemukan"
            description="Coba kata kunci lain untuk mencari surah berdasarkan nomor, nama, atau artinya."
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSurahs.map((surah) => (
            <button
              key={surah.nomor}
              type="button"
              onClick={() => void loadDetail(surah.nomor)}
              className="card card-hover p-4 text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-sm font-extrabold text-gold">
                  {surah.nomor}
                </span>
                <span className="font-arabic-amiri text-right text-2xl leading-none text-primary">{surah.nama}</span>
              </div>
              <p className="mt-4 text-lg font-extrabold text-primary">{surah.namaLatin}</p>
              <p className="mt-1 text-sm text-muted">
                {surah.arti} • {surah.jumlahAyat} ayat • {surah.tempatTurun}
              </p>
            </button>
          ))}
        </div>
      )}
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
    return <LoadingState variant="quran-detail" label="Mengambil detail surah..." />;
  }

  if (status === 'error' || !detail) {
    return <ErrorState message="Detail surah belum dapat dimuat." onRetry={onRetry} />;
  }

  const audioUrl = detail.audioFull?.['05'] ?? Object.values(detail.audioFull ?? {})[0];

  return (
    <section>
      <button type="button" onClick={onBack} className="btn-secondary mb-4">
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Kembali ke daftar surah
      </button>

      <div className="card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">
              Surah {detail.nomor}
            </p>
            <h3 className="mt-2 text-3xl font-extrabold text-primary">{detail.namaLatin}</h3>
            <p className="mt-1 text-muted">
              {detail.arti} • {detail.jumlahAyat} ayat • {detail.tempatTurun}
            </p>
          </div>
          <p className={`${arabicFontClass[arabicFont]} text-right text-5xl leading-none text-primary`}>
            {detail.nama}
          </p>
        </div>

        {audioUrl ? (
          <audio controls className="mt-5 w-full" src={audioUrl}>
            Browser tidak mendukung audio.
          </audio>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        {detail.ayat.map((verse) => (
          <article key={verse.nomorAyat} className="card p-5">
            <div className="flex items-start gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-sm font-bold text-gold">
                {verse.nomorAyat}
              </span>
              <p
                className={`${arabicFontClass[arabicFont]} flex-1 text-right text-3xl leading-loose text-primary`}
                dir="rtl"
              >
                {verse.teksArab}
              </p>
            </div>
            <p className="mt-4 text-sm italic leading-relaxed text-gold">{verse.teksLatin}</p>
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
      <div className="card p-5">
        <div className="flex items-center gap-3 text-gold">
          <Compass aria-hidden="true" className="h-6 w-6 shrink-0" />
          <h3 className="text-2xl font-extrabold text-primary">Arah Kiblat Jombang</h3>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted">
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

      <div className="card flex min-h-80 items-center justify-center p-6">
        <div
          role="img"
          aria-label={`Arah kiblat ${bearing.toFixed(1)} derajat dari utara`}
          className="relative h-64 w-64 rounded-full border-2 border-gold/70 bg-[radial-gradient(circle,#0B3327,#04150F)] shadow-inner"
        >
          {['U', 'T', 'S', 'B'].map((label, index) => (
            <span
              key={label}
              className={`absolute text-sm font-extrabold text-muted ${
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
            className="absolute left-1/2 top-1/2 h-28 w-3 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-gold shadow-[0_0_30px_rgba(200,169,91,0.5)]"
            style={{ transform: `translate(-50%, -100%) rotate(${bearing}deg)` }}
          />
          <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-gold bg-surface-dark" />
          <p className="absolute bottom-12 left-1/2 w-full -translate-x-1/2 text-center text-sm font-bold text-gold">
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

function LoadingState({ label, variant = 'default' }: { label: string; variant?: 'prayer' | 'quran-list' | 'quran-detail' | 'default' }) {
  if (variant === 'prayer') {
    return (
      <div className="animate-pulse space-y-4" aria-label={label} role="status">
        <div className="card p-5">
          <div className="h-3 w-24 rounded bg-surface-dark" />
          <div className="mt-2 h-8 w-36 rounded bg-surface-dark" />
          <div className="mt-4 grid grid-cols-5 gap-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="rounded-xl border border-gold/20 bg-surface-dark p-2">
                <div className="h-2 w-8 rounded bg-surface" />
                <div className="mt-1 h-5 w-10 rounded bg-surface" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'quran-list') {
    return (
      <div className="animate-pulse space-y-4" aria-label={label} role="status">
        <div className="flex gap-4">
          <div className="h-11 w-48 rounded-2xl bg-surface-dark" />
          <div className="h-11 flex-1 rounded-2xl bg-surface-dark" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="h-10 w-10 rounded-full bg-surface-dark" />
                <div className="h-8 w-16 rounded bg-surface-dark" />
              </div>
              <div className="mt-4 h-5 w-3/4 rounded bg-surface-dark" />
              <div className="mt-2 h-3 w-full rounded bg-surface-dark" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'quran-detail') {
    return (
      <div className="animate-pulse space-y-4" aria-label={label} role="status">
        <div className="mb-4 h-11 w-48 rounded-full bg-surface-dark" />
        <div className="card p-5">
          <div className="h-3 w-24 rounded bg-surface-dark" />
          <div className="mt-2 h-7 w-48 rounded bg-surface-dark" />
          <div className="mt-2 h-4 w-64 rounded bg-surface-dark" />
          <div className="mt-4 h-12 w-full rounded-xl bg-surface-dark" />
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-start gap-4">
              <div className="h-9 w-9 shrink-0 rounded-full bg-surface-dark" />
              <div className="flex-1 space-y-2">
                <div className={`h-8 rounded bg-surface-dark ${i % 2 === 0 ? 'w-3/4' : 'w-2/3'}`} />
                <div className={`h-4 rounded bg-surface-dark ${i % 2 === 0 ? 'w-1/2' : 'w-2/3'}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="card animate-pulse space-y-4 p-6" aria-label={label} role="status">
      <div className="mx-auto h-5 w-3/4 rounded bg-surface-dark" />
      <div className="mx-auto h-4 w-1/2 rounded bg-surface-dark" />
      <div className="flex justify-center gap-3">
        <div className="h-10 w-24 rounded-xl bg-surface-dark" />
        <div className="h-10 w-24 rounded-xl bg-surface-dark" />
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-gold/20 bg-surface p-6 text-center" role="alert">
      <p className="max-w-md font-bold text-primary">Data belum dapat dimuat.</p>
      {message ? <p className="mt-2 max-w-md text-sm text-muted">{message}</p> : null}
      <button type="button" onClick={onRetry} className="btn-primary mt-5">
        <RefreshCw aria-hidden="true" className="h-4 w-4" />
        Coba Lagi
      </button>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-muted">{label}</p>
      <p className="mt-1 font-extrabold text-primary">{value}</p>
    </div>
  );
}
