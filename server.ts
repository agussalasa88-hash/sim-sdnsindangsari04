import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DEFAULT_DAPODIK_URL =
  process.env.DAPODIK_BASE_URL || 'https://dapo-sdnsindangsari04.erapormuweb.my.id';
const DEFAULT_NPSN = process.env.DAPODIK_NPSN || '20218166';
const DEFAULT_ERAPOR_URL =
  process.env.ERAPOR_URL || 'https://erapor-sdnsindangsari04.erapormuweb.my.id/';

interface ServerDapodikConfig {
  baseUrl: string;
  npsn: string;
  sessionKey: string;
  lastSyncAt: string | null;
  lastSyncSummary: string | null;
}

const serverConfig: ServerDapodikConfig = {
  baseUrl: DEFAULT_DAPODIK_URL,
  npsn: DEFAULT_NPSN,
  sessionKey: '',
  lastSyncAt: null,
  lastSyncSummary: null,
};

function getActiveWsKey(): { key: string; source: 'env' | 'session' | 'none' } {
  const envKey = (process.env.DAPODIK_WS_KEY || '').trim();
  if (envKey) {
    return { key: envKey, source: 'env' };
  }
  if (serverConfig.sessionKey) {
    return { key: serverConfig.sessionKey, source: 'session' };
  }
  return { key: '', source: 'none' };
}

function maskKey(key: string): string | null {
  if (!key) return null;
  if (key.length <= 6) return '••••••';
  return `${key.slice(0, 3)}${'•'.repeat(Math.max(4, key.length - 6))}${key.slice(-3)}`;
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  // Check private IPv4 ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a === 0
    ) {
      return true;
    }
  }
  return false;
}

function validateDapodikBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('URL Dapodik harus menggunakan protokol https:// atau http://');
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    throw new Error('Host internal atau lokal tidak diizinkan.');
  }
  return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchDapodikEndpoint(
  baseUrl: string,
  wsKey: string,
  endpointWithQuery: string,
  maxAttempts = 3
): Promise<{ ok: boolean; data?: any; error?: string; attempts: number }> {
  const targetUrl = `${baseUrl}/WebService/${endpointWithQuery}`;
  let lastError = 'Gagal terhubung ke Web Service Dapodik.';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${wsKey}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const rawText = await response.text();
      let parsed: any = null;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        // Dapodik PHP/PostgreSQL occasionally returns an HTML transient DB error
        if (rawText.includes('Tidak terhubung dengan database')) {
          lastError = 'Server Dapodik sedang sibuk (koneksi database sementara terputus).';
        } else {
          lastError = `Respons bukan JSON valid (HTTP ${response.status}).`;
        }
      }

      if (parsed) {
        if (parsed.success === false || response.status === 401 || response.status === 403) {
          return {
            ok: false,
            error: parsed.message || `Dapodik menolak akses (HTTP ${response.status}).`,
            attempts: attempt,
          };
        }
        if (response.ok) {
          return { ok: true, data: parsed, attempts: attempt };
        }
        lastError = parsed.message || `HTTP ${response.status}`;
      }
    } catch (err: any) {
      lastError =
        err?.name === 'AbortError'
          ? 'Permintaan ke server Dapodik melebihi batas waktu (timeout).'
          : err?.message || 'Kesalahan jaringan saat menghubungi Dapodik.';
    }

    if (attempt < maxAttempts) {
      await sleep(450 * attempt);
    }
  }

  return { ok: false, error: lastError, attempts: maxAttempts };
}

