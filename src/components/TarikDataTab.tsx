import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  KeyRound,
  RefreshCw,
  Server,
  Settings2,
  Users,
} from 'lucide-react';
import {
  DapodikAutoSyncConfig,
  DapodikSyncLogEntry,
} from '../types/school';

export interface DapodikServerStatus {
  configured: boolean;
  source: 'env' | 'session' | 'none';
  baseUrl: string;
  npsn: string;
  keyPreview: string | null;
  lastSyncAt: string | null;
  lastSyncSummary: string | null;
}

interface TarikDataTabProps {
  serverStatus: DapodikServerStatus | null;
  autoSyncConfig: DapodikAutoSyncConfig;
  onUpdateAutoSyncConfig: (patch: Partial<DapodikAutoSyncConfig>) => void;
  onSaveServerConfig: (baseUrl: string, npsn: string, wsKey: string) => Promise<boolean>;
  onTriggerSync: (
    scope: 'all' | 'sekolah' | 'rombel' | 'pd' | 'gtk',
    overrideKey?: string
  ) => Promise<void>;
  isSyncing: boolean;
  activeSyncScope: string | null;
  syncLogs: DapodikSyncLogEntry[];
  lastError: string | null;
  nextSyncLabel: string | null;
}

export function TarikDataTab({
  serverStatus,
  autoSyncConfig,
  onUpdateAutoSyncConfig,
  onSaveServerConfig,
  onTriggerSync,
  isSyncing,
  activeSyncScope,
  syncLogs,
  lastError,
  nextSyncLabel,
}: TarikDataTabProps) {
  const [baseUrlInput, setBaseUrlInput] = useState(
    serverStatus?.baseUrl || autoSyncConfig.baseUrl
  );
  const [npsnInput, setNpsnInput] = useState(serverStatus?.npsn || autoSyncConfig.npsn);
  const [wsKeyInput, setWsKeyInput] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);

  const handleConfigSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    const ok = await onSaveServerConfig(baseUrlInput, npsnInput, wsKeyInput);
    setSavingConfig(false);
    if (ok) {
      setWsKeyInput('');
    }
  };

  const handleSaveAndSync = async () => {
    if (wsKeyInput.trim()) {
      setSavingConfig(true);
      const ok = await onSaveServerConfig(baseUrlInput, npsnInput, wsKeyInput);
      setSavingConfig(false);
      if (ok) {
        const keyToUse = wsKeyInput.trim();
        setWsKeyInput('');
        await onTriggerSync('all', keyToUse);
      }
      return;
    }
    await onTriggerSync('all');
  };

  const endpointCards: Array<{
    scope: 'sekolah' | 'rombel' | 'pd' | 'gtk';
    title: string;
    endpoint: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      scope: 'sekolah',
      title: 'Identitas Sekolah',
      endpoint: '/WebService/getSekolah',
      description: 'Nama satuan pendidikan, NPSN, NSS, alamat, koordinat & kontak.',
      icon: <Building2 className="w-5 h-5 text-sky-700" />,
    },
    {
      scope: 'rombel',
      title: 'Rombongan Belajar',
      endpoint: '/WebService/getRombonganBelajar',
      description: 'Daftar kelas reguler, ruang kelas, kurikulum & wali kelas.',
      icon: <BookOpen className="w-5 h-5 text-indigo-700" />,
    },
    {
      scope: 'pd',
      title: 'Peserta Didik',
      endpoint: '/WebService/getPesertaDidik',
      description: 'Seluruh siswa aktif Dapodik lengkap dengan NISN, NIK, JK & rombel.',
      icon: <GraduationCap className="w-5 h-5 text-emerald-700" />,
    },
    {
      scope: 'gtk',
      title: 'Guru & Tendik (PTK)',
      endpoint: '/WebService/getGtk',
      description: 'Data GTK terdaftar, NIP, NUPTK, status kepegawaian & golongan.',
      icon: <Users className="w-5 h-5 text-amber-700" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banner Header & Primary Sync Action */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="text-sky-700">Integrasi Web Service Dapodik</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={
                serverStatus?.configured ? 'text-emerald-700' : 'text-amber-700'
              }
            >
              {serverStatus?.configured
                ? `Kunci Terhubung (${serverStatus.keyPreview || 'Aktif'})`
                : 'Key Web Service Belum Diisi'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Tarik Data & Sinkronisasi Otomatis Dapodik
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Menarik data langsung secara aman melalui server proxy dari aplikasi Dapodik sekolah{' '}
            <span className="font-mono text-slate-800">{serverStatus?.baseUrl || autoSyncConfig.baseUrl}</span>{' '}
            untuk memperbarui Identitas, Rombel, Siswa, dan GTK tanpa merusak riwayat mutasi lokal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={isSyncing || savingConfig}
            onClick={handleSaveAndSync}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:bg-slate-400 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>
              {isSyncing
                ? `Menarik Data (${activeSyncScope === 'all' ? 'Semua' : activeSyncScope})...`
                : 'Tarik Semua Data Sekarang'}
            </span>
          </button>
        </div>
      </div>

      {lastError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-sm text-rose-900">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Sinkronisasi Memerlukan Perhatian</div>
            <p className="text-xs mt-0.5 text-rose-800">{lastError}</p>
          </div>
        </div>
      )}

      {/* Grid: Pengaturan Koneksi Web Service + Sinkronisasi Otomatis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Koneksi Server Dapodik */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
            <Server className="w-5 h-5 text-sky-700" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Konfigurasi Koneksi Web Service Dapodik
              </h3>
              <p className="text-xs text-slate-500">
                Kunci Web Service disimpan aman di sisi server (tidak diekspos ke browser)
              </p>
            </div>
          </div>

          <form onSubmit={handleConfigSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  URL Aplikasi Dapodik
                </label>
                <input
                  type="url"
                  required
                  value={baseUrlInput}
                  onChange={(e) => setBaseUrlInput(e.target.value)}
                  placeholder="https://dapo-sdnsindangsari04.erapormuweb.my.id"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-600 outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  NPSN Sekolah
                </label>
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={npsnInput}
                  onChange={(e) => setNpsnInput(e.target.value)}
                  placeholder="20218166"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-600 outline-none font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Key Web Service Dapodik
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={wsKeyInput}
                    onChange={(e) => setWsKeyInput(e.target.value)}
                    placeholder={
                      serverStatus?.configured
                        ? `Tersimpan (${serverStatus.keyPreview}) — isi untuk mengganti`
                        : 'Masukkan Web Service Key Dapodik Anda'
                    }
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-600 outline-none font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {savingConfig ? 'Menyimpan...' : 'Simpan Konfigurasi'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Pengaturan Auto-Sync */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <Settings2 className="w-5 h-5 text-emerald-700" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Jadwal Sinkronisasi Otomatis
                  </h3>
                  <p className="text-xs text-slate-500">Tarik data berkala tanpa klik manual</p>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncConfig.enabled}
                  onChange={(e) => onUpdateAutoSyncConfig({ enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-sky-700 focus:ring-sky-600"
                />
                <span
                  className={`text-xs font-bold ${
                    autoSyncConfig.enabled ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {autoSyncConfig.enabled ? 'Aktif' : 'Nonaktif'}
                </span>
              </label>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Interval Tarik Data Otomatis
                </label>
                <select
                  value={autoSyncConfig.intervalMinutes}
                  onChange={(e) =>
                    onUpdateAutoSyncConfig({ intervalMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-sky-600 outline-none"
                >
                  <option value={5}>Setiap 5 Menit</option>
                  <option value={15}>Setiap 15 Menit</option>
                  <option value={30}>Setiap 30 Menit</option>
                  <option value={60}>Setiap 1 Jam</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncConfig.syncOnLoad}
                  onChange={(e) => onUpdateAutoSyncConfig({ syncOnLoad: e.target.checked })}
                  className="w-4 h-4 rounded text-sky-700 focus:ring-sky-600"
                />
                <span>Sinkronisasi otomatis saat aplikasi pertama kali dibuka</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncConfig.keepLocalMutasi}
                  onChange={(e) => onUpdateAutoSyncConfig({ keepLocalMutasi: e.target.checked })}
                  className="w-4 h-4 rounded text-sky-700 focus:ring-sky-600"
                />
                <span>Pertahankan riwayat mutasi masuk & keluar lokal saat sinkronisasi</span>
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {autoSyncConfig.enabled && nextSyncLabel
                ? `Jadwal berikutnya: ${nextSyncLabel}`
                : 'Auto-sync sedang nonaktif'}
            </span>
            {serverStatus?.lastSyncSummary && (
              <span className="font-medium text-emerald-700">{serverStatus.lastSyncSummary}</span>
            )}
          </div>
        </div>
      </div>

      {/* 4 Kartu Endpoint Tarik Data Parsial */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {endpointCards.map((card) => {
          const busy = isSyncing && (activeSyncScope === card.scope || activeSyncScope === 'all');
          return (
            <div
              key={card.scope}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center">
                    {card.icon}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{card.endpoint}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{card.title}</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.description}</p>
              </div>
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => onTriggerSync(card.scope)}
                className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                <span>{busy ? 'Menarik...' : `Tarik ${card.title}`}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Riwayat Sinkronisasi WebService */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Riwayat Sinkronisasi Web Service</h3>
            <p className="text-xs text-slate-500">
              Catatan penarikan data otomatis maupun manual dari server Dapodik
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">{syncLogs.length} catatan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Cakupan Data</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Durasi</th>
                <th className="py-3 px-4">Ringkasan Hasil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {syncLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Belum ada riwayat penarikan data Web Service pada sesi ini.
                  </td>
                </tr>
              ) : (
                syncLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{log.scope}</td>
                    <td className="py-2.5 px-4">
                      {log.success ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Berhasil
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                          <AlertCircle className="w-3.5 h-3.5" /> Gagal
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-500">{log.durationMs} ms</td>
                    <td className="py-2.5 px-4 text-slate-700">{log.summary}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
