import ExcelJS from 'exceljs';
import {
  AppState,
  PtkRecord,
  RombelAggregation,
  RombelSummaryRow,
  SchoolIdentity,
  StudentRecord,
} from '../types/school';

export function formatDateIndo(dateStr?: string | null): string {
  if (!dateStr || dateStr === '-') return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimestampIndo(date: Date = new Date()): string {
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTodayFullIndo(): string {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getUniqueRombels(state: AppState): string[] {
  const rombelSet = new Set<string>();
  state.masterStudents.forEach((s) => {
    if (s.rombel) rombelSet.add(s.rombel);
  });
  state.mutasiMasuk.forEach((m) => {
    if (m.rombel) rombelSet.add(m.rombel);
  });
  Object.keys(state.waliKelasMap || {}).forEach((r) => {
    if (r) rombelSet.add(r);
  });

  if (rombelSet.size === 0) {
    return ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5.A', 'Kelas 5.B', 'Kelas 6'];
  }

  return Array.from(rombelSet).sort((a, b) =>
    a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' })
  );
}

export function calculateRombelAggregation(state: AppState): RombelAggregation {
  const rombels = getUniqueRombels(state);
  const rowsMap = new Map<string, RombelSummaryRow>();

  rombels.forEach((rombel) => {
    rowsMap.set(rombel, {
      rombel,
      wali: state.waliKelasMap[rombel] || 'Belum Ditentukan',
      awalL: 0,
      awalP: 0,
      awalTotal: 0,
      masukL: 0,
      masukP: 0,
      masukTotal: 0,
      keluarL: 0,
      keluarP: 0,
      keluarTotal: 0,
      akhirL: 0,
      akhirP: 0,
      akhirTotal: 0,
    });
  });

  state.masterStudents.forEach((s) => {
    const row = rowsMap.get(s.rombel);
    if (!row) return;
    if (s.jk === 'P') row.awalP += 1;
    else row.awalL += 1;
  });

  state.mutasiMasuk.forEach((m) => {
    const row = rowsMap.get(m.rombel);
    if (!row) return;
    if (m.jk === 'P') row.masukP += 1;
    else row.masukL += 1;
  });

  state.mutasiKeluar.forEach((k) => {
    const row = rowsMap.get(k.rombel);
    if (!row) return;
    if (k.jk === 'P') row.keluarP += 1;
    else row.keluarL += 1;
  });

  const rows: RombelSummaryRow[] = [];
  const grand = {
    awalL: 0,
    awalP: 0,
    awalTotal: 0,
    masukL: 0,
    masukP: 0,
    masukTotal: 0,
    keluarL: 0,
    keluarP: 0,
    keluarTotal: 0,
    akhirL: 0,
    akhirP: 0,
    akhirTotal: 0,
  };

  rowsMap.forEach((row) => {
    row.awalTotal = row.awalL + row.awalP;
    row.masukTotal = row.masukL + row.masukP;
    row.keluarTotal = row.keluarL + row.keluarP;
    row.akhirL = Math.max(0, row.awalL + row.masukL - row.keluarL);
    row.akhirP = Math.max(0, row.awalP + row.masukP - row.keluarP);
    row.akhirTotal = row.akhirL + row.akhirP;

    grand.awalL += row.awalL;
    grand.awalP += row.awalP;
    grand.awalTotal += row.awalTotal;
    grand.masukL += row.masukL;
    grand.masukP += row.masukP;
    grand.masukTotal += row.masukTotal;
    grand.keluarL += row.keluarL;
    grand.keluarP += row.keluarP;
    grand.keluarTotal += row.keluarTotal;
    grand.akhirL += row.akhirL;
    grand.akhirP += row.akhirP;
    grand.akhirTotal += row.akhirTotal;

    rows.push(row);
  });

  return { rows, grand };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function downloadWorkbook(wb: ExcelJS.Workbook, filename: string) {
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBlobDownload(blob, filename);
}

export async function exportToExcel(state: AppState): Promise<void> {
  const id = state.identitas;
  const { rows: rombelRows, grand } = calculateRombelAggregation(state);
  const wb = new ExcelJS.Workbook();
  wb.creator = id.namaSekolah;
  wb.created = new Date();

  // Sheet 1: Profil & Identitas
  const ws1 = wb.addWorksheet('Profil_Identitas');
  ws1.columns = [{ width: 32 }, { width: 56 }];
  ws1.addRows([
    ['PROFIL & IDENTITAS SATUAN PENDIDIKAN'],
    ['Nama Satuan Pendidikan', id.namaSekolah],
    ['NPSN / NSS', `${id.npsn} / ${id.nss}`],
    ['Status / Kepemilikan', `${id.status} / ${id.kepemilikan}`],
    ['Kurikulum', id.kurikulum],
    ['Alamat Lengkap', `${id.alamat}, ${id.kecamatan}, ${id.kabupaten}, ${id.provinsi} ${id.kodePos}`],
    ['Kepala Sekolah', `${id.kepalaSekolah} (NIP. ${id.nipKepalaSekolah})`],
    ['Pangkat/Golongan', id.pangkatKepalaSekolah],
    ['Telepon / Email', `${id.telepon} / ${id.email}`],
    ['NPWP / Rekening BOS', `${id.npwp} / ${id.rekeningBos}`],
    ['Luas Tanah / Penyelenggaraan', `${id.luasTanah} m² / ${id.penyelenggaraan}`],
    [],
    ['RINGKASAN EKSEKUTIF PESERTA DIDIK'],
    ['Siswa Awal (Dapodik)', `L: ${grand.awalL} | P: ${grand.awalP} | Total: ${grand.awalTotal}`],
    ['Mutasi Masuk (+)', `L: ${grand.masukL} | P: ${grand.masukP} | Total: ${grand.masukTotal}`],
    ['Mutasi Keluar (-)', `L: ${grand.keluarL} | P: ${grand.keluarP} | Total: ${grand.keluarTotal}`],
    ['Jumlah Akhir Aktif', `L: ${grand.akhirL} | P: ${grand.akhirP} | Total: ${grand.akhirTotal}`],
  ]);

  // Sheet 2: Rekap Rombel & Mutasi
  const ws2 = wb.addWorksheet('Rekap_Rombel_Mutasi');
  ws2.columns = [
    { width: 5 },
    { width: 15 },
    { width: 30 },
    { width: 8 },
    { width: 8 },
    { width: 10 },
    { width: 9 },
    { width: 9 },
    { width: 10 },
    { width: 9 },
    { width: 9 },
    { width: 10 },
    { width: 9 },
    { width: 9 },
    { width: 10 },
  ];
  ws2.addRow([
    'No',
    'Nama Rombel',
    'Wali Kelas',
    'Awal L',
    'Awal P',
    'Awal Jml',
    'Masuk L',
    'Masuk P',
    'Masuk Jml',
    'Keluar L',
    'Keluar P',
    'Keluar Jml',
    'Akhir L',
    'Akhir P',
    'Akhir Jml',
  ]);
  rombelRows.forEach((r, i) => {
    ws2.addRow([
      i + 1,
      r.rombel,
      r.wali,
      r.awalL,
      r.awalP,
      r.awalTotal,
      r.masukL,
      r.masukP,
      r.masukTotal,
      r.keluarL,
      r.keluarP,
      r.keluarTotal,
      r.akhirL,
      r.akhirP,
      r.akhirTotal,
    ]);
  });
  ws2.addRow([
    '',
    'TOTAL KESELURUHAN',
    '',
    grand.awalL,
    grand.awalP,
    grand.awalTotal,
    grand.masukL,
    grand.masukP,
    grand.masukTotal,
    grand.keluarL,
    grand.keluarP,
    grand.keluarTotal,
    grand.akhirL,
    grand.akhirP,
    grand.akhirTotal,
  ]);

  // Sheet 3: Register Mutasi Siswa
  const ws3 = wb.addWorksheet('Register_Mutasi_Siswa');
  ws3.columns = [
    { width: 14 },
    { width: 14 },
    { width: 18 },
    { width: 30 },
    { width: 14 },
    { width: 6 },
    { width: 14 },
    { width: 30 },
    { width: 32 },
  ];
  ws3.addRow([
    'Jenis Mutasi',
    'Tanggal',
    'No. Surat',
    'Nama Siswa',
    'NISN',
    'JK',
    'Rombel',
    'Sekolah Asal / Tujuan',
    'Alasan / Keterangan',
  ]);
  const ws3Rows: any[][] = [
    ...state.mutasiMasuk.map((m) => [
      'MASUK (+)',
      m.tanggal,
      m.noSurat,
      m.nama,
      m.nisn || '-',
      m.jk,
      m.rombel,
      m.sekolahAsal,
      m.alasan,
    ]),
    ...state.mutasiKeluar.map((k) => [
      'KELUAR (-)',
      k.tanggal,
      k.noSurat,
      k.nama,
      k.nisn || '-',
      k.jk,
      k.rombel,
      k.sekolahTujuan,
      `${k.jenis} - ${k.alasan}`,
    ]),
  ];
  if (!ws3Rows.length) {
    ws3Rows.push([
      '-',
      '-',
      '-',
      'Belum ada transaksi mutasi masuk maupun mutasi keluar yang tercatat',
      '-',
      '-',
      '-',
      '-',
      '-',
    ]);
  }
  ws3.addRows(ws3Rows);

  // Sheet 4: Master Siswa, PTK & Prasarana (tanpa Riwayat Bantuan & tanpa Rekap Sarana Utama)
  const keluarIds = new Set(state.mutasiKeluar.map((k) => k.studentId));
  const allStudents = [
    ...state.masterStudents.map((s) => ({ ...s, sumber: 'Dapodik' })),
    ...state.mutasiMasuk.map((m) => ({
      ...m,
      nipd: '-',
      agama: 'Islam',
      alamat: '-',
      sumber: 'Mutasi Masuk',
    })),
  ];

  const ws4 = wb.addWorksheet('Master_Siswa_PTK_Prasarana');
  ws4.columns = [
    { width: 5 },
    { width: 32 },
    { width: 16 },
    { width: 10 },
    { width: 18 },
    { width: 20 },
    { width: 18 },
    { width: 16 },
    { width: 24 },
    { width: 24 },
    { width: 14 },
    { width: 8 },
    { width: 20 },
  ];
  ws4.addRows([
    ['DAFTAR PESERTA DIDIK (MASTER + MUTASI MASUK)'],
    [
      'No',
      'Nama Peserta Didik',
      'Rombel',
      'JK',
      'NISN',
      'NIK',
      'Tempat Lahir',
      'Tanggal Lahir',
      'Asal TK/Sekolah',
      'Sumber',
      'Status',
    ],
    ...allStudents.map((s, idx) => [
      idx + 1,
      s.nama,
      s.rombel,
      s.jk,
      s.nisn || '-',
      s.nik || '-',
      s.tempatLahir || '-',
      s.tanggalLahir || '-',
      s.sekolahAsal || '-',
      s.sumber,
      keluarIds.has(s.id) ? 'Mutasi Keluar' : 'Aktif',
    ]),
    [],
    ['DIREKTORI PENDIDIK & TENAGA KEPENDIDIKAN (PTK)'],
    [
      'No',
      'Nama Lengkap',
      'TTL',
      'JK',
      'NIP',
      'NUPTK',
      'Status',
      'Golongan',
      'Jabatan',
      'Tugas Tambahan',
      'Kelas',
      'JJM',
      'Sertifikasi',
    ],
    ...state.ptk.map((p, idx) => [
      p.no || idx + 1,
      p.nama,
      p.ttl,
      p.jk,
      p.nip,
      p.nuptk,
      p.status,
      p.gol,
      p.jabatan,
      p.tugas,
      p.kelas,
      p.jjm,
      p.sertifikasi,
    ]),
    [],
    ['DAFTAR PRASARANA & RUANGAN SEKOLAH'],
    ['No', 'Nama Ruang / Prasarana', 'Kategori', 'Ukuran / Kapasitas'],
    ...state.prasarana.map((pr, idx) => [idx + 1, pr.nama, pr.kategori, pr.ukuran]),
  ]);

  const dateSlug = new Date().toISOString().split('T')[0];
  await downloadWorkbook(wb, `Profil_Mutasi_Rombel_SDN_Sindangsari_04_${dateSlug}.xlsx`);
}

export async function downloadDapodikTemplate(
  type: 'pd' | 'ptk' | 'profil',
  format: 'xlsx' | 'json',
  identitas: SchoolIdentity
): Promise<void> {
  if (format === 'json') {
    let payload: any;
    if (type === 'pd') {
      payload = [
        {
          nama: 'CONTOH SISWA BARU',
          rombel: 'Kelas 1',
          nipd: '262701001',
          jk: 'L',
          nisn: '3190001234',
          tempatLahir: 'BEKASI',
          tanggalLahir: '2019-06-15',
          nik: '3216161506190001',
          agama: 'Islam',
          alamat: 'KP. PULO TANJUNG',
          sekolahAsal: 'KB TERBIT FAJAR',
        },
      ];
    } else if (type === 'ptk') {
      payload = [
        {
          nama: 'Nama Guru, S.Pd',
          ttl: 'Bekasi, 01-01-1990',
          jk: 'P',
          nip: '19900101 202321 2 001',
          nuptk: '1234567890123456',
          status: 'PPPK',
          gol: 'Ahli Pertama (IX)',
          jabatan: 'Guru Kelas',
          tugas: 'Wali Kelas 1',
          kelas: '1',
          jjm: 24,
          sertifikasi: 'Guru Kelas SD/MI',
        },
      ];
    } else {
      payload = identitas;
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `Template_Dapodik_${type}_SDN_Sindangsari_04.json`);
    return;
  }

  const wb = new ExcelJS.Workbook();
  if (type === 'pd') {
    const ws = wb.addWorksheet('Daftar PD');
    ws.addRows([
      ['Daftar Peserta Didik'],
      [identitas.namaSekolah],
      ['Kecamatan Kec. Cabangbungin, Kabupaten Kab. Bekasi, Provinsi Prov. Jawa Barat'],
      ['Tanggal Unduh: ' + new Date().toLocaleDateString('id-ID')],
      [
        'No',
        'Nama',
        'NIPD',
        'JK',
        'NISN',
        'Tempat Lahir',
        'Tanggal Lahir',
        'NIK',
        'Agama',
        'Alamat',
        'Rombel Saat Ini',
        'Sekolah Asal',
      ],
      ['', '', '', '', '', '', '', '', '', '', '', ''],
      [
        1,
        'CONTOH PESERTA DIDIK',
        '262701001',
        'L',
        '3190001234',
        'BEKASI',
        '2019-06-15',
        '3216161506190001',
        'Islam',
        'KP. PULO TANJUNG',
        'Kelas 1',
        'KB TERBIT FAJAR',
      ],
    ]);
  } else if (type === 'ptk') {
    const ws = wb.addWorksheet('Daftar PTK');
    ws.addRows([
      [
        'No',
        'Nama',
        'TTL',
        'JK',
        'NIP',
        'NUPTK',
        'Status',
        'Golongan',
        'Jabatan',
        'Tugas Tambahan',
        'Kelas',
        'JJM',
        'Sertifikasi',
      ],
      [
        1,
        'Nama Guru, S.Pd',
        'Bekasi, 01-01-1990',
        'P',
        '19900101 202321 2 001',
        '1234567890123456',
        'PPPK',
        'Ahli Pertama (IX)',
        'Guru Kelas',
        'Wali Kelas 1',
        '1',
        24,
        'Guru Kelas SD/MI',
      ],
    ]);
  } else {
    const ws = wb.addWorksheet('Profil');
    ws.addRow(['Field', 'Value']);
    Object.entries(identitas).forEach(([k, v]) => ws.addRow([k, v]));
  }

  await downloadWorkbook(wb, `Template_Dapodik_${type}_SDN_Sindangsari_04.xlsx`);
}

function normalizeHeader(h: unknown): string {
  return String(h || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function formatCellValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (val instanceof Date) {
    return val.toISOString().split('T')[0];
  }
  if (typeof val === 'object' && 'text' in (val as any)) {
    return String((val as any).text || '');
  }
  if (typeof val === 'object' && 'result' in (val as any)) {
    return String((val as any).result || '');
  }
  return String(val).trim();
}

function parseCsvToAoa(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === ',' || ch === ';') && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

export interface ParsedDapodikUpload {
  type: 'pd' | 'ptk' | 'profil';
  fileName: string;
  students?: StudentRecord[];
  ptk?: PtkRecord[];
  identitas?: Partial<SchoolIdentity>;
}

export async function parseDapodikUploadFile(
  file: File,
  importType: 'pd' | 'ptk' | 'profil'
): Promise<ParsedDapodikUpload> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (importType === 'pd') {
      const arr = Array.isArray(parsed) ? parsed : parsed.rows || parsed.students || [];
      const students: StudentRecord[] = arr
        .filter((r: any) => r && r.nama)
        .map((r: any, idx: number) => ({
          id: r.id || r.peserta_didik_id || `UPL-PD-${idx + 1}`,
          nama: String(r.nama).trim(),
          rombel: String(r.rombel || r.nama_rombel || 'Kelas 1').trim(),
          nipd: String(r.nipd || '').trim(),
          jk: String(r.jk || r.jenis_kelamin || 'L').toUpperCase().startsWith('P') ? 'P' : 'L',
          nisn: String(r.nisn || '').trim(),
          tempatLahir: String(r.tempatLahir || r.tempat_lahir || '').trim(),
          tanggalLahir: String(r.tanggalLahir || r.tanggal_lahir || '').trim(),
          nik: String(r.nik || '').trim(),
          agama: String(r.agama || 'Islam').trim(),
          alamat: String(r.alamat || r.alamat_jalan || '').trim(),
          sekolahAsal: String(r.sekolahAsal || r.sekolah_asal || '').trim(),
        }));
      return { type: 'pd', fileName: file.name, students };
    }
    if (importType === 'ptk') {
      const arr = Array.isArray(parsed) ? parsed : parsed.rows || parsed.ptk || [];
      const ptk: PtkRecord[] = arr
        .filter((r: any) => r && r.nama)
        .map((r: any, idx: number) => ({
          no: Number(r.no) || idx + 1,
          nama: String(r.nama).trim(),
          ttl: String(r.ttl || '-').trim(),
          jk: String(r.jk || 'L').toUpperCase().startsWith('P') ? 'P' : 'L',
          nip: String(r.nip || '-').trim(),
          nuptk: String(r.nuptk || '-').trim(),
          status: String(r.status || '').includes('PNS')
            ? 'PNS'
            : String(r.status || '').includes('PPPK')
              ? 'PPPK'
              : 'Honorer',
          gol: String(r.gol || '-').trim(),
          jabatan: String(r.jabatan || 'Guru').trim(),
          tugas: String(r.tugas || '-').trim(),
          kelas: String(r.kelas || '-').trim(),
          jjm: Number(r.jjm) || 0,
          sertifikasi: String(r.sertifikasi || '-').trim(),
        }));
      return { type: 'ptk', fileName: file.name, ptk };
    }
    return {
      type: 'profil',
      fileName: file.name,
      identitas: parsed.identitas || parsed,
    };
  }

  let aoa: string[][] = [];
  if (lower.endsWith('.csv')) {
    aoa = parseCsvToAoa(await file.text());
  } else {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.worksheets[0];
    if (!ws) throw new Error('Worksheet Excel tidak ditemukan.');
    ws.eachRow({ includeEmpty: true }, (row) => {
      const vals = Array.isArray(row.values) ? row.values.slice(1) : [];
      aoa.push(vals.map(formatCellValue));
    });
  }

  if (importType === 'pd') {
    let headerIdx = -1;
    for (let i = 0; i < Math.min(12, aoa.length); i++) {
      const rowNorm = aoa[i].map(normalizeHeader);
      if (
        rowNorm.includes('nama') &&
        (rowNorm.includes('nisn') || rowNorm.includes('jk') || rowNorm.includes('rombel saat ini'))
      ) {
        headerIdx = i;
        break;
      }
    }
    if (headerIdx === -1) {
      throw new Error('Header kolom Nama / NISN / Rombel tidak ditemukan pada file.');
    }

    const headers = aoa[headerIdx].map(normalizeHeader);
    const findCol = (...candidates: string[]) =>
      headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));

    const idxNama = findCol('nama');
    const idxNipd = findCol('nipd');
    const idxJk = findCol('jk', 'jenis kelamin');
    const idxNisn = findCol('nisn');
    const idxTempat = findCol('tempat lahir');
    const idxTgl = findCol('tanggal lahir');
    const idxNik = findCol('nik');
    const idxAgama = findCol('agama');
    const idxAlamat = findCol('alamat');
    const idxRombel = findCol('rombel saat ini', 'rombel');
    const idxAsal = findCol('sekolah asal', 'asal');

    const students: StudentRecord[] = [];
    for (let r = headerIdx + 1; r < aoa.length; r++) {
      const row = aoa[r];
      const nama = String(row[idxNama] || '').trim();
      if (!nama || nama.toLowerCase() === 'nama') continue;
      const rombel = idxRombel >= 0 ? String(row[idxRombel] || '').trim() : 'Kelas 1';
      if (!rombel && !String(row[idxNisn] || '').trim()) continue;

      students.push({
        id: `DAPO-${students.length + 1}`,
        nama,
        rombel: rombel || 'Kelas 1',
        nipd: idxNipd >= 0 ? String(row[idxNipd] || '').trim() : '',
        jk:
          idxJk >= 0 && String(row[idxJk] || '').trim().toUpperCase().startsWith('P')
            ? 'P'
            : 'L',
        nisn: idxNisn >= 0 ? String(row[idxNisn] || '').trim() : '',
        tempatLahir: idxTempat >= 0 ? String(row[idxTempat] || '').trim() : '',
        tanggalLahir: idxTgl >= 0 ? String(row[idxTgl] || '').trim() : '',
        nik: idxNik >= 0 ? String(row[idxNik] || '').trim() : '',
        agama: idxAgama >= 0 ? String(row[idxAgama] || 'Islam').trim() : 'Islam',
        alamat: idxAlamat >= 0 ? String(row[idxAlamat] || '').trim() : '',
        sekolahAsal: idxAsal >= 0 ? String(row[idxAsal] || '').trim() : '',
      });
    }
    return { type: 'pd', fileName: file.name, students };
  }

  if (importType === 'ptk') {
    let headerIdx = 0;
    for (let i = 0; i < Math.min(8, aoa.length); i++) {
      const rowNorm = aoa[i].map(normalizeHeader);
      if (rowNorm.some((c) => c.includes('nama'))) {
        headerIdx = i;
        break;
      }
    }
    const headers = aoa[headerIdx].map(normalizeHeader);
    const findCol = (...candidates: string[]) =>
      headers.findIndex((h) => candidates.some((c) => h === c || h.includes(c)));
    const idxNama = findCol('nama');
    const idxTtl = findCol('ttl', 'tempat');
    const idxJk = findCol('jk');
    const idxNip = findCol('nip');
    const idxNuptk = findCol('nuptk');
    const idxStatus = findCol('status');
    const idxGol = findCol('gol');
    const idxJab = findCol('jabatan');
    const idxTugas = findCol('tugas');
    const idxKelas = findCol('kelas');
    const idxJjm = findCol('jjm');
    const idxSert = findCol('sertifikasi');

    const ptk: PtkRecord[] = [];
    for (let r = headerIdx + 1; r < aoa.length; r++) {
      const row = aoa[r];
      const nama = idxNama >= 0 ? String(row[idxNama] || '').trim() : '';
      if (!nama) continue;
      const stRaw = idxStatus >= 0 ? String(row[idxStatus] || '').toUpperCase() : '';
      ptk.push({
        no: ptk.length + 1,
        nama,
        ttl: idxTtl >= 0 ? String(row[idxTtl] || '-').trim() : '-',
        jk: idxJk >= 0 && String(row[idxJk] || '').toUpperCase().startsWith('P') ? 'P' : 'L',
        nip: idxNip >= 0 ? String(row[idxNip] || '-').trim() || '-' : '-',
        nuptk: idxNuptk >= 0 ? String(row[idxNuptk] || '-').trim() || '-' : '-',
        status: stRaw.includes('PNS') ? 'PNS' : stRaw.includes('PPPK') ? 'PPPK' : 'Honorer',
        gol: idxGol >= 0 ? String(row[idxGol] || '-').trim() || '-' : '-',
        jabatan: idxJab >= 0 ? String(row[idxJab] || 'Guru').trim() : 'Guru',
        tugas: idxTugas >= 0 ? String(row[idxTugas] || '-').trim() : '-',
        kelas: idxKelas >= 0 ? String(row[idxKelas] || '-').trim() : '-',
        jjm: idxJjm >= 0 ? Number(row[idxJjm]) || 0 : 0,
        sertifikasi: idxSert >= 0 ? String(row[idxSert] || '-').trim() : '-',
      });
    }
    return { type: 'ptk', fileName: file.name, ptk };
  }

  const identitasPatch: Record<string, string> = {};
  aoa.slice(1).forEach((row) => {
    const key = String(row[0] || '').trim();
    const val = String(row[1] || '').trim();
    if (key && val) identitasPatch[key] = val;
  });
  return { type: 'profil', fileName: file.name, identitas: identitasPatch };
}

function stripDegrees(name: string): string {
  return name
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function mergeDapodikSyncIntoState(
  prev: AppState,
  payload: {
    syncedAt: string;
    data: {
      sekolah?: Partial<SchoolIdentity> | null;
      rombels?: Array<{
        nama: string;
        wali: string;
        ruang: string;
        isReguler: boolean;
      }>;
      students?: StudentRecord[];
      ptk?: Array<{
        no: number;
        nama: string;
        ttl: string;
        jk: 'L' | 'P';
        nip: string;
        nuptk: string;
        status: 'PNS' | 'PPPK' | 'Honorer';
        gol: string;
        jabatan: string;
        pendidikan?: string;
      }>;
    };
  },
  keepLocalMutasi: boolean
): AppState {
  const next: AppState = {
    ...prev,
    meta: { ...prev.meta },
    identitas: { ...prev.identitas },
    waliKelasMap: { ...prev.waliKelasMap },
    ptk: prev.ptk.map((p) => ({ ...p })),
    masterStudents: prev.masterStudents.map((s) => ({ ...s })),
    mutasiMasuk: keepLocalMutasi ? prev.mutasiMasuk.map((m) => ({ ...m })) : [],
    mutasiKeluar: keepLocalMutasi ? prev.mutasiKeluar.map((k) => ({ ...k })) : [],
  };

  if (payload.data.sekolah) {
    next.identitas = {
      ...next.identitas,
      ...payload.data.sekolah,
    };
  }

  if (Array.isArray(payload.data.rombels) && payload.data.rombels.length > 0) {
    const regulerRombels = payload.data.rombels.filter((r) => r.isReguler);
    if (regulerRombels.length > 0) {
      const updatedMap: Record<string, string> = {};
      regulerRombels.forEach((r) => {
        const existingWali = prev.waliKelasMap[r.nama];
        if (existingWali && stripDegrees(existingWali) === stripDegrees(r.wali)) {
          updatedMap[r.nama] = existingWali;
        } else {
          updatedMap[r.nama] = r.wali || existingWali || 'Belum Ditentukan';
        }
      });
      next.waliKelasMap = updatedMap;
    }
  }

  if (Array.isArray(payload.data.students) && payload.data.students.length > 0) {
    const sortedStudents = [...payload.data.students].sort((a, b) => {
      const cmpR = a.rombel.localeCompare(b.rombel, 'id', { numeric: true });
      if (cmpR !== 0) return cmpR;
      return a.nama.localeCompare(b.nama, 'id');
    });
    next.masterStudents = sortedStudents;

    if (keepLocalMutasi && next.mutasiKeluar.length > 0) {
      next.mutasiKeluar = next.mutasiKeluar.map((k) => {
        const matched = sortedStudents.find(
          (s) =>
            s.id === k.studentId ||
            (k.nisn && k.nisn !== '-' && s.nisn === k.nisn) ||
            s.nama.toLowerCase() === k.nama.toLowerCase()
        );
        return matched ? { ...k, studentId: matched.id } : k;
      });
    }
  }

  if (Array.isArray(payload.data.ptk) && payload.data.ptk.length > 0) {
    const mergedPtk: PtkRecord[] = [];
    const matchedBaseNames = new Set<string>();

    payload.data.ptk.forEach((dPtk, idx) => {
      const base = stripDegrees(dPtk.nama);
      matchedBaseNames.add(base);
      const existing = prev.ptk.find(
        (p) =>
          (p.nuptk && p.nuptk !== '-' && p.nuptk === dPtk.nuptk) ||
          stripDegrees(p.nama) === base
      );

      const waliEntry = Object.entries(next.waliKelasMap).find(
        ([, waliName]) => stripDegrees(waliName) === base
      );

      mergedPtk.push({
        no: idx + 1,
        nama: existing ? existing.nama : dPtk.nama,
        ttl: dPtk.ttl !== '-' ? dPtk.ttl : existing?.ttl || '-',
        jk: dPtk.jk,
        nip: dPtk.nip !== '-' ? dPtk.nip : existing?.nip || '-',
        nuptk: dPtk.nuptk !== '-' ? dPtk.nuptk : existing?.nuptk || '-',
        status: dPtk.status,
        gol: dPtk.gol !== '-' ? dPtk.gol : existing?.gol || '-',
        jabatan: dPtk.jabatan || existing?.jabatan || 'Guru',
        tugas: existing?.tugas || (waliEntry ? `Wali ${waliEntry[0]}` : dPtk.jabatan),
        kelas: existing?.kelas || (waliEntry ? waliEntry[0].replace(/^Kelas\s+/i, '') : '-'),
        jjm: existing?.jjm ?? 24,
        sertifikasi: existing?.sertifikasi || '-',
      });
    });

    prev.ptk.forEach((p) => {
      const base = stripDegrees(p.nama);
      if (!matchedBaseNames.has(base) && p.status === 'Honorer') {
        mergedPtk.push({ ...p, no: mergedPtk.length + 1 });
      }
    });

    mergedPtk.sort((a, b) => {
      if (a.jabatan.toLowerCase().includes('kepala')) return -1;
      if (b.jabatan.toLowerCase().includes('kepala')) return 1;
      const order = { PNS: 1, PPPK: 2, Honorer: 3 };
      return order[a.status] - order[b.status];
    });
    next.ptk = mergedPtk.map((p, i) => ({ ...p, no: i + 1 }));
  }

  const nowStr = formatTimestampIndo(new Date(payload.syncedAt));
  next.meta.lastUpdated = nowStr;
  next.meta.lastDapodikSync = nowStr;
  next.meta.sourceText = `Sinkronisasi Dapodik Online (${next.masterStudents.length} Siswa & ${next.ptk.length} PTK)`;

  return next;
}
