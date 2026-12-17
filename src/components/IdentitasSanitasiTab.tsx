import { AppState } from '../types/school';

interface IdentitasSanitasiTabProps {
  state: AppState;
}

export function IdentitasSanitasiTab({ state }: IdentitasSanitasiTabProps) {
  const id = state.identitas;

  const identitasItems: Array<[string, string]> = [
    ['Nama Satuan Pendidikan', id.namaSekolah],
    ['NPSN / NSS', `${id.npsn} / ${id.nss}`],
    ['Status / Kepemilikan', `${id.status} / ${id.kepemilikan}`],
    ['Kurikulum Berlaku', id.kurikulum],
    ['Tanggal SK Pendirian', id.skPendirian],
    ['Alamat Lengkap', id.alamat],
    ['Kecamatan / Kabupaten', `${id.kecamatan}, ${id.kabupaten}`],
    ['Provinsi / Kode Pos', `${id.provinsi} / ${id.kodePos}`],
    ['Koordinat Geografis', id.koordinat],
    ['NPWP Sekolah', id.npwp],
    ['Rekening BOS', id.rekeningBos],
  ];

  const periodikItems = [
    { label: 'Penyelenggaraan', val: id.penyelenggaraan, cls: 'text-slate-900' },
    { label: 'MBS & Dana BOS', val: id.mbsBos, cls: 'text-emerald-700' },
    { label: 'Sumber & Daya Listrik', val: id.listrik, cls: 'text-slate-900' },
    { label: 'Akses Internet', val: id.internet, cls: 'text-slate-900' },
    { label: 'Iuran Bulanan / Tahunan', val: id.iuran, cls: 'text-sky-700' },
    { label: 'Sertifikasi ISO', val: id.sertifikasiIso, cls: 'text-slate-600' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Identitas & Legalitas */}
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100">
          Identitas & Legalitas Sekolah
        </h2>
        <dl className="divide-y divide-slate-100 text-sm">
          {identitasItems.map(([label, value]) => (
            <div key={label} className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-semibold text-right text-slate-900 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Data Periodik & Sanitasi */}
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100">
            Data Periodik & Infrastruktur Dasar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {periodikItems.map((item) => (
              <div key={item.label} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block">{item.label}</span>
                <span className={`font-bold mt-0.5 block ${item.cls}`}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100">
            Sanitasi, Air Bersih & Stratifikasi UKS
          </h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {state.sanitasi.map((s) => (
              <li key={s.label} className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-600">{s.label}</span>
                <span
                  className={`font-semibold text-right ${
                    s.highlight ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {s.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
