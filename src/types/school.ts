export interface SchoolIdentity {
  namaSekolah: string;
  npsn: string;
  nss: string;
  status: string;
  kepemilikan: string;
  kurikulum: string;
  skPendirian: string;
  alamat: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  koordinat: string;
  npwp: string;
  rekeningBos: string;
  luasTanah: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  pangkatKepalaSekolah: string;
  telepon: string;
  email: string;
  penyelenggaraan: string;
  mbsBos: string;
  listrik: string;
  internet: string;
  iuran: string;
  sertifikasiIso: string;
}

export interface SanitationItem {
  label: string;
  value: string;
  highlight: boolean;
}

export interface PtkRecord {
  no: number;
  nama: string;
  ttl: string;
  jk: 'L' | 'P';
  nip: string;
  nuptk: string;
  status: 'PNS' | 'PPPK' | 'Honorer';
  gol: string;
  jabatan: string;
  tugas: string;
  kelas: string;
  jjm: number;
  sertifikasi: string;
}

export interface PrasaranaItem {
  nama: string;
  ukuran: string;
  kategori: string;
}

export interface StudentRecord {
  id: string;
  nama: string;
  rombel: string;
  nipd: string;
  jk: 'L' | 'P';
  nisn: string;
  tempatLahir: string;
  tanggalLahir: string;
  nik: string;
  agama: string;
  alamat: string;
  sekolahAsal: string;
}

export interface MutasiMasukRecord {
  id: string;
  tanggal: string;
  noSurat: string;
  nama: string;
  nisn: string;
  nik: string;
  jk: 'L' | 'P';
  rombel: string;
  tempatLahir: string;
  tanggalLahir: string;
  sekolahAsal: string;
  alasan: string;
}

export interface MutasiKeluarRecord {
  id: string;
  studentId: string;
  nama: string;
  nisn: string;
  nik: string;
  jk: 'L' | 'P';
  rombel: string;
  tanggal: string;
  noSurat: string;
  jenis: string;
  sekolahTujuan: string;
  alasan: string;
}

export interface RombelSummaryRow {
  rombel: string;
  wali: string;
  awalL: number;
  awalP: number;
  awalTotal: number;
  masukL: number;
  masukP: number;
  masukTotal: number;
  keluarL: number;
  keluarP: number;
  keluarTotal: number;
  akhirL: number;
  akhirP: number;
  akhirTotal: number;
}

export interface RombelAggregation {
  rows: RombelSummaryRow[];
  grand: {
    awalL: number;
    awalP: number;
    awalTotal: number;
    masukL: number;
    masukP: number;
    masukTotal: number;
    keluarL: number;
    keluarP: number;
    keluarTotal: number;
    akhirL: number;
    akhirP: number;
    akhirTotal: number;
  };
}

export interface AutoBackupConfig {
  enabled: boolean;
  mode: 'snapshot' | 'download' | 'both';
  trigger: 'on_change' | 'interval_5m' | 'interval_15m';
}

export interface AutoBackupSnapshot {
  id: string;
  timestamp: string;
  reason: string;
  studentCount: number;
  mutasiCount: number;
  state: AppState;
}

export interface DapodikAutoSyncConfig {
  enabled: boolean;
  intervalMinutes: number;
  syncOnLoad: boolean;
  keepLocalMutasi: boolean;
  baseUrl: string;
  npsn: string;
}

export interface DapodikSyncLogEntry {
  id: string;
  timestamp: string;
  scope: string;
  success: boolean;
  durationMs: number;
  summary: string;
}

export interface AppState {
  meta: {
    sourceText: string;
    lastUpdated: string;
    lastBackup: string | null;
    lastDapodikSync: string | null;
  };
  autoBackupConfig: AutoBackupConfig;
  identitas: SchoolIdentity;
  sanitasi: SanitationItem[];
  ptk: PtkRecord[];
  prasarana: PrasaranaItem[];
  waliKelasMap: Record<string, string>;
  masterStudents: StudentRecord[];
  mutasiMasuk: MutasiMasukRecord[];
  mutasiKeluar: MutasiKeluarRecord[];
}

export type ActiveTab =
  | 'dashboard'
  | 'rekap'
  | 'mutasi'
  | 'master'
  | 'ptk'
  | 'identitas'
  | 'sarpras'
  | 'tarik-data'
  | 'erapor';
