import React, { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { AppState, RombelAggregationResult } from '../types/school';

const PRINT_LOGO_URL = '/sim-sdnsindangsari04/logo-sekolah.png';

function formatAngka(val: number | string | null | undefined): string {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('id-ID').format(num);
}

interface PrintProps {
  state: AppState;
  aggregation: RombelAggregationResult;
}

function KopLogo({ className = 'w-16 h-16' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} rounded-lg border border-slate-300 bg-slate-50 flex items-center justify-center shrink-0`}
        aria-label="Logo Sekolah"
      >
        <svg viewBox="0 0 36 36" className="w-10 h-10">
          <circle cx="18" cy="18" r="16" fill="#0B1F3A" />
          <polygon
            points="18,7 21,15 29,15 22.5,20 25,28 18,23 11,28 13.5,20 7,15 15,15"
            fill="#FACC15"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={PRINT_LOGO_URL}
      alt="Logo Sekolah"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0`}
    />
  );
}

export const PrintableReportContent: React.FC<PrintProps> = ({ state, aggregation }) => {
  const { identitas, mutasiMasuk, mutasiKeluar, ptk, prasarana } = state;
  const totalPrasarana = prasarana.reduce((acc, p) => acc + p.jumlah, 0);

  return (
    <div className="bg-white text-slate-900 p-6 max-w-[210mm] mx-auto text-xs leading-relaxed">
      {/* Kop Laporan */}
      <div className="flex items-center gap-4 border-b-2 border-slate-900 pb-4 mb-5">
        <KopLogo className="w-16 h-16" />
        <div className="flex-1 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            PEMERINTAH {identitas.kabupaten.toUpperCase()}
          </div>
          <div className="text-sm font-bold uppercase tracking-wide text-slate-900">
            DINAS PENDIDIKAN
          </div>
          <div className="text-lg font-extrabold uppercase text-slate-950 mt-0.5">
            {identitas.namaSekolah}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            Alamat: {identitas.alamat}, {identitas.kecamatan}, {identitas.kabupaten},{' '}
            {identitas.provinsi} {identitas.kodePos}
          </div>
          <div className="text-[11px] text-slate-600">
            NPSN: {identitas.npsn} · NSS: {identitas.nss} · Telp: {identitas.telepon} · Email:{' '}
            {identitas.email}
          </div>
        </div>
      </div>

      {/* Judul Dokumen */}
      <div className="text-center mb-5">
        <h2 className="text-sm font-bold uppercase underline tracking-wide">
          LAPORAN PROFIL LENGKAP, MUTASI &amp; REKAPITULASI ROMBEL
        </h2>
        <p className="text-[11px] text-slate-500 mt-1">
          Dicetak pada: {state.meta.lastUpdated}
        </p>
      </div>

      {/* I. Identitas */}
      <div className="mb-6">
        <h3 className="font-bold text-xs uppercase bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
          I. IDENTITAS &amp; LEGALITAS SATUAN PENDIDIKAN
        </h3>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <tbody>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold w-1/3 bg-slate-50">
                Nama Satuan Pendidikan
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{identitas.namaSekolah}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                NPSN / NSS
              </td>
              <td className="border border-slate-300 px-3 py-1.5 font-mono">
                {identitas.npsn} / {identitas.nss}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Status / Kepemilikan
              </td>
              <td className="border border-slate-300 px-3 py-1.5">
                {identitas.status} / {identitas.kepemilikan}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Kurikulum Berlaku
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{identitas.kurikulum}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Tanggal SK Pendirian
              </td>
              <td className="border border-slate-300 px-3 py-1.5">{identitas.tanggalSkPendirian}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Alamat Lengkap
              </td>
              <td className="border border-slate-300 px-3 py-1.5">
                {identitas.alamat}, {identitas.kecamatan}, {identitas.kabupaten}, {identitas.provinsi}{' '}
                {identitas.kodePos}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Kepala Sekolah
              </td>
              <td className="border border-slate-300 px-3 py-1.5">
                {identitas.kepalaSekolah} (NIP. {identitas.nipKepsek} / {identitas.pangkatGolongan})
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                NPWP / Rekening BOS
              </td>
              <td className="border border-slate-300 px-3 py-1.5 font-mono">
                {identitas.npwp} / {identitas.bank} ({identitas.rekening})
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 px-3 py-1.5 font-semibold bg-slate-50">
                Luas Tanah / Penyelenggaraan
              </td>
              <td className="border border-slate-300 px-3 py-1.5">
                {formatAngka(identitas.luasTanah)} m² / {identitas.waktuPenyelenggaraan}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* II. Rekap Rombel */}
      <div className="mb-6">
        <h3 className="font-bold text-xs uppercase bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
          II. REKAPITULASI ROMBONGAN BELAJAR &amp; MUTASI PESERTA DIDIK
        </h3>
        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1.5 text-left">Rombel</th>
              <th className="border border-slate-300 px-2 py-1.5 text-right">Siswa Awal</th>
              <th className="border border-slate-300 px-2 py-1.5 text-right">Mutasi Masuk</th>
              <th className="border border-slate-300 px-2 py-1.5 text-right">Mutasi Keluar</th>
              <th className="border border-slate-300 px-2 py-1.5 text-right">Jumlah Akhir</th>
            </tr>
          </thead>
          <tbody>
            {aggregation.rows.map((r) => (
              <tr key={r.rombel}>
                <td className="border border-slate-300 px-2 py-1 font-medium">{r.rombel}</td>
                <td className="border border-slate-300 px-2 py-1 text-right font-mono">
                  {formatAngka(r.awalTotal)}
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right font-mono">
                  {formatAngka(r.masukTotal)}
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right font-mono">
                  {formatAngka(r.keluarTotal)}
                </td>
                <td className="border border-slate-300 px-2 py-1 text-right font-mono font-bold">
                  {formatAngka(r.akhirTotal)}
                </td>
              </tr>
            ))}
            <tr className="bg-slate-100 font-bold">
              <td className="border border-slate-300 px-2 py-1.5">TOTAL KESELURUHAN</td>
              <td className="border border-slate-300 px-2 py-1.5 text-right font-mono">
                {formatAngka(aggregation.grand.awalTotal)}
              </td>
              <td className="border border-slate-300 px-2 py-1.5 text-right font-mono">
                {formatAngka(aggregation.grand.masukTotal)}
              </td>
              <td className="border border-slate-300 px-2 py-1.5 text-right font-mono">
                {formatAngka(aggregation.grand.keluarTotal)}
              </td>
              <td className="border border-slate-300 px-2 py-1.5 text-right font-mono">
                {formatAngka(aggregation.grand.akhirTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* III. Mutasi */}
      <div className="mb-6">
        <h3 className="font-bold text-xs uppercase bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
          III. RINGKASAN MUTASI SISWA (MASUK: {mutasiMasuk.length} · KELUAR: {mutasiKeluar.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
          <div className="border border-slate-300 p-2.5 rounded">
            <div className="font-bold mb-1">Mutasi Masuk ({mutasiMasuk.length})</div>
            {mutasiMasuk.length === 0 ? (
              <p className="text-slate-500">Tidak ada catatan mutasi masuk.</p>
            ) : (
              <ul className="list-disc pl-4 space-y-0.5">
                {mutasiMasuk.map((m) => (
                  <li key={m.id}>
                    {m.nama} ({m.rombel}) — asal {m.asalSekolah}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border border-slate-300 p-2.5 rounded">
            <div className="font-bold mb-1">Mutasi Keluar ({mutasiKeluar.length})</div>
            {mutasiKeluar.length === 0 ? (
              <p className="text-slate-500">Tidak ada catatan mutasi keluar.</p>
            ) : (
              <ul className="list-disc pl-4 space-y-0.5">
                {mutasiKeluar.map((k) => (
                  <li key={k.id}>
                    {k.nama} ({k.rombel}) — ke {k.tujuanSekolah}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* IV. GTK & Prasarana */}
      <div className="mb-6">
        <h3 className="font-bold text-xs uppercase bg-slate-100 px-3 py-1.5 border border-slate-300 mb-2">
          IV. REKAPITULASI PTK &amp; SARANA PRASARANA
        </h3>
        <p className="text-xs text-slate-700">
          Jumlah PTK Terdaftar: <strong>{formatAngka(ptk.length)} orang</strong> · Jumlah
          Sarana/Prasarana: <strong>{formatAngka(totalPrasarana)} unit</strong>.
        </p>
      </div>

      {/* Tanda Tangan */}
      <div className="mt-8 flex justify-end text-xs">
        <div className="text-center w-60">
          <p>
            {identitas.kecamatan},{' '}
            {new Date().toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </p>
          <p className="font-semibold mt-0.5">Kepala {identitas.namaSekolah},</p>
          <div className="h-16" />
          <p className="font-bold underline">{identitas.kepalaSekolah}</p>
          <p className="font-mono text-[11px]">NIP. {identitas.nipKepsek}</p>
        </div>
      </div>
    </div>
  );
};

interface PrintPreviewModalProps extends PrintProps {
  open: boolean;
  onClose: () => void;
  onDirectPrint: () => void;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  open,
  onClose,
  state,
  aggregation,
  onDirectPrint,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4 no-print">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <KopLogo className="w-9 h-9 rounded bg-white p-0.5" />
            <div className="min-w-0">
              <h3 className="font-bold text-sm truncate">
                Pratinjau Cetak Profil &amp; Laporan Lengkap
              </h3>
              <p className="text-xs text-slate-300 truncate">
                Mencakup Identitas, Rekap Rombel &amp; Mutasi, PTK, Prasarana &amp; Pengesahan
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDirectPrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6">
          <PrintableReportContent state={state} aggregation={aggregation} />
        </div>
      </div>
    </div>
  );
};
