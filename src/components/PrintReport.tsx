import { Printer, X } from 'lucide-react';
import { APP_COPYRIGHT, SCHOOL_LOGO_URL } from '../data/initialData';
import { AppState, RombelAggregation } from '../types/school';
import {
  formatDateIndo,
  formatTimestampIndo,
  formatTodayFullIndo,
} from '../utils/schoolLogic';

interface PrintContentProps {
  state: AppState;
  aggregation: RombelAggregation;
}

export function PrintableReportContent({ state, aggregation }: PrintContentProps) {
  const id = state.identitas;
  const { rows: rombelRows, grand } = aggregation;
  const todayFull = formatTodayFullIndo();

  return (
    <div className="bg-white text-slate-900">
      {/* Kop Surat Resmi dengan Logo Upload */}
      <div className="border-b-4 border-double border-slate-900 pb-4 mb-5 flex items-center gap-4">
        <div className="w-16 h-16 shrink-0 flex items-center justify-center">
          <img
            src={SCHOOL_LOGO_URL}
            alt="Logo Tut Wuri Handayani"
            referrerPolicy="no-referrer"
            className="w-16 h-16 object-contain"
          />
        </div>
        <div className="text-center flex-1">
          <div className="text-xs font-bold uppercase tracking-wider">
            Pemerintah Kabupaten Bekasi
          </div>
          <div className="text-sm font-extrabold uppercase tracking-wide">
            Dinas Pendidikan
          </div>
          <div className="text-lg font-black uppercase tracking-tight mt-0.5">
            {id.namaSekolah}
          </div>
          <div className="text-[11px] text-slate-700 mt-0.5">
            Alamat: {id.alamat}, {id.kecamatan}, {id.kabupaten}, {id.provinsi} {id.kodePos}
          </div>
          <div className="text-[11px] text-slate-700 tabular-nums">
            NPSN: {id.npsn} · NSS: {id.nss} · Telp: {id.telepon} · Email: {id.email}
          </div>
        </div>
      </div>

      <div className="text-center mb-5">
        <h2 className="text-sm font-extrabold uppercase underline">
          LAPORAN PROFIL LENGKAP, MUTASI & REKAPITULASI ROMBEL
        </h2>
        <p className="text-[11px] text-slate-600 mt-1 tabular-nums">
          Dicetak pada: {formatTimestampIndo()}
        </p>
      </div>

      <div className="space-y-5 text-xs text-slate-900">
        {/* Bagian I: Identitas */}
        <div className="avoid-break">
          <h3 className="font-extrabold uppercase text-xs bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
            I. Identitas & Legalitas Satuan Pendidikan
          </h3>
          <table className="w-full border-collapse border border-slate-300">
            <tbody>
              <tr>
                <td className="font-semibold w-1/3 bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Nama Satuan Pendidikan
                </td>
                <td className="font-bold px-2.5 py-1.5 border border-slate-300">
                  {id.namaSekolah}
                </td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  NPSN / NSS
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300 font-mono tabular-nums">
                  {id.npsn} / {id.nss}
                </td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Status / Kepemilikan
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300">
                  {id.status} / {id.kepemilikan}
                </td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Kurikulum Berlaku
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300">{id.kurikulum}</td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Tanggal SK Pendirian
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300">{id.skPendirian}</td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Alamat Lengkap
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300">
                  {id.alamat}, {id.kecamatan}, {id.kabupaten}, {id.provinsi} {id.kodePos}
                </td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Kepala Sekolah
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300">
                  <strong>{id.kepalaSekolah}</strong> (NIP. {id.nipKepalaSekolah} /{' '}
                  {id.pangkatKepalaSekolah})
                </td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  NPWP / Rekening BOS
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300 font-mono tabular-nums">
                  {id.npwp} / {id.rekeningBos}
                </td>
              </tr>
              <tr>
                <td className="font-semibold bg-slate-50 px-2.5 py-1.5 border border-slate-300">
                  Luas Tanah / Penyelenggaraan
                </td>
                <td className="px-2.5 py-1.5 border border-slate-300 tabular-nums">
                  {id.luasTanah} m² / {id.penyelenggaraan}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bagian II: Rekap Rombel & Mutasi */}
        <div className="avoid-break">
          <h3 className="font-extrabold uppercase text-xs bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
            II. Rekapitulasi Rombongan Belajar & Mutasi Peserta Didik
          </h3>
          <table className="w-full border-collapse border border-slate-300 text-center tabular-nums">
            <thead>
              <tr className="bg-slate-100 font-bold">
                <th rowSpan={2} className="border border-slate-300 px-2 py-1.5">
                  No
                </th>
                <th rowSpan={2} className="border border-slate-300 px-2 py-1.5 text-left">
                  Rombel
                </th>
                <th rowSpan={2} className="border border-slate-300 px-2 py-1.5 text-left">
                  Wali Kelas
                </th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1">
                  Siswa Awal
                </th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1">
                  Mutasi Masuk (+)
                </th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1">
                  Mutasi Keluar (-)
                </th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1">
                  Jumlah Akhir
                </th>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <th className="border border-slate-300 px-1.5 py-1">L</th>
                <th className="border border-slate-300 px-1.5 py-1">P</th>
                <th className="border border-slate-300 px-1.5 py-1">Jml</th>
                <th className="border border-slate-300 px-1.5 py-1">L</th>
                <th className="border border-slate-300 px-1.5 py-1">P</th>
                <th className="border border-slate-300 px-1.5 py-1">Jml</th>
                <th className="border border-slate-300 px-1.5 py-1">L</th>
                <th className="border border-slate-300 px-1.5 py-1">P</th>
                <th className="border border-slate-300 px-1.5 py-1">Jml</th>
                <th className="border border-slate-300 px-1.5 py-1">L</th>
                <th className="border border-slate-300 px-1.5 py-1">P</th>
                <th className="border border-slate-300 px-1.5 py-1">Jml</th>
              </tr>
            </thead>
            <tbody>
              {rombelRows.map((r, i) => (
                <tr key={r.rombel}>
                  <td className="border border-slate-300 px-2 py-1">{i + 1}</td>
                  <td className="border border-slate-300 px-2 py-1 text-left font-bold">
                    {r.rombel}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-left">{r.wali}</td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.awalL}</td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.awalP}</td>
                  <td className="border border-slate-300 px-1.5 py-1 font-bold">{r.awalTotal}</td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.masukL}</td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.masukP}</td>
                  <td className="border border-slate-300 px-1.5 py-1 font-bold">
                    {r.masukTotal}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.keluarL}</td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.keluarP}</td>
                  <td className="border border-slate-300 px-1.5 py-1 font-bold">
                    {r.keluarTotal}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.akhirL}</td>
                  <td className="border border-slate-300 px-1.5 py-1">{r.akhirP}</td>
                  <td className="border border-slate-300 px-1.5 py-1 font-bold">
                    {r.akhirTotal}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-extrabold bg-slate-100">
                <td colSpan={3} className="border border-slate-300 px-2 py-1.5 text-right">
                  TOTAL KESELURUHAN
                </td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.awalL}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.awalP}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.awalTotal}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.masukL}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.masukP}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.masukTotal}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.keluarL}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.keluarP}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.keluarTotal}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.akhirL}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.akhirP}</td>
                <td className="border border-slate-300 px-1.5 py-1.5">{grand.akhirTotal}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Bagian III: Register Mutasi */}
        <div className="avoid-break">
          <h3 className="font-extrabold uppercase text-xs bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
            III. Buku Register Mutasi Siswa Masuk & Keluar
          </h3>
          <p className="font-bold mb-1">
            A. Daftar Mutasi Siswa Masuk ({state.mutasiMasuk.length} Siswa)
          </p>
          <table className="w-full border-collapse border border-slate-300 mb-3 tabular-nums">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-300 px-2 py-1">No</th>
                <th className="border border-slate-300 px-2 py-1">Tanggal</th>
                <th className="border border-slate-300 px-2 py-1">No. Surat</th>
                <th className="border border-slate-300 px-2 py-1">Nama Siswa</th>
                <th className="border border-slate-300 px-2 py-1">NISN</th>
                <th className="border border-slate-300 px-2 py-1">Rombel</th>
                <th className="border border-slate-300 px-2 py-1">Sekolah Asal</th>
              </tr>
            </thead>
            <tbody>
              {state.mutasiMasuk.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border border-slate-300 px-2 py-2 text-center text-slate-500 italic"
                  >
                    Tidak ada catatan mutasi siswa masuk.
                  </td>
                </tr>
              ) : (
                state.mutasiMasuk.map((m, i) => (
                  <tr key={m.id}>
                    <td className="border border-slate-300 px-2 py-1 text-center">{i + 1}</td>
                    <td className="border border-slate-300 px-2 py-1">
                      {formatDateIndo(m.tanggal)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">{m.noSurat}</td>
                    <td className="border border-slate-300 px-2 py-1 font-bold">
                      {m.nama} ({m.jk})
                    </td>
                    <td className="border border-slate-300 px-2 py-1 font-mono">
                      {m.nisn || '-'}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">{m.rombel}</td>
                    <td className="border border-slate-300 px-2 py-1">{m.sekolahAsal}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <p className="font-bold mb-1">
            B. Daftar Mutasi Siswa Keluar ({state.mutasiKeluar.length} Siswa)
          </p>
          <table className="w-full border-collapse border border-slate-300 tabular-nums">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-300 px-2 py-1">No</th>
                <th className="border border-slate-300 px-2 py-1">Tanggal</th>
                <th className="border border-slate-300 px-2 py-1">No. Surat</th>
                <th className="border border-slate-300 px-2 py-1">Nama Siswa</th>
                <th className="border border-slate-300 px-2 py-1">Rombel</th>
                <th className="border border-slate-300 px-2 py-1">Jenis Mutasi</th>
                <th className="border border-slate-300 px-2 py-1">Sekolah Tujuan</th>
              </tr>
            </thead>
            <tbody>
              {state.mutasiKeluar.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border border-slate-300 px-2 py-2 text-center text-slate-500 italic"
                  >
                    Tidak ada catatan mutasi siswa keluar.
                  </td>
                </tr>
              ) : (
                state.mutasiKeluar.map((k, i) => (
                  <tr key={k.id}>
                    <td className="border border-slate-300 px-2 py-1 text-center">{i + 1}</td>
                    <td className="border border-slate-300 px-2 py-1">
                      {formatDateIndo(k.tanggal)}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">{k.noSurat}</td>
                    <td className="border border-slate-300 px-2 py-1 font-bold">
                      {k.nama} ({k.jk})
                    </td>
                    <td className="border border-slate-300 px-2 py-1">{k.rombel}</td>
                    <td className="border border-slate-300 px-2 py-1">{k.jenis}</td>
                    <td className="border border-slate-300 px-2 py-1">{k.sekolahTujuan}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Bagian IV: Direktori PTK */}
        <div className="print-page-break avoid-break">
          <h3 className="font-extrabold uppercase text-xs bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
            IV. Daftar Pendidik & Tenaga Kependidikan ({state.ptk.length} Personel)
          </h3>
          <table className="w-full border-collapse border border-slate-300 tabular-nums">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-300 px-2 py-1">No</th>
                <th className="border border-slate-300 px-2 py-1">Nama Lengkap</th>
                <th className="border border-slate-300 px-2 py-1">NIP</th>
                <th className="border border-slate-300 px-2 py-1">Status & Gol</th>
                <th className="border border-slate-300 px-2 py-1">Jabatan</th>
                <th className="border border-slate-300 px-2 py-1">Kelas</th>
                <th className="border border-slate-300 px-2 py-1">Sertifikasi</th>
              </tr>
            </thead>
            <tbody>
              {state.ptk.map((p, i) => (
                <tr key={`${p.nama}-${i}`}>
                  <td className="border border-slate-300 px-2 py-1 text-center">
                    {p.no || i + 1}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 font-bold">{p.nama}</td>
                  <td className="border border-slate-300 px-2 py-1 font-mono">
                    {p.nip || '-'}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {p.status} ({p.gol || '-'})
                  </td>
                  <td className="border border-slate-300 px-2 py-1">{p.jabatan}</td>
                  <td className="border border-slate-300 px-2 py-1 text-center">
                    {p.kelas || '-'}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">{p.sertifikasi || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bagian V: Prasarana (tanpa Riwayat Bantuan & tanpa Rekap Sarana Utama) */}
        <div className="avoid-break">
          <h3 className="font-extrabold uppercase text-xs bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
            V. Ringkasan Prasarana & Ruang Sekolah ({state.prasarana.length} Unit)
          </h3>
          <table className="w-full border-collapse border border-slate-300 tabular-nums">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-300 px-2 py-1">No</th>
                <th className="border border-slate-300 px-2 py-1">Nama Ruang / Prasarana</th>
                <th className="border border-slate-300 px-2 py-1">Kategori</th>
                <th className="border border-slate-300 px-2 py-1">Ukuran / Kapasitas</th>
              </tr>
            </thead>
            <tbody>
              {state.prasarana.map((pr, i) => (
                <tr key={`${pr.nama}-${i}`}>
                  <td className="border border-slate-300 px-2 py-1 text-center">{i + 1}</td>
                  <td className="border border-slate-300 px-2 py-1 font-bold">{pr.nama}</td>
                  <td className="border border-slate-300 px-2 py-1">{pr.kategori}</td>
                  <td className="border border-slate-300 px-2 py-1">{pr.ukuran}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Lembar Pengesahan Resmi */}
        <div className="avoid-break pt-6 flex justify-between items-start gap-6">
          <div className="text-[11px] text-slate-600 max-w-xs space-y-1">
            <p>
              Dokumen ini dicetak secara resmi melalui Sistem Informasi Profil, Mutasi & Rekap
              Rombel {id.namaSekolah} (NPSN: {id.npsn}).
            </p>
            <p className="text-[10px] text-slate-500">{APP_COPYRIGHT}</p>
          </div>
          <div className="text-center w-64 shrink-0">
            <p>Cabangbungin, {todayFull}</p>
            <p className="font-bold mt-0.5">Kepala {id.namaSekolah},</p>
            <div className="h-16" />
            <p className="font-extrabold underline">{id.kepalaSekolah}</p>
            <p className="font-mono tabular-nums">NIP. {id.nipKepalaSekolah}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PrintPreviewModalProps {
  open: boolean;
  onClose: () => void;
  onPrint: () => void;
  state: AppState;
  aggregation: RombelAggregation;
}

export function PrintPreviewModal({
  open,
  onClose,
  onPrint,
  state,
  aggregation,
}: PrintPreviewModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 no-print">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-4">
        <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={SCHOOL_LOGO_URL}
              alt="Logo Tut Wuri Handayani"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain bg-white/10 rounded-lg p-1 shrink-0"
            />
            <div>
              <h3 className="font-bold text-base sm:text-lg">
                Pratinjau Cetak Profil & Laporan Lengkap
              </h3>
              <p className="text-xs text-slate-300">
                Mencakup Identitas, Rekap Rombel & Mutasi, Register Mutasi, PTK, Prasarana &
                Pengesahan
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrint}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="p-6 sm:p-8 max-h-[76vh] overflow-y-auto bg-white">
          <PrintableReportContent state={state} aggregation={aggregation} />
        </div>
      </div>
    </div>
  );
}
