import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AppState } from '../types/school';

interface PtkTabProps {
  state: AppState;
}

export function PtkTab({ state }: PtkTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.ptk.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        return (
          p.nama.toLowerCase().includes(q) ||
          (p.nip || '').toLowerCase().includes(q) ||
          (p.jabatan || '').toLowerCase().includes(q) ||
          (p.tugas || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.ptk, search, statusFilter]);

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Direktori Pendidik & Tenaga Kependidikan
          </h2>
          <p className="text-xs text-slate-500 tabular-nums">
            Data rekonsiliasi Dapodik & Daftar Mutakhir ({state.ptk.length} Personel)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIP, atau jabatan..."
              className="pl-8 pr-3.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600 font-semibold"
          >
            <option value="ALL">Semua Status</option>
            <option value="PNS">PNS</option>
            <option value="PPPK">PPPK</option>
            <option value="Honorer">Honorer</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-900 text-white text-xs uppercase tracking-wider">
              <th className="py-3 px-4">No</th>
              <th className="py-3 px-4">Nama Lengkap & TTL</th>
              <th className="py-3 px-4">NIP / NUPTK</th>
              <th className="py-3 px-4">Status & Golongan</th>
              <th className="py-3 px-4">Jabatan & Tugas</th>
              <th className="py-3 px-4">Kelas / JJM</th>
              <th className="py-3 px-4">Sertifikasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  Tidak ada data PTK yang cocok dengan pencarian.
                </td>
              </tr>
            ) : (
              filtered.map((p, idx) => (
                <tr key={`${p.nama}-${idx}`} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-semibold text-slate-500">{p.no || idx + 1}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{p.nama}</div>
                    <div className="text-xs text-slate-500">
                      {p.ttl} · {p.jk}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs font-mono">
                    <div className="font-medium text-slate-700">NIP: {p.nip || '-'}</div>
                    <div className="text-slate-400">NUPTK: {p.nuptk || '-'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-bold ${
                        p.status === 'PNS'
                          ? 'text-sky-700'
                          : p.status === 'PPPK'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {p.status}
                    </span>
                    <div className="text-xs text-slate-500 mt-0.5">{p.gol || '-'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-800">{p.jabatan}</div>
                    <div className="text-xs text-slate-500">{p.tugas || '-'}</div>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                    Kelas {p.kelas || '-'}
                    {Number(p.jjm) > 0 && (
                      <span className="block text-slate-400 font-normal">{p.jjm} JJM</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {p.sertifikasi && p.sertifikasi !== 'Belum' && p.sertifikasi !== '-' ? (
                      <span className="font-semibold text-emerald-700">{p.sertifikasi}</span>
                    ) : (
                      <span className="text-slate-400">{p.sertifikasi || '-'}</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
