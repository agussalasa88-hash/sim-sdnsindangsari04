import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Search,
  Trash2,
  Undo2,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import {
  AppState,
  MutasiKeluarRecord,
  MutasiMasukRecord,
  RombelAggregationResult,
} from '../types/school';

interface MutasiTabProps {
  state: AppState;
  aggregation?: RombelAggregationResult;
  onAddMasuk?: (entry: MutasiMasukRecord) => void;
  onDeleteMasuk?: (id: string) => void;
  onAddKeluar?: (entry: MutasiKeluarRecord) => void;
  onDeleteKeluar?: (id: string) => void;
  // Alias kompatibilitas jika dipanggil dengan nama prop lama
  onAddMutasiMasuk?: (entry: MutasiMasukRecord) => void;
  onDeleteMutasiMasuk?: (id: string) => void;
  onAddMutasiKeluar?: (entry: MutasiKeluarRecord) => void;
  onDeleteMutasiKeluar?: (id: string) => void;
}

const DEFAULT_ROMBEL_LIST = [
  'Kelas 1',
  'Kelas 2',
  'Kelas 3',
  'Kelas 4',
  'Kelas 5',
  'Kelas 6',
];

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

export function MutasiTab({
  state,
  onAddMasuk,
  onDeleteMasuk,
  onAddKeluar,
  onDeleteKeluar,
  onAddMutasiMasuk,
  onDeleteMutasiMasuk,
  onAddMutasiKeluar,
  onDeleteMutasiKeluar,
}: MutasiTabProps) {
  const addMasukFn = onAddMasuk || onAddMutasiMasuk;
  const deleteMasukFn = onDeleteMasuk || onDeleteMutasiMasuk;
  const addKeluarFn = onAddKeluar || onAddMutasiKeluar;
  const deleteKeluarFn = onDeleteKeluar || onDeleteMutasiKeluar;

  const [mode, setMode] = useState<'masuk' | 'keluar'>('keluar');
  const [formError, setFormError] = useState<string | null>(null);

  const rombelOptions = useMemo(() => {
    const fromState = Array.from(
      new Set(state.masterStudents.map((s) => s.rombel).filter(Boolean))
    );
    return fromState.length > 0 ? fromState : DEFAULT_ROMBEL_LIST;
  }, [state.masterStudents]);

  // State form Mutasi Masuk
  const [masukNama, setMasukNama] = useState('');
  const [masukJk, setMasukJk] = useState<'L' | 'P'>('L');
  const [masukNisn, setMasukNisn] = useState('');
  const [masukNik, setMasukNik] = useState('');
  const [masukRombel, setMasukRombel] = useState<string>('Kelas 1');
  const [masukTanggal, setMasukTanggal] = useState<string>(todayIso());
  const [masukNoSurat, setMasukNoSurat] = useState('');
  const [masukAsal, setMasukAsal] = useState('');
  const [masukAlasan, setMasukAlasan] = useState('');

  // State form Mutasi Keluar
  const [searchSiswa, setSearchSiswa] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [keluarTanggal, setKeluarTanggal] = useState<string>(todayIso());
  const [keluarNoSurat, setKeluarNoSurat] = useState('');
  const [keluarJenis, setKeluarJenis] = useState('Pindah Sekolah (Mutasi Keluar)');
  const [keluarTujuan, setKeluarTujuan] = useState('');
  const [keluarAlasan, setKeluarAlasan] = useState('');

  // Filter register
  const [registerSearch, setRegisterSearch] = useState('');

  const keluarIds = useMemo(
    () => new Set(state.mutasiKeluar.map((k) => k.studentId)),
    [state.mutasiKeluar]
  );

  const activeStudents = useMemo(
    () => state.masterStudents.filter((s) => !keluarIds.has(s.id)),
    [state.masterStudents, keluarIds]
  );

  const filteredActiveStudents = useMemo(() => {
    const q = searchSiswa.trim().toLowerCase();
    if (!q) return activeStudents.slice(0, 25);
    return activeStudents
      .filter(
        (s) =>
          s.nama.toLowerCase().includes(q) ||
          s.rombel.toLowerCase().includes(q) ||
          (s.nisn || '').toLowerCase().includes(q)
      )
      .slice(0, 25);
  }, [activeStudents, searchSiswa]);

  const selectedStudent = useMemo(
    () => activeStudents.find((s) => s.id === selectedStudentId) || null,
    [activeStudents, selectedStudentId]
  );

  const handleSubmitMasuk = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!masukNama.trim() || !masukAsal.trim()) {
      setFormError('Nama siswa dan sekolah asal wajib diisi.');
      return;
    }
    if (typeof addMasukFn !== 'function') {
      setFormError('Handler simpan mutasi masuk tidak tersedia.');
      return;
    }

    const record: MutasiMasukRecord = {
      id: `MM-${Date.now()}`,
      nama: masukNama.trim().toUpperCase(),
      jk: masukJk,
      nisn: masukNisn.trim(),
      nik: masukNik.trim(),
      rombel: masukRombel,
      tanggalMasuk: masukTanggal || todayIso(),
      noSurat: masukNoSurat.trim(),
      asalSekolah: masukAsal.trim(),
      alasan: masukAlasan.trim(),
    };

    addMasukFn(record);
    setMasukNama('');
    setMasukNisn('');
    setMasukNik('');
    setMasukNoSurat('');
    setMasukAsal('');
    setMasukAlasan('');
  };

  const handleSubmitKeluar = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const target =
      selectedStudent ||
      activeStudents.find((s) =>
        `${s.nama} (${s.rombel})`.toLowerCase().includes(searchSiswa.trim().toLowerCase())
      );

    if (!target) {
      setFormError('Pilih siswa aktif dari daftar pencarian terlebih dahulu.');
      return;
    }
    if (!keluarTujuan.trim()) {
      setFormError('Sekolah tujuan / keterangan tujuan wajib diisi.');
      return;
    }
    if (typeof addKeluarFn !== 'function') {
      setFormError('Handler simpan mutasi keluar tidak tersedia.');
      return;
    }

    const record: MutasiKeluarRecord = {
      id: `MK-${Date.now()}`,
      studentId: target.id,
      nama: target.nama,
      jk: target.jk,
      nisn: target.nisn || '',
      rombel: target.rombel,
      tanggalKeluar: keluarTanggal || todayIso(),
      noSurat: keluarNoSurat.trim(),
      jenisMutasi: keluarJenis,
      tujuanSekolah: keluarTujuan.trim(),
      alasan: keluarAlasan.trim(),
    };

    addKeluarFn(record);
    setSelectedStudentId('');
    setSearchSiswa('');
    setKeluarNoSurat('');
    setKeluarTujuan('');
    setKeluarAlasan('');
  };

  const filteredMasuk = useMemo(() => {
    const q = registerSearch.trim().toLowerCase();
    if (!q) return state.mutasiMasuk;
    return state.mutasiMasuk.filter(
      (m) =>
        m.nama.toLowerCase().includes(q) ||
        m.rombel.toLowerCase().includes(q) ||
        (m.asalSekolah || '').toLowerCase().includes(q)
    );
  }, [state.mutasiMasuk, registerSearch]);

  const filteredKeluar = useMemo(() => {
    const q = registerSearch.trim().toLowerCase();
    if (!q) return state.mutasiKeluar;
    return state.mutasiKeluar.filter(
      (k) =>
        k.nama.toLowerCase().includes(q) ||
        k.rombel.toLowerCase().includes(q) ||
        (k.tujuanSekolah || '').toLowerCase().includes(q)
    );
  }, [state.mutasiKeluar, registerSearch]);

  return (
    <div className="space-y-5">
      {/* Switcher Mode */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('masuk');
              setFormError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              mode === 'masuk'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Mutasi Siswa Masuk ({state.mutasiMasuk.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('keluar');
              setFormError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              mode === 'keluar'
                ? 'bg-rose-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <UserMinus className="w-4 h-4" />
            <span>Mutasi Siswa Keluar ({state.mutasiKeluar.length})</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Setiap transaksi otomatis memperbarui Dashboard, Rekap Rombel, dan Master Siswa.</span>
        </div>
      </div>

      {formError && (
        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kolom Kiri: Form */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          {mode === 'masuk' ? (
            <form onSubmit={handleSubmitMasuk} className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-sm text-slate-900">Catat Mutasi Siswa Masuk</h2>
                  <p className="text-xs text-slate-500">Menambah jumlah rombel tujuan</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Siswa *
                </label>
                <input
                  type="text"
                  required
                  value={masukNama}
                  onChange={(e) => setMasukNama(e.target.value)}
                  placeholder="Contoh: AHMAD FAUZI"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Kelamin *
                  </label>
                  <select
                    value={masukJk}
                    onChange={(e) => setMasukJk(e.target.value as 'L' | 'P')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rombel Tujuan *
                  </label>
                  <select
                    value={masukRombel}
                    onChange={(e) => setMasukRombel(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {rombelOptions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NISN</label>
                  <input
                    type="text"
                    value={masukNisn}
                    onChange={(e) => setMasukNisn(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NIK</label>
                  <input
                    type="text"
                    value={masukNik}
                    onChange={(e) => setMasukNik(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Masuk *
                  </label>
                  <input
                    type="date"
                    required
                    value={masukTanggal}
                    onChange={(e) => setMasukTanggal(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Surat Pindah
                  </label>
                  <input
                    type="text"
                    value={masukNoSurat}
                    onChange={(e) => setMasukNoSurat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sekolah Asal *
                </label>
                <input
                  type="text"
                  required
                  value={masukAsal}
                  onChange={(e) => setMasukAsal(e.target.value)}
                  placeholder="Nama SD asal"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan / Alasan
                </label>
                <input
                  type="text"
                  value={masukAlasan}
                  onChange={(e) => setMasukAlasan(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                Simpan Mutasi Masuk &amp; Tambah Rombel
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmitKeluar} className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
                  <UserMinus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-sm text-slate-900">Catat Mutasi Siswa Keluar</h2>
                  <p className="text-xs text-slate-500">
                    Pilih dari database siswa aktif untuk mencatat keluar/pindah
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cari Siswa Aktif *
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchSiswa}
                    onChange={(e) => {
                      setSearchSiswa(e.target.value);
                      setSelectedStudentId('');
                    }}
                    placeholder="Ketik nama, rombel, atau NISN..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                {searchSiswa.trim() && !selectedStudent && (
                  <div className="mt-1.5 max-h-40 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 bg-white">
                    {filteredActiveStudents.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-500">
                        Siswa aktif tidak ditemukan.
                      </div>
                    ) : (
                      filteredActiveStudents.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedStudentId(s.id);
                            setSearchSiswa(`${s.nama} (${s.rombel})`);
                          }}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-semibold text-slate-800">{s.nama}</span>
                          <span className="text-slate-500">{s.rombel}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {selectedStudent && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">{selectedStudent.nama}</div>
                    <div className="text-slate-500 font-mono">
                      NISN: {selectedStudent.nisn || '-'} · JK:{' '}
                      {selectedStudent.jk === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </div>
                  </div>
                  <span className="text-sky-700 font-semibold">{selectedStudent.rombel}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Keluar *
                  </label>
                  <input
                    type="date"
                    required
                    value={keluarTanggal}
                    onChange={(e) => setKeluarTanggal(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Surat Keterangan
                  </label>
                  <input
                    type="text"
                    value={keluarNoSurat}
                    onChange={(e) => setKeluarNoSurat(e.target.value)}
                    placeholder="421.2/088/2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenis Mutasi Keluar *
                </label>
                <select
                  value={keluarJenis}
                  onChange={(e) => setKeluarJenis(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="Pindah Sekolah (Mutasi Keluar)">
                    Pindah Sekolah (Mutasi Keluar)
                  </option>
                  <option value="Keluar / Mengundurkan Diri">Keluar / Mengundurkan Diri</option>
                  <option value="Lulus / Tamat">Lulus / Tamat</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sekolah Tujuan / Keterangan Tujuan *
                </label>
                <input
                  type="text"
                  required
                  value={keluarTujuan}
                  onChange={(e) => setKeluarTujuan(e.target.value)}
                  placeholder="Nama SD tujuan"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alasan Mutasi Keluar
                </label>
                <input
                  type="text"
                  value={keluarAlasan}
                  onChange={(e) => setKeluarAlasan(e.target.value)}
                  placeholder="Pindah tempat tinggal mengikuti orang tua"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <UserMinus className="w-4 h-4" />
                <span>Simpan Mutasi Keluar &amp; Kurangi Rombel</span>
              </button>
            </form>
          )}
        </div>

        {/* Kolom Kanan: Buku Register */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-sm text-slate-900">
                {mode === 'masuk'
                  ? 'Buku Register Mutasi Siswa Masuk'
                  : 'Buku Register Mutasi Siswa Keluar'}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === 'masuk'
                  ? 'Daftar siswa baru/pindahan yang masuk ke sekolah'
                  : 'Daftar siswa yang keluar/pindah dari sekolah'}
              </p>
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={registerSearch}
                onChange={(e) => setRegisterSearch(e.target.value)}
                placeholder="Cari nama / sekolah tujuan"
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Tanggal &amp; Surat</th>
                  <th className="py-2.5 px-3">Nama Siswa</th>
                  <th className="py-2.5 px-3">Rombel</th>
                  <th className="py-2.5 px-3">Jenis &amp; Tujuan</th>
                  <th className="py-2.5 px-3 text-right">Batalkan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mode === 'masuk' ? (
                  filteredMasuk.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        Belum ada catatan mutasi masuk pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    filteredMasuk.map((m) => (
                      <tr key={m.id}>
                        <td className="py-2.5 px-3 tabular-nums">
                          <div className="font-semibold text-slate-800">{m.tanggalMasuk}</div>
                          <div className="text-[11px] text-slate-500">{m.noSurat || '-'}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">{m.nama}</div>
                          <div className="text-[11px] text-slate-500">
                            {m.jk} · NISN {m.nisn || '-'}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">{m.rombel}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">Mutasi Masuk</div>
                          <div className="text-[11px] text-slate-500">{m.asalSekolah}</div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteMasukFn?.(m.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )
                ) : filteredKeluar.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      Belum ada catatan mutasi keluar pada periode ini.
                    </td>
                  </tr>
                ) : (
                  filteredKeluar.map((k) => (
                    <tr key={k.id}>
                      <td className="py-2.5 px-3 tabular-nums">
                        <div className="font-semibold text-slate-800">{k.tanggalKeluar}</div>
                        <div className="text-[11px] text-slate-500">{k.noSurat || '-'}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">{k.nama}</div>
                        <div className="text-[11px] text-slate-500">
                          {k.jk} · NISN {k.nisn || '-'}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">{k.rombel}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-800">{k.jenisMutasi}</div>
                        <div className="text-[11px] text-slate-500">{k.tujuanSekolah}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteKeluarFn?.(k.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                          <span>Pulihkan</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