function normalizeSekolah(raw: any) {
  if (!raw) return null;
  const rtRw =
    raw.rt || raw.rw
      ? `RT ${String(raw.rt || '1').padStart(2, '0')}/${String(raw.rw || '1').padStart(2, '0')}`
      : '';
  const desa = raw.desa_kelurahan ? `Desa ${raw.desa_kelurahan}` : '';
  const alamatParts = [raw.alamat_jalan, rtRw, desa].filter(Boolean).join(', ');

  return {
    namaSekolah: raw.nama || 'SD NEGERI SINDANGSARI 04',
    npsn: raw.npsn || DEFAULT_NPSN,
    nss: raw.nss || '101022216026',
    status: raw.status_sekolah_str || 'Negeri',
    alamat: alamatParts || raw.alamat_jalan || 'Kp. Pulo Tanjung RT 01/01, Desa Sindangsari',
    kecamatan: raw.kecamatan || 'Kec. Cabangbungin',
    kabupaten: raw.kabupaten_kota || 'Kab. Bekasi',
    provinsi: (raw.provinsi || 'Jawa Barat').replace(/^Prov\.\s*/i, ''),
    kodePos: raw.kode_pos || '17720',
    koordinat:
      raw.lintang && raw.bujur
        ? `${Number(raw.lintang).toFixed(4)} LS, ${Number(raw.bujur).toFixed(4)} BT`
        : '-6.1042 LS, 107.1634 BT',
    telepon: raw.nomor_telepon || '0857-1826-1019',
    email: raw.email || 'sdnsindangsari04.bekasikab@gmail.com',
  };
}

function normalizeStudents(rows: any[]) {
  return rows.map((r, index) => ({
    id: r.peserta_didik_id || r.registrasi_id || `DAPO-PD-${index + 1}`,
    nama: String(r.nama || '').trim(),
    rombel: String(r.nama_rombel || 'Tanpa Rombel').trim(),
    nipd: String(r.nipd || '').trim(),
    jk: r.jenis_kelamin === 'P' ? 'P' : 'L',
    nisn: String(r.nisn || '').trim(),
    tempatLahir: String(r.tempat_lahir || '').trim(),
    tanggalLahir: String(r.tanggal_lahir || '').trim(),
    nik: String(r.nik || '').trim(),
    agama: String(r.agama_id_str || 'Islam').trim(),
    alamat: String(r.alamat_jalan || '').trim(),
    sekolahAsal: String(r.sekolah_asal || '').trim(),
  }));
}

function normalizeRombels(rows: any[]) {
  return rows.map((r) => ({
    id: r.rombongan_belajar_id,
    nama: String(r.nama || '').trim(),
    tingkat: String(r.tingkat_pendidikan_id_str || '').trim(),
    jenis: String(r.jenis_rombel_str || 'Kelas').trim(),
    isReguler: String(r.jenis_rombel) === '1' || String(r.jenis_rombel_str).toLowerCase() === 'kelas',
    kurikulum: String(r.kurikulum_id_str || 'Kurikulum SD Merdeka').trim(),
    ruang: String(r.id_ruang_str || '-').trim(),
    wali: String(r.ptk_id_str || '-').trim(),
    anggotaCount: Array.isArray(r.anggota_rombel) ? r.anggota_rombel.length : 0,
  }));
}

