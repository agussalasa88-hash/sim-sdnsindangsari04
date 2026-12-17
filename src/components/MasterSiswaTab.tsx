import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppState } from '../types/school';
import { formatDateIndo, getUniqueRombels } from '../utils/schoolLogic';

interface MasterSiswaTabProps {
  state: AppState;
}

export function MasterSiswaTab({ state }: MasterSiswaTabProps) {
  const [rombelFilter, setRombelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [keyword, setKeyword] = useState('');

  const rombels = useMemo(() => getUniqueRombels(state), [state]);

  const combined = useMemo(() => {
    const keluarSet = new Set(state.mutasiKeluar.map((k) => k.studentId));
    const list = [
      ...state.masterStudents.map((s) => ({
        ...s,
        sumber: 'Dapodik' as const,
        status: keluarSet.has(s.id) ? ('Keluar' as const) : ('Aktif' as const),
      })),
      ...state.mutasiMasuk.map((m) => ({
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
        sumber: 'Mutasi Masuk' as const,
        status: keluarSet.has(m.id) ? ('Keluar' as const) : ('Aktif' as const),
      })),
    ];
    return list;
  }, [state.masterStudents, state.mutasiMasuk, state.mutasiKeluar]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return combined.filter((s) => {
      if (rombelFilter !== 'ALL' && s.rombel !== rombelFilter) return false;
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (q) {
        const matchNama = s.nama.toLowerCase().includes(q);
        const matchNisn = (s.nisn || '').toLowerCase().includes(q);
        const matchNik = (s.nik || '').toLowerCase().includes(q);
        if (!matchNama && !matchNisn && !matchNik) return false;
      }
      return true;
    });
  }, [combined, rombelFilter, statusFilter, keyword]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Database Master Peserta Didik Terintegrasi
          </h2>
          <p className="text-xs text-slate-500">
            Mencakup seluruh data Dapodik dan catatan mutasi masuk/keluar secara real-time
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nama, NISN, atau NIK..."
              className="pl-8 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 w-56"
            />
          </div>
          <select
            value={rombelFilter}
            onChange={(e) => setRombelFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white font-semibold focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            <option value="ALL">Semua Rombel</option>
            {rombels.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white font-semibold focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            <option value="ALL">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Keluar">Mutasi Keluar</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[600px]">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead className="bg-slate-900 text-white uppercase tracking-wider sticky top-0 z-10">
            <tr>
              <th className="py-3 px-4 w-12">No</th>
              <th className="py-3 px-4">Nama Peserta Didik</th>
              <th className="py-3 px-3">Rombel</th>
              <th className="py-3 px-3 text-center">JK</th>
              <th className="py-3 px-3">NISN</th>
              <th className="py-3 px-3">NIK</th>
              <th className="py-3 px-4">Tempat, Tanggal Lahir</th>
              <th className="py-3 px-4">Asal TK/Sekolah</th>
              <th className="py-3 px-3 text-center">Sumber</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-10 text-center text-slate-400">
                  Tidak ada data siswa yang sesuai dengan filter pencarian.
                </td>
              </tr>
            ) : (
              filtered.map((s, idx) => {
                const ttl =
                  [s.tempatLahir, formatDateIndo(s.tanggalLahir)]
                    .filter((v) => v && v !== '-')
                    .join(', ') || '-';
                return (
                  <tr
                    key={`${s.id}-${idx}`}
                    className={`hover:bg-slate-50 ${
                      s.status === 'Keluar' ? 'bg-rose-50/40 opacity-75' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {s.nama}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-sky-900 whitespace-nowrap">
                      {s.rombel}
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold">
                      <span className={s.jk === 'L' ? 'text-sky-700' : 'text-rose-700'}>
                        {s.jk}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">{s.nisn || '-'}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{s.nik || '-'}</td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">{ttl}</td>
                    <td className="py-2.5 px-4 text-slate-500">{s.sekolahAsal || '-'}</td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          s.sumber === 'Dapodik' ? 'text-slate-500' : 'text-sky-700 font-semibold'
                        }`}
                      >
                        {s.sumber}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          s.status === 'Aktif' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {s.status === 'Aktif' ? 'Aktif' : 'Mutasi Keluar'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 tabular-nums">
        <span>
          Menampilkan {filtered.length} dari {combined.length} total catatan peserta didik
        </span>
        <span>
          {state.identitas.namaSekolah} · NPSN {state.identitas.npsn}
        </span>
      </div>
    </div>
  );
}
