import { AlertTriangle, Check, FileSpreadsheet, Plus } from 'lucide-react';
import { RombelAggregation } from '../types/school';
import { RekapCompareChart } from './Charts';

interface RekapRombelTabProps {
  aggregation: RombelAggregation;
  onGoToMutasi: () => void;
  onExportExcel: () => void;
}

export function RekapRombelTab({
  aggregation,
  onGoToMutasi,
  onExportExcel,
}: RekapRombelTabProps) {
  const { rows: rombelRows, grand } = aggregation;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tabel Rekapitulasi Peserta Didik & Mutasi per Rombel
            </h2>
            <p className="text-xs text-slate-500">
              Perhitungan otomatis: Jumlah Akhir = Siswa Awal (Dapodik) + Mutasi Masuk − Mutasi Keluar
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoToMutasi}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Catat Mutasi
            </button>
            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Unduh Rekap Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-900 text-white text-center font-semibold">
                <th rowSpan={2} className="py-3 px-3 border-r border-slate-700 w-12">
                  No
                </th>
                <th rowSpan={2} className="py-3 px-4 border-r border-slate-700 text-left">
                  Nama Rombel
                </th>
                <th rowSpan={2} className="py-3 px-4 border-r border-slate-700 text-left">
                  Wali Kelas
                </th>
                <th colSpan={3} className="py-2 px-3 border-r border-slate-700 bg-sky-950">
                  Siswa Awal
                </th>
                <th colSpan={3} className="py-2 px-3 border-r border-slate-700 bg-emerald-950">
                  Mutasi Masuk (+)
                </th>
                <th colSpan={3} className="py-2 px-3 border-r border-slate-700 bg-rose-950">
                  Mutasi Keluar (-)
                </th>
                <th colSpan={3} className="py-2 px-3 border-r border-slate-700 bg-indigo-950">
                  Jumlah Akhir
                </th>
                <th rowSpan={2} className="py-3 px-3">
                  Kapasitas
                </th>
              </tr>
              <tr className="bg-slate-800 text-slate-200 text-center text-xs font-semibold">
                <th className="py-2 px-2 border-r border-slate-700">L</th>
                <th className="py-2 px-2 border-r border-slate-700">P</th>
                <th className="py-2 px-2 border-r border-slate-700 bg-sky-900/50">Jml</th>
                <th className="py-2 px-2 border-r border-slate-700">L</th>
                <th className="py-2 px-2 border-r border-slate-700">P</th>
                <th className="py-2 px-2 border-r border-slate-700 bg-emerald-900/50">Jml</th>
                <th className="py-2 px-2 border-r border-slate-700">L</th>
                <th className="py-2 px-2 border-r border-slate-700">P</th>
                <th className="py-2 px-2 border-r border-slate-700 bg-rose-900/50">Jml</th>
                <th className="py-2 px-2 border-r border-slate-700">L</th>
                <th className="py-2 px-2 border-r border-slate-700">P</th>
                <th className="py-2 px-2 border-r border-slate-700 bg-indigo-900/50">Jml</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rombelRows.map((row, idx) => {
                const isPadat = row.akhirTotal > 32;
                return (
                  <tr key={row.rombel} className="hover:bg-slate-50 text-center">
                    <td className="py-2.5 px-3 border-r border-slate-200 text-slate-500 font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-4 border-r border-slate-200 text-left font-bold text-slate-900 whitespace-nowrap">
                      {row.rombel}
                    </td>
                    <td className="py-2.5 px-4 border-r border-slate-200 text-left text-xs text-slate-700 font-medium whitespace-nowrap">
                      {row.wali}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 text-slate-600">
                      {row.awalL}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 text-slate-600">
                      {row.awalP}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 font-bold bg-sky-50/70 text-sky-900">
                      {row.awalTotal}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 text-emerald-700">
                      {row.masukL > 0 ? `+${row.masukL}` : '0'}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 text-emerald-700">
                      {row.masukP > 0 ? `+${row.masukP}` : '0'}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 font-bold bg-emerald-50/70 text-emerald-800">
                      {row.masukTotal > 0 ? `+${row.masukTotal}` : '0'}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 text-rose-700">
                      {row.keluarL > 0 ? `-${row.keluarL}` : '0'}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 text-rose-700">
                      {row.keluarP > 0 ? `-${row.keluarP}` : '0'}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 font-bold bg-rose-50/70 text-rose-800">
                      {row.keluarTotal > 0 ? `-${row.keluarTotal}` : '0'}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 font-semibold text-slate-800">
                      {row.akhirL}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 font-semibold text-slate-800">
                      {row.akhirP}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 font-bold bg-indigo-50 text-indigo-950">
                      {row.akhirTotal}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {isPadat ? (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700"
                          title="Melebihi standar maksimal 32 siswa/rombel"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Padat ({row.akhirTotal}/32)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                          Ideal
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
              <tr className="text-center">
                <td
                  colSpan={3}
                  className="py-3 px-4 border-r border-slate-300 text-right uppercase tracking-wide text-xs"
                >
                  Total Keseluruhan ({rombelRows.length} Rombel)
                </td>
                <td className="py-3 px-2 border-r border-slate-300">{grand.awalL}</td>
                <td className="py-3 px-2 border-r border-slate-300">{grand.awalP}</td>
                <td className="py-3 px-2 border-r border-slate-300 bg-sky-100 text-sky-950">
                  {grand.awalTotal}
                </td>
                <td className="py-3 px-2 border-r border-slate-300 text-emerald-700">
                  {grand.masukL}
                </td>
                <td className="py-3 px-2 border-r border-slate-300 text-emerald-700">
                  {grand.masukP}
                </td>
                <td className="py-3 px-2 border-r border-slate-300 bg-emerald-100 text-emerald-950">
                  {grand.masukTotal}
                </td>
                <td className="py-3 px-2 border-r border-slate-300 text-rose-700">
                  {grand.keluarL}
                </td>
                <td className="py-3 px-2 border-r border-slate-300 text-rose-700">
                  {grand.keluarP}
                </td>
                <td className="py-3 px-2 border-r border-slate-300 bg-rose-100 text-rose-950">
                  {grand.keluarTotal}
                </td>
                <td className="py-3 px-2 border-r border-slate-300">{grand.akhirL}</td>
                <td className="py-3 px-2 border-r border-slate-300">{grand.akhirP}</td>
                <td className="py-3 px-2 border-r border-slate-300 bg-indigo-200 text-indigo-950 text-sm">
                  {grand.akhirTotal}
                </td>
                <td className="py-3 px-3 text-xs text-slate-600">Aktif</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Visualisasi Perbandingan Siswa Awal vs Siswa Akhir per Rombel
            </h3>
            <p className="text-xs text-slate-500">
              Indikator standar rombongan belajar SD maksimal 32 peserta didik per kelas
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600">
            Standar Rombel SD: Maks. 32 Siswa
          </span>
        </div>
        <div className="h-72 w-full">
          <RekapCompareChart rows={rombelRows} />
        </div>
      </div>
    </div>
  );
}
