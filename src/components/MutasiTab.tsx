import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, Trash2, UserMinus, UserPlus, X } from 'lucide-react';
import { AppState, MutasiKeluarRecord, MutasiMasukRecord, StudentRecord } from '../types/school';
import { formatDateIndo, getUniqueRombels } from '../utils/schoolLogic';

interface MutasiTabProps {
  state: AppState;
  onAddMutasiMasuk: (entry: MutasiMasukRecord) => void;
  onDeleteMutasiMasuk: (id: string) => void;
  onAddMutasiKeluar: (entry: MutasiKeluarRecord) => void;
  onDeleteMutasiKeluar: (id: string) => void;
}

export function MutasiTab({
  state,
  onAddMutasiMasuk,
  onDeleteMutasiMasuk,
  onAddMutasiKeluar,
  onDeleteMutasiKeluar,
}: MutasiTabProps) {
  const [subTab, setSubTab] = useState<'masuk' | 'keluar'>('masuk');
  const today = new Date().toISOString().split('T')[0];
  const rombels = useMemo(() => getUniqueRombels(state), [state]);

  // Mutasi Masuk Form State
  const [masukTanggal, setMasukTanggal] = useState(today);
  const [masukSurat, setMasukSurat] = useState('');
  const [masukNama, setMasukNama] = useState('');
  const [masukNisn, setMasukNisn] = useState('');
  const [masukNik, setMasukNik] = useState('');
  const [masukJk, setMasukJk] = useState<'L' | 'P'>('L');
  const [masukRombel, setMasukRombel] = useState(rombels[0] || 'Kelas 1');
  const [masukTempatLahir, setMasukTempatLahir] = useState('BEKASI');
  const [masukTanggalLahir, setMasukTanggalLahir] = useState('');
  const [masukSekolahAsal, setMasukSekolahAsal] = useState('');
  const [masukAlasan, setMasukAlasan] = useState('');
  const [searchMasuk, setSearchMasuk] = useState('');

  // Mutasi Keluar Form State
  const [keluarSearch, setKeluarSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [keluarTanggal, setKeluarTanggal] = useState(today);
  const [keluarSurat, setKeluarSurat] = useState('');
  const [keluarJenis, setKeluarJenis] = useState('Pindah Sekolah');
  const [keluarTujuan, setKeluarTujuan] = useState('');
  const [keluarAlasan, setKeluarAlasan] = useState('');
  const [searchKeluar, setSearchKeluar] = useState('');

  const activePool = useMemo(() => {
    const keluarIds = new Set(state.mutasiKeluar.map((k) => k.studentId));
    const masukAsStudents: StudentRecord[] = state.mutasiMasuk.map((m) => ({
      id: m.id,
      nama: m.nama,
      rombel: m.rombel,
      nipd: '-',
      jk: m.jk,
      nisn: m.nisn,
      tempatLahir: m.tempatLahir,
      tanggalLahir: m.tanggalLahir,
      nik: m.nik,
      agama: 'Islam',
      alamat: '-',
      sekolahAsal: m.sekolahAsal,
    }));
    return [...state.masterStudents, ...masukAsStudents].filter((s) => !keluarIds.has(s.id));
  }, [state.masterStudents, state.mutasiMasuk, state.mutasiKeluar]);

  const autocompleteMatches = useMemo(() => {
    const q = keluarSearch.trim().toLowerCase();
    return activePool
      .filter(
        (s) =>
          s.nama.toLowerCase().includes(q) ||
          s.nisn.toLowerCase().includes(q) ||
          s.rombel.toLowerCase().includes(q)
      )
      .slice(0, 25);
  }, [activePool, keluarSearch]);

  const filteredMasuk = useMemo(() => {
    const q = searchMasuk.trim().toLowerCase();
    if (!q) return state.mutasiMasuk;
    return state.mutasiMasuk.filter(
      (m) =>
        m.nama.toLowerCase().includes(q) ||
        m.sekolahAsal.toLowerCase().includes(q) ||
        m.rombel.toLowerCase().includes(q)
    );
  }, [state.mutasiMasuk, searchMasuk]);

  const filteredKeluar = useMemo(() => {
    const q = searchKeluar.trim().toLowerCase();
    if (!q) return state.mutasiKeluar;
    return state.mutasiKeluar.filter(
      (k) =>
        k.nama.toLowerCase().includes(q) ||
        k.sekolahTujuan.toLowerCase().includes(q) ||
        k.rombel.toLowerCase().includes(q)
    );
  }, [state.mutasiKeluar, searchKeluar]);

  const handleSubmitMasuk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!masukNama.trim() || !masukSekolahAsal.trim()) return;

    onAddMutasiMasuk({
      id: `MM-${Date.now()}`,
      tanggal: masukTanggal,
      noSurat: masukSurat.trim() || '-',
      nama: masukNama.trim().toUpperCase(),
      nisn: masukNisn.trim() || '-',
      nik: masukNik.trim() || '-',
      jk: masukJk,
      rombel: masukRombel,
      tempatLahir: masukTempatLahir.trim() || 'BEKASI',
      tanggalLahir: masukTanggalLahir || '-',
      sekolahAsal: masukSekolahAsal.trim().toUpperCase(),
      alasan: masukAlasan.trim() || 'Pindah Domisili',
    });

    setMasukSurat('');
    setMasukNama('');
    setMasukNisn('');
    setMasukNik('');
    setMasukTanggalLahir('');
    setMasukSekolahAsal('');
    setMasukAlasan('');
  };

  const handleSubmitKeluar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !keluarTujuan.trim()) return;

    onAddMutasiKeluar({
      id: `MK-${Date.now()}`,
      studentId: selectedStudent.id,
      nama: selectedStudent.nama,
      nisn: selectedStudent.nisn || '-',
      nik: selectedStudent.nik || '-',
      jk: selectedStudent.jk,
      rombel: selectedStudent.rombel,
      tanggal: keluarTanggal,
      noSurat: keluarSurat.trim() || '-',
      jenis: keluarJenis,
      sekolahTujuan: keluarTujuan.trim().toUpperCase(),
      alasan: keluarAlasan.trim() || '-',
    });

    setSelectedStudent(null);
    setKeluarSearch('');
    setKeluarSurat('');
    setKeluarTujuan('');
    setKeluarAlasan('');
  };

  return (
    <div className="space-y-6">
      {/* Sub Navigation */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('masuk')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
              subTab === 'masuk'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Mutasi Siswa Masuk ({state.mutasiMasuk.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('keluar')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
              subTab === 'keluar'
                ? 'bg-rose-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <UserMinus className="w-4 h-4" />
            <span>Mutasi Siswa Keluar ({state.mutasiKeluar.length})</span>
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Setiap transaksi otomatis memperbarui Dashboard, Rekap Rombel, dan Master Siswa.
        </p>
      </div>

      {subTab === 'masuk' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Masuk */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 h-fit">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Catat Mutasi Siswa Masuk</h2>
                <p className="text-xs text-slate-500">
                  Siswa pindahan baru otomatis masuk ke rombel tujuan
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitMasuk} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Masuk <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={masukTanggal}
                    onChange={(e) => setMasukTanggal(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Surat Pindah
                  </label>
                  <input
                    type="text"
                    value={masukSurat}
                    onChange={(e) => setMasukSurat(e.target.value)}
                    placeholder="421.2/045/2026"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Siswa <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={masukNama}
                  onChange={(e) => setMasukNama(e.target.value)}
                  placeholder="Nama sesuai akta/ijazah"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none uppercase"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NISN</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={masukNisn}
                    onChange={(e) => setMasukNisn(e.target.value)}
                    placeholder="10 digit NISN"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NIK</label>
                  <input
                    type="text"
                    maxLength={16}
                    value={masukNik}
                    onChange={(e) => setMasukNik(e.target.value)}
                    placeholder="16 digit NIK"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Kelamin <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={masukJk}
                    onChange={(e) => setMasukJk(e.target.value as 'L' | 'P')}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none bg-white"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Diterima di Rombel <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={masukRombel}
                    onChange={(e) => setMasukRombel(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none bg-white"
                  >
                    {rombels.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tempat Lahir
                  </label>
                  <input
                    type="text"
                    value={masukTempatLahir}
                    onChange={(e) => setMasukTempatLahir(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={masukTanggalLahir}
                    onChange={(e) => setMasukTanggalLahir(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sekolah Asal <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={masukSekolahAsal}
                  onChange={(e) => setMasukSekolahAsal(e.target.value)}
                  placeholder="Contoh: SDN SINDANGJAYA 02"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterangan / Alasan Pindah
                </label>
                <input
                  type="text"
                  value={masukAlasan}
                  onChange={(e) => setMasukAlasan(e.target.value)}
                  placeholder="Ikut orang tua pindah domisili"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Simpan Mutasi Masuk & Perbarui Rombel
              </button>
            </form>
          </div>

          {/* Register Masuk */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Buku Register Mutasi Siswa Masuk
                </h3>
                <p className="text-xs text-slate-500">Daftar siswa pindahan yang diterima</p>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchMasuk}
                  onChange={(e) => setSearchMasuk(e.target.value)}
                  placeholder="Cari nama / sekolah asal..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-600 outline-none"
                />
              </div>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Tanggal & Surat</th>
                    <th className="py-3 px-4">Nama Siswa & NISN</th>
                    <th className="py-3 px-3 text-center">JK</th>
                    <th className="py-3 px-3">Rombel</th>
                    <th className="py-3 px-4">Sekolah Asal</th>
                    <th className="py-3 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMasuk.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        Belum ada catatan mutasi masuk pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    filteredMasuk.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">
                            {formatDateIndo(m.tanggal)}
                          </div>
                          <div className="text-[11px] text-slate-500">Surat: {m.noSurat}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{m.nama}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            NISN: {m.nisn || '-'}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center font-semibold">
                          <span className={m.jk === 'L' ? 'text-sky-700' : 'text-rose-700'}>
                            {m.jk}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-semibold text-emerald-700 whitespace-nowrap">
                          {m.rombel}
                        </td>
                        <td className="py-3 px-4 text-slate-700">{m.sekolahAsal}</td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDeleteMutasiMasuk(m.id)}
                            title="Hapus catatan mutasi masuk"
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Keluar */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 h-fit">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center border border-rose-200">
                <UserMinus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Catat Mutasi Siswa Keluar</h2>
                <p className="text-xs text-slate-500">
                  Pilih dari database siswa aktif untuk mencatat keluar/pindah
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitKeluar} className="space-y-4">
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cari Siswa Aktif <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={keluarSearch}
                    onFocus={() => setShowDropdown(true)}
                    onChange={(e) => {
                      setKeluarSearch(e.target.value);
                      setShowDropdown(true);
                    }}
                    placeholder="Ketik nama atau NISN siswa..."
                    className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-600 outline-none"
                  />
                  {selectedStudent && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStudent(null);
                        setKeluarSearch('');
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {showDropdown && (
                  <div className="mt-1 max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg divide-y divide-slate-100 z-20 relative">
                    {autocompleteMatches.length === 0 ? (
                      <div className="p-3 text-xs text-slate-400 text-center">
                        Tidak ditemukan siswa aktif yang cocok.
                      </div>
                    ) : (
                      autocompleteMatches.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedStudent(s);
                            setKeluarSearch(`${s.nama} (${s.rombel})`);
                            setShowDropdown(false);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-sky-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div>
                            <div className="text-xs font-bold text-slate-900">{s.nama}</div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              NISN: {s.nisn || '-'} · JK: {s.jk}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-sky-700 shrink-0">
                            {s.rombel}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {selectedStudent && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{selectedStudent.nama}</span>
                    <span className="font-semibold text-sky-800">{selectedStudent.rombel}</span>
                  </div>
                  <div className="text-slate-600 font-mono tabular-nums">
                    NISN: {selectedStudent.nisn || '-'} · JK:{' '}
                    {selectedStudent.jk === 'L' ? 'Laki-laki' : 'Perempuan'} · NIK:{' '}
                    {selectedStudent.nik || '-'}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Keluar <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={keluarTanggal}
                    onChange={(e) => setKeluarTanggal(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Surat Keterangan
                  </label>
                  <input
                    type="text"
                    value={keluarSurat}
                    onChange={(e) => setKeluarSurat(e.target.value)}
                    placeholder="421.2/088/2026"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenis Mutasi Keluar <span className="text-rose-600">*</span>
                </label>
                <select
                  value={keluarJenis}
                  onChange={(e) => setKeluarJenis(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-600 outline-none bg-white"
                >
                  <option value="Pindah Sekolah">Pindah Sekolah (Mutasi Keluar)</option>
                  <option value="Mengundurkan Diri">Mengundurkan Diri</option>
                  <option value="Lulus / Tamat">Lulus / Tamat</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sekolah Tujuan / Keterangan Tujuan <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={keluarTujuan}
                  onChange={(e) => setKeluarTujuan(e.target.value)}
                  placeholder="Contoh: SDN SUKADARMA 01"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-600 outline-none"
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
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-600 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedStudent}
                className="w-full py-2.5 px-4 rounded-lg bg-rose-700 hover:bg-rose-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <UserMinus className="w-4 h-4" />
                Simpan Mutasi Keluar & Kurangi Rombel
              </button>
            </form>
          </div>

          {/* Register Keluar */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Buku Register Mutasi Siswa Keluar
                </h3>
                <p className="text-xs text-slate-500">
                  Daftar siswa yang keluar/pindah dari sekolah
                </p>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchKeluar}
                  onChange={(e) => setSearchKeluar(e.target.value)}
                  placeholder="Cari nama / sekolah tujuan..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-600 outline-none"
                />
              </div>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Tanggal & Surat</th>
                    <th className="py-3 px-4">Nama Siswa</th>
                    <th className="py-3 px-3">Rombel</th>
                    <th className="py-3 px-4">Jenis & Tujuan</th>
                    <th className="py-3 px-3 text-center">Batalkan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredKeluar.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-400">
                        Belum ada catatan mutasi keluar pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    filteredKeluar.map((k) => (
                      <tr key={k.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-800">
                            {formatDateIndo(k.tanggal)}
                          </div>
                          <div className="text-[11px] text-slate-500">Surat: {k.noSurat}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{k.nama}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            NISN: {k.nisn} · JK: {k.jk}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-rose-700 whitespace-nowrap">
                          {k.rombel}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs font-semibold text-rose-700">{k.jenis}</div>
                          <div className="text-slate-700">{k.sekolahTujuan}</div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDeleteMutasiKeluar(k.id)}
                            title="Batalkan mutasi & kembalikan aktif"
                            className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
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
      )}
    </div>
  );
}
