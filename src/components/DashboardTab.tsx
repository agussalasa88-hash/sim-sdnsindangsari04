import { Mail, Phone } from 'lucide-react';
import { AppState, RombelAggregation } from '../types/school';
import { PtkDoughnutChart, RombelBarChart } from './Charts';

interface DashboardTabProps {
  state: AppState;
  aggregation: RombelAggregation;
}

export function DashboardTab({ state, aggregation }: DashboardTabProps) {
  const { rows: rombelRows, grand } = aggregation;
  const id = state.identitas;

  const pnsCount = state.ptk.filter((p) => p.status === 'PNS').length;
  const pppkCount = state.ptk.filter((p) => p.status === 'PPPK').length;
  const honorerCount = state.ptk.filter((p) => p.status === 'Honorer').length;
  const sertifikasiCount = state.ptk.filter(
    (p) => p.sertifikasi && p.sertifikasi !== 'Belum' && p.sertifikasi !== '-'
  ).length;

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">Peserta Didik Aktif</span>
            <span className="font-medium text-sky-700">Real-Time</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {grand.akhirTotal}
            </span>
            <span className="text-xs font-medium text-slate-500">Siswa</span>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-600 tabular-nums">
            <span>
              <strong className="text-sky-700">{grand.akhirL}</strong> Laki-laki
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              <strong className="text-rose-600">{grand.akhirP}</strong> Perempuan
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500 tabular-nums">
            Awal: {grand.awalTotal} · Masuk: +{grand.masukTotal} · Keluar: -{grand.keluarTotal}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">Pendidik & Tendik</span>
            <span className="font-medium text-emerald-700">Personel</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {state.ptk.length}
            </span>
            <span className="text-xs font-medium text-slate-500">Orang</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 tabular-nums">
            {pnsCount} PNS · {pppkCount} PPPK · {honorerCount} Honorer
          </p>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-emerald-700 font-medium tabular-nums">
            {sertifikasiCount} Guru Bersertifikat Pendidik
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">Rombongan Belajar</span>
            <span className="font-medium text-amber-700">Aktif</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {rombelRows.length}
            </span>
            <span className="text-xs font-medium text-slate-500">Rombel</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 truncate">
            {rombelRows.map((r) => r.rombel).join(', ')}
          </p>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
            Penyelenggaraan: {id.penyelenggaraan}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">Aset Tanah & Ruang</span>
            <span className="font-medium text-slate-600">{id.kepemilikan}</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {id.luasTanah}
            </span>
            <span className="text-xs font-medium text-slate-500">m² Lahan</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 tabular-nums">
            {state.prasarana.length} Unit Prasarana Terdata
          </p>
          <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
            9 Ruang Kelas · Perpus · Kantor · 4 WC
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Sebaran Peserta Didik Aktif per Rombongan Belajar
              </h2>
              <p className="text-xs text-slate-500">
                Otomatis memperhitungkan data Dapodik + Mutasi Masuk − Mutasi Keluar
              </p>
            </div>
            <span className="text-xs font-semibold text-sky-800 tabular-nums">
              Total Aktif: {grand.akhirTotal} Siswa
            </span>
          </div>
          <div className="h-72 w-full">
            <RombelBarChart rows={rombelRows} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Komposisi SDM Sekolah</h2>
            <p className="text-xs text-slate-500 mb-4">Berdasarkan Status Kepegawaian</p>
            <div className="h-52 flex items-center justify-center">
              <PtkDoughnutChart pns={pnsCount} pppk={pppkCount} honorer={honorerCount} />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 text-center text-xs tabular-nums">
            <div>
              <span className="block font-bold text-sky-700 text-base">{pnsCount}</span>
              <span className="text-slate-500">PNS</span>
            </div>
            <div>
              <span className="block font-bold text-emerald-700 text-base">{pppkCount}</span>
              <span className="text-slate-500">PPPK</span>
            </div>
            <div>
              <span className="block font-bold text-amber-700 text-base">{honorerCount}</span>
              <span className="text-slate-500">Honorer</span>
            </div>
          </div>
        </div>
      </div>

      {/* School Overview & Principal */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-2.5">
          <div className="text-xs font-semibold text-sky-700">
            Sekilas Profil Satuan Pendidikan · NPSN {id.npsn}
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Pendidikan Dasar Negeri di Wilayah {id.kecamatan}, {id.kabupaten}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>{id.namaSekolah}</strong> berdiri sejak <strong>{id.skPendirian}</strong> di
            atas lahan milik {id.kepemilikan} seluas <strong>{id.luasTanah} m²</strong>. Sekolah
            menyelenggarakan kegiatan belajar mengajar <strong>{id.penyelenggaraan}</strong> dengan
            menerapkan <strong>{id.kurikulum}</strong> serta layanan terintegrasi Dapodik dan e-Rapor
            SD.
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">Kepala Sekolah</span>
            <span className="font-semibold text-sky-800">Definitif</span>
          </div>
          <div className="font-bold text-slate-900 text-base">{id.kepalaSekolah}</div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            NIP. {id.nipKepalaSekolah}
          </div>
          <div className="text-xs text-slate-600">Pangkat/Gol: {id.pangkatKepalaSekolah}</div>
          <div className="pt-2.5 border-t border-slate-200 text-xs text-slate-600 space-y-1">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="font-medium tabular-nums">{id.telepon}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="font-medium truncate">{id.email}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
