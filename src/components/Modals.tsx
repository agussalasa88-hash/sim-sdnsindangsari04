import React, { useState } from 'react';
import {
  CloudUpload,
  Database,
  Download,
  FileCode,
  FileSpreadsheet,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AppState,
  AutoBackupConfig,
  AutoBackupSnapshot,
} from '../types/school';
import {
  downloadDapodikTemplate,
  parseDapodikUploadFile,
  ParsedDapodikUpload,
} from '../utils/schoolLogic';

interface DapodikUploadModalProps {
  open: boolean;
  onClose: () => void;
  state?: AppState;
  onApply?: (parsed: ParsedDapodikUpload, keepMutasi: boolean) => void;
  onApplyUpload?: (parsed: ParsedDapodikUpload, keepMutasi: boolean) => void;
  onNotify?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export function DapodikUploadModal({
  open,
  onClose,
  state,
  onApply,
  onApplyUpload,
  onNotify,
}: DapodikUploadModalProps) {
  const [importType, setImportType] = useState<'pd' | 'ptk' | 'profil'>('pd');
  const [keepMutasi, setKeepMutasi] = useState(true);
  const [preview, setPreview] = useState<ParsedDapodikUpload | null>(null);

  if (!open) return null;

  const notify = (msg: string, type: 'success' | 'error' | 'info') => {
    if (typeof onNotify === 'function') {
      onNotify(msg, type);
    }
  };

  const applyHandler = onApplyUpload || onApply;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseDapodikUploadFile(file, importType);
      setPreview(parsed);
      notify(`File ${file.name} berhasil dibaca.`, 'info');
    } catch (err: any) {
      notify(err?.message || 'Gagal membaca file Dapodik.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmApply = () => {
    if (!preview) return;
    if (typeof applyHandler === 'function') {
      applyHandler(preview, keepMutasi);
    }
    setPreview(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 no-print">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-4">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
              <CloudUpload className="w-5 h-5 text-amber-400" />
              <span>Upload &amp; Impor File Dapodik</span>
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Mendukung otomatis format unduhan Daftar PD Dapodik (.xlsx), PTK, dan Profil (.json)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              onClose();
            }}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                1. Jenis Data Dapodik yang Diunggah
              </label>
              <select
                value={importType}
                onChange={(e) => {
                  setImportType(e.target.value as 'pd' | 'ptk' | 'profil');
                  setPreview(null);
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-sky-600 outline-none"
              >
                <option value="pd">Daftar Peserta Didik Dapodik (daftar_pd-*.xlsx)</option>
                <option value="ptk">Data PTK / Guru &amp; Tendik</option>
                <option value="profil">Identitas &amp; Profil Satuan Pendidikan</option>
              </select>
            </div>
            <div className="flex flex-col justify-between">
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Unduh Template Siap Pakai
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void downloadDapodikTemplate(importType, 'xlsx', state?.identitas)}
                  className="px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Template Excel
                </button>
                <button
                  type="button"
                  onClick={() => void downloadDapodikTemplate(importType, 'json', state?.identitas)}
                  className="px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5" /> Template JSON
                </button>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
            <strong>Info Kompatibilitas Dapodik:</strong> Untuk ekspor{' '}
            <em>Daftar Peserta Didik</em> langsung dari aplikasi Dapodik (
            <code className="bg-sky-100 px-1 rounded">daftar_pd-*.xlsx</code>), sistem otomatis
            mendeteksi baris header dan membaca seluruh siswa.
          </div>

          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-sky-300 hover:border-sky-500 rounded-xl bg-sky-50/40 hover:bg-sky-50 cursor-pointer transition-colors p-4 text-center">
            <Upload className="w-6 h-6 text-sky-700 mb-1.5" />
            <span className="text-sm font-bold text-slate-800">
              {preview
                ? `Terpilih: ${preview.fileName}`
                : 'Klik untuk memilih file Excel (.xlsx/.xls), CSV, atau JSON'}
            </span>
            <span className="text-xs text-slate-500 mt-0.5">Maksimal ukuran file 15 MB</span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={keepMutasi}
              onChange={(e) => setKeepMutasi(e.target.checked)}
              className="rounded text-sky-700 focus:ring-sky-600"
            />
            <span>Pertahankan riwayat mutasi masuk &amp; mutasi keluar yang sudah tercatat</span>
          </label>

          {preview && (
            <div className="space-y-3 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">
                  Pratinjau Data:{' '}
                  <span className="text-emerald-700">
                    {preview.students
                      ? `${preview.students.length} Peserta Didik`
                      : preview.ptk
                        ? `${preview.ptk.length} PTK`
                        : 'Profil Sekolah'}
                  </span>
                </span>
                <span className="text-slate-500">Siap diterapkan ke database aplikasi</span>
              </div>

              {preview.students && (
                <div className="overflow-x-auto max-h-48 border border-slate-200 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse tabular-nums">
                    <thead className="bg-slate-100 text-slate-700 uppercase sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Nama</th>
                        <th className="py-2 px-3">Rombel</th>
                        <th className="py-2 px-3">JK</th>
                        <th className="py-2 px-3">NISN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {preview.students.slice(0, 12).map((s, idx) => (
                        <tr key={idx}>
                          <td className="py-1.5 px-3 font-semibold">{s.nama}</td>
                          <td className="py-1.5 px-3">{s.rombel}</td>
                          <td className="py-1.5 px-3">{s.jk}</td>
                          <td className="py-1.5 px-3 font-mono">{s.nisn || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmApply}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Terapkan Data Dapodik
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface BackupRestoreModalProps {
  open: boolean;
  onClose: () => void;
  state: AppState;
  snapshots: AutoBackupSnapshot[];
  onUpdateBackupConfig?: (patch: Partial<AutoBackupConfig>) => void;
  onUpdateAutoBackupConfig?: (patch: Partial<AutoBackupConfig>) => void;
  onDownloadBackupJson?: () => void;
  onDownloadJson?: () => void;
  onRestoreJson: (file: File) => void;
  onRestoreSnapshot: (id: string) => void;
  onDeleteSnapshot?: (id: string) => void;
  onFactoryReset: () => void;
}

export function BackupRestoreModal({
  open,
  onClose,
  state,
  snapshots,
  onUpdateBackupConfig,
  onUpdateAutoBackupConfig,
  onDownloadBackupJson,
  onDownloadJson,
  onRestoreJson,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onFactoryReset,
}: BackupRestoreModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const cfg: AutoBackupConfig = state.autoBackupConfig || {
    enabled: true,
    mode: 'snapshot',
    trigger: 'on_change',
  };

  const updateConfig = (patch: Partial<AutoBackupConfig>) => {
    const fn = onUpdateAutoBackupConfig || onUpdateBackupConfig;
    if (typeof fn === 'function') fn(patch);
  };

  const downloadJson = () => {
    const fn = onDownloadJson || onDownloadBackupJson;
    if (typeof fn === 'function') fn();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 no-print">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-4">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
              <Database className="w-5 h-5 text-sky-400" />
              <span>Backup, Auto-Backup &amp; Restore Database</span>
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Cadangkan, pulihkan, atau atur snapshot otomatis ke file JSON
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Pengaturan Auto-Backup Otomatis</span>
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Mencadangkan otomatis saat ada perubahan data atau secara berkala.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={Boolean(cfg.enabled)}
                  onChange={(e) => updateConfig({ enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-700"
                />
                <span className="text-xs font-bold text-emerald-900">
                  {cfg.enabled ? 'Aktif' : 'Nonaktif'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-emerald-950 mb-1">
                  Mode Auto-Backup
                </label>
                <select
                  value={cfg.mode || 'snapshot'}
                  onChange={(e) =>
                    updateConfig({
                      mode: e.target.value as AutoBackupConfig['mode'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-white text-slate-800 font-semibold"
                >
                  <option value="snapshot">Snapshot Lokal (Maks 10 Riwayat)</option>
                  <option value="download">Auto-Download File (.json)</option>
                  <option value="both">Snapshot Lokal + Auto-Download</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-emerald-950 mb-1">
                  Pemicu Otomatis
                </label>
                <select
                  value={cfg.trigger || 'on_change'}
                  onChange={(e) =>
                    updateConfig({
                      trigger: e.target.value as AutoBackupConfig['trigger'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-white text-slate-800 font-semibold"
                >
                  <option value="on_change">Setiap Ada Perubahan Data</option>
                  <option value="interval_5m">Berkala Setiap 5 Menit</option>
                  <option value="interval_15m">Berkala Setiap 15 Menit</option>
                </select>
              </div>
            </div>

            <div className="border-t border-emerald-200 pt-3">
              <div className="flex items-center justify-between mb-2 text-xs">
                <span className="font-bold text-emerald-950">
                  Riwayat Snapshot Otomatis ({snapshots.length}/10)
                </span>
                <span className="text-emerald-700">Tersimpan di browser</span>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {snapshots.length === 0 ? (
                  <p className="text-xs text-emerald-800/70 italic">Belum ada snapshot.</p>
                ) : (
                  snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-emerald-100 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{snap.reason}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {snap.timestamp} · {snap.studentCount} siswa · {snap.mutasiCount} mutasi
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRestoreSnapshot(snap.id)}
                          title="Pulihkan snapshot ini"
                          className="p-1.5 rounded text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        {typeof onDeleteSnapshot === 'function' && (
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            title="Hapus snapshot"
                            className="p-1.5 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                1. Unduh Backup Database Lengkap (.json)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Terakhir dibackup: {state.meta?.lastBackup || 'Belum pernah'}
              </p>
            </div>
            <button
              type="button"
              onClick={downloadJson}
              className="px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Unduh Backup (.json)
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                2. Pulihkan / Restore dari File Backup (.json)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Unggah file backup JSON untuk memulihkan seluruh data aplikasi.
              </p>
            </div>
            <label className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shrink-0 inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              Pilih File JSON
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onRestoreJson(file);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-rose-900 text-sm">
                3. Reset ke Data Bawaan Awal (218 Siswa + 13 PTK)
              </h4>
              <p className="text-xs text-rose-700/80 mt-0.5">
                Mengembalikan seluruh database ke kondisi awal dan menghapus mutasi lokal.
              </p>
            </div>
            <div className="shrink-0">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Reset Data Bawaan
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onFactoryReset();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-2 rounded-lg bg-rose-800 hover:bg-rose-900 text-white text-xs font-bold cursor-pointer"
                  >
                    Ya, Reset Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