function formatTanggalIndoShort(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function normalizeGtk(rows: any[]) {
  return rows.map((r, index) => {
    const tgl = formatTanggalIndoShort(String(r.tanggal_lahir || ''));
    const ttl = [r.tempat_lahir, tgl].filter((x) => x && x !== '-').join(', ');
    const statusRaw = String(r.status_kepegawaian_id_str || '').trim();
    let status: 'PNS' | 'PPPK' | 'Honorer' = 'Honorer';
    if (statusRaw.toUpperCase().includes('PNS')) status = 'PNS';
    else if (statusRaw.toUpperCase().includes('PPPK')) status = 'PPPK';

    return {
      no: index + 1,
      ptkId: r.ptk_id,
      nama: String(r.nama || '').trim(),
      ttl: ttl || '-',
      jk: r.jenis_kelamin === 'P' ? 'P' : 'L',
      nip: String(r.nip || '-').trim() || '-',
      nuptk: String(r.nuptk || '-').trim() || '-',
      status,
      gol: String(r.pangkat_golongan_terakhir || '-').trim() || '-',
      jabatan: String(r.jabatan_ptk_id_str || r.jenis_ptk_id_str || 'Guru').trim(),
      pendidikan: String(r.pendidikan_terakhir || '-').trim(),
      bidangStudi: String(r.bidang_studi_terakhir || '-').trim(),
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // API: Status Konfigurasi Dapodik
  app.get('/api/dapodik/status', (_req: Request, res: Response) => {
    const { key, source } = getActiveWsKey();
    res.json({
      configured: Boolean(key),
      source,
      baseUrl: serverConfig.baseUrl,
      npsn: serverConfig.npsn,
      keyPreview: maskKey(key),
      lastSyncAt: serverConfig.lastSyncAt,
      lastSyncSummary: serverConfig.lastSyncSummary,
      eraporUrl: DEFAULT_ERAPOR_URL,
    });
  });

  // API: Simpan Konfigurasi Koneksi Dapodik (server memory)
  app.post('/api/dapodik/config', (req: Request, res: Response) => {
    try {
      const { baseUrl, npsn, wsKey } = req.body || {};
      if (typeof baseUrl === 'string' && baseUrl.trim()) {
        serverConfig.baseUrl = validateDapodikBaseUrl(baseUrl);
      }
      if (typeof npsn === 'string' && /^\d{8}$/.test(npsn.trim())) {
        serverConfig.npsn = npsn.trim();
      }
      if (typeof wsKey === 'string' && wsKey.trim()) {
        serverConfig.sessionKey = wsKey.trim();
      }
      const active = getActiveWsKey();
      res.json({
        success: true,
        configured: Boolean(active.key),
        source: active.source,
        baseUrl: serverConfig.baseUrl,
        npsn: serverConfig.npsn,
        keyPreview: maskKey(active.key),
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err?.message || 'Konfigurasi Dapodik tidak valid.',
      });
    }
  });

  // API: Tarik Data Otomatis dari WebService Dapodik
  app.post('/api/dapodik/sync', async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const {
        scope = 'all',
        npsn: bodyNpsn,
        baseUrl: bodyBaseUrl,
        wsKey: bodyWsKey,
      } = req.body || {};

      let targetBaseUrl = serverConfig.baseUrl;
      if (typeof bodyBaseUrl === 'string' && bodyBaseUrl.trim()) {
        targetBaseUrl = validateDapodikBaseUrl(bodyBaseUrl);
        serverConfig.baseUrl = targetBaseUrl;
      }

      const targetNpsn =
        typeof bodyNpsn === 'string' && /^\d{8}$/.test(bodyNpsn.trim())
          ? bodyNpsn.trim()
          : serverConfig.npsn;
      serverConfig.npsn = targetNpsn;

      if (typeof bodyWsKey === 'string' && bodyWsKey.trim()) {
        serverConfig.sessionKey = bodyWsKey.trim();
      }

      const { key: wsKey } = getActiveWsKey();
      if (!wsKey) {
        res.status(400).json({
          success: false,
          code: 'MISSING_WS_KEY',
          message:
            'Web Service Key Dapodik belum dikonfigurasi. Masukkan Key Web Service di panel Pengaturan Koneksi atau Secrets DAPODIK_WS_KEY.',
        });
        return;
      }

      const validScopes = new Set(['all', 'sekolah', 'pd', 'rombel', 'gtk']);
      if (!validScopes.has(scope)) {
        res.status(400).json({ success: false, message: 'Scope sinkronisasi tidak valid.' });
        return;
      }

      const endpointsStatus: Record<
        string,
        { ok: boolean; count?: number; attempts: number; error?: string }
      > = {};
      const resultData: {
        sekolah?: ReturnType<typeof normalizeSekolah>;
        rombels?: ReturnType<typeof normalizeRombels>;
        students?: ReturnType<typeof normalizeStudents>;
        ptk?: ReturnType<typeof normalizeGtk>;
      } = {};

      // Sequential fetches with small gaps to respect Dapodik PHP/Postgres connection pool
      if (scope === 'all' || scope === 'sekolah') {
        const r = await fetchDapodikEndpoint(
          targetBaseUrl,
          wsKey,
          `getSekolah?npsn=${encodeURIComponent(targetNpsn)}`
        );
        if (r.ok && r.data?.rows) {
          resultData.sekolah = normalizeSekolah(r.data.rows);
          endpointsStatus.getSekolah = { ok: true, count: 1, attempts: r.attempts };
        } else {
          endpointsStatus.getSekolah = {
            ok: false,
            attempts: r.attempts,
            error: r.error || 'Data sekolah kosong.',
          };
        }
        if (scope === 'all') await sleep(220);
      }

      if (scope === 'all' || scope === 'rombel') {
        const r = await fetchDapodikEndpoint(
          targetBaseUrl,
          wsKey,
          `getRombonganBelajar?npsn=${encodeURIComponent(targetNpsn)}&start=0&limit=100`
        );
        if (r.ok && Array.isArray(r.data?.rows)) {
          resultData.rombels = normalizeRombels(r.data.rows);
          endpointsStatus.getRombonganBelajar = {
            ok: true,
            count: resultData.rombels.length,
            attempts: r.attempts,
          };
        } else {
          endpointsStatus.getRombonganBelajar = {
            ok: false,
            attempts: r.attempts,
            error: r.error || 'Data rombongan belajar tidak tersedia.',
          };
        }
        if (scope === 'all') await sleep(220);
      }

      if (scope === 'all' || scope === 'pd') {
        const r = await fetchDapodikEndpoint(
          targetBaseUrl,
          wsKey,
          `getPesertaDidik?npsn=${encodeURIComponent(targetNpsn)}&start=0&limit=500`
        );
        if (r.ok && Array.isArray(r.data?.rows)) {
          resultData.students = normalizeStudents(r.data.rows);
          endpointsStatus.getPesertaDidik = {
            ok: true,
            count: resultData.students.length,
            attempts: r.attempts,
          };
        } else {
          endpointsStatus.getPesertaDidik = {
            ok: false,
            attempts: r.attempts,
            error: r.error || 'Data peserta didik tidak tersedia.',
          };
        }
        if (scope === 'all') await sleep(220);
      }

      if (scope === 'all' || scope === 'gtk') {
        const r = await fetchDapodikEndpoint(
          targetBaseUrl,
          wsKey,
          `getGtk?npsn=${encodeURIComponent(targetNpsn)}&start=0&limit=100`
        );
        if (r.ok && Array.isArray(r.data?.rows)) {
          resultData.ptk = normalizeGtk(r.data.rows);
          endpointsStatus.getGtk = {
            ok: true,
            count: resultData.ptk.length,
            attempts: r.attempts,
          };
        } else {
          endpointsStatus.getGtk = {
            ok: false,
            attempts: r.attempts,
            error: r.error || 'Data GTK tidak tersedia.',
          };
        }
      }

      const anySuccess = Object.values(endpointsStatus).some((s) => s.ok);
      const syncedAt = new Date().toISOString();
      const durationMs = Date.now() - startedAt;

      if (anySuccess) {
        serverConfig.lastSyncAt = syncedAt;
        const summaryParts: string[] = [];
        if (resultData.students) summaryParts.push(`${resultData.students.length} Siswa`);
        if (resultData.rombels) {
          const regulerCount = resultData.rombels.filter((r) => r.isReguler).length;
          summaryParts.push(`${regulerCount} Rombel Kelas`);
        }
        if (resultData.ptk) summaryParts.push(`${resultData.ptk.length} GTK`);
        serverConfig.lastSyncSummary = summaryParts.join(' · ') || 'Identitas Sekolah';
      }

      res.status(anySuccess ? 200 : 502).json({
        success: anySuccess,
        syncedAt,
        durationMs,
        npsn: targetNpsn,
        baseUrl: targetBaseUrl,
        endpoints: endpointsStatus,
        data: resultData,
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        message: err?.message || 'Gagal memproses permintaan sinkronisasi Dapodik.',
      });
    }
  });

  // API: Cek Keterjangkauan Server e-Rapor
  app.get('/api/erapor/status', async (_req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch(DEFAULT_ERAPOR_URL, {
        method: 'GET',
        signal: controller.signal,
      });
      clearTimeout(timeout);
      res.json({
        reachable: true,
        httpStatus: response.status,
        latencyMs: Date.now() - startedAt,
        url: DEFAULT_ERAPOR_URL,
      });
    } catch (err: any) {
      res.json({
        reachable: false,
        latencyMs: Date.now() - startedAt,
        url: DEFAULT_ERAPOR_URL,
        error: err?.message || 'Tidak dapat menjangkau server e-Rapor.',
      });
    }
  });

  // Vite middleware (Dev) vs Static dist (Prod)
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output tidak ditemukan.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Sistem Informasi SDN Sindangsari 04 berjalan di port ${PORT}`);
  });
}

startServer();
