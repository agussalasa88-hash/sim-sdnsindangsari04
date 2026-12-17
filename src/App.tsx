import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  CloudDownload,
  CloudUpload,
  Database,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MonitorCheck,
  Printer,
  RefreshCw,
  Save,
  ShieldCheck,
  Table2,
  Users,
  X,
} from 'lucide-react';
import {
  APP_COPYRIGHT,
  createDefaultState,
  DEFAULT_DAPODIK_URL,
  DEVELOPER_WA_URL,
} from './data/initialData';
import {
  ActiveTab,
  AppState,
  AutoBackupSnapshot,
  DapodikAutoSyncConfig,
  DapodikSyncLogEntry,
  MutasiKeluarRecord,
  MutasiMasukRecord,
} from './types/school';
import {
  calculateRombelAggregation,
  exportToExcel,
  formatTimestampIndo,
  mergeDapodikSyncIntoState,
  ParsedDapodikUpload,
} from './utils/schoolLogic';
import { DashboardTab } from './components/DashboardTab';
import { RekapRombelTab } from './components/RekapRombelTab';
import { MutasiTab } from './components/MutasiTab';
import { MasterSiswaTab } from './components/MasterSiswaTab';
import { PtkTab } from './components/PtkTab';
import { IdentitasSanitasiTab } from './components/IdentitasSanitasiTab';
import { SarprasTab } from './components/SarprasTab';
import { DapodikServerStatus, TarikDataTab } from './components/TarikDataTab';
import { ERaporTab } from './components/ERaporTab';
import { PrintableReportContent, PrintPreviewModal } from './components/PrintReport';
import { BackupRestoreModal, DapodikUploadModal } from './components/Modals';

const STORAGE_KEY = 'sdn_sindangsari_04_integrated_v4';
const SNAPSHOT_STORAGE_KEY = 'sdn_sindangsari_04_auto_snapshots_v4';
const AUTOSYNC_CONFIG_KEY = 'sdn_sindangsari_04_autosync_v1';
const CUSTOM_LOGO_URL = '/sim-sdnsindangsari04/logo-sekolah.png';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.identitas && Array.isArray(parsed.masterStudents)) {
        const base = createDefaultState();
        return {
          ...base,
          ...parsed,
          meta: { ...base.meta, ...(parsed.meta || {}) },
          autoBackupConfig: { ...base.autoBackupConfig, ...(parsed.autoBackupConfig || {}) },
          identitas: { ...base.identitas, ...(parsed.identitas || {}) },
        };
      }
    }
  } catch {
    // fallback to default
  }
  return createDefaultState();
}

function loadSnapshots(): AutoBackupSnapshot[] {
  try {
    const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch {
    // ignore
  }
  return [];
}

function loadAutoSyncConfig(): DapodikAutoSyncConfig {
  try {
    const raw = localStorage.getItem(AUTOSYNC_CONFIG_KEY);
    if (raw) {
      return {
        enabled: true,
        intervalMinutes: 15,
        syncOnLoad: true,
        keepLocalMutasi: true,
        baseUrl: DEFAULT_DAPODIK_URL,
        npsn: '20218166',
        ...JSON.parse(raw),
      };
    }
  } catch {
    // ignore
  }
  return {
    enabled: true,
    intervalMinutes: 15,
    syncOnLoad: true,
    keepLocalMutasi: true,
    baseUrl: DEFAULT_DAPODIK_URL,
    npsn: '20218166',
  };
}

async function parseResponseSafe(res: Response) {
  const rawText = await res.text();
  const contentType = res.headers.get('content-type') || '';
  const trimmed = rawText.trim();

  if (
    !contentType.toLowerCase().includes('application/json') &&
    (trimmed.startsWith('<!doctype') || trimmed.startsWith('<html') || trimmed.startsWith('<'))
  ) {
    throw new Error(
      `Endpoint mengembalikan HTML (HTTP ${res.status}), bukan JSON. Pastikan URL proxy/Web Service Dapodik aktif dan mengembalikan JSON.`
    );
  }

  try {
    return JSON.parse(rawText);
  } catch {
    throw new Error(
      `Respons bukan JSON yang valid (HTTP ${res.status}): ${trimmed.slice(0, 120) || 'kosong'}`
    );
  }
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadInitialState());
  const [snapshots, setSnapshots] = useState<AutoBackupSnapshot[]>(() => loadSnapshots());
  const [autoSyncConfig, setAutoSyncConfig] = useState<DapodikAutoSyncConfig>(() =>
    loadAutoSyncConfig()
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [dapodikUploadOpen, setDapodikUploadOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [logoFailed, setLogoFailed] = useState(false);

  const [dapodikStatus, setDapodikStatus] = useState<DapodikServerStatus | null>(() => ({
    configured: false,
    source: 'none',
    baseUrl: autoSyncConfig.baseUrl || DEFAULT_DAPODIK_URL,
    npsn: autoSyncConfig.npsn || '20218166',
    keyPreview: null,
    lastSyncAt: null,
    lastSyncSummary: null,
  }));
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeSyncScope, setActiveSyncScope] = useState<string | null>(null);
  const [syncLogs, setSyncLogs] = useState<DapodikSyncLogEntry[]>([]);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [nextSyncLabel, setNextSyncLabel] = useState<string | null>(null);
  const syncOnLoadTriggeredRef = useRef(false);

  const aggregation = useMemo(() => calculateRombelAggregation(appState), [appState]);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // ignore
    }
  }, [appState]);

  useEffect(() => {
    try {
      localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshots));
    } catch {
      // ignore
    }
  }, [snapshots]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTOSYNC_CONFIG_KEY, JSON.stringify(autoSyncConfig));
    } catch {
      // ignore
    }
  }, [autoSyncConfig]);

  const triggerAutoBackupOnEvent = useCallback(
    (reason: string, targetState: AppState) => {
      const cfg = targetState.autoBackupConfig;
      if (!cfg?.enabled) return;

      const nowStr = formatTimestampIndo();
      if (cfg.mode === 'snapshot' || cfg.mode === 'both') {
        const snap: AutoBackupSnapshot = {
          id: `SNAP-${Date.now()}`,
          timestamp: nowStr,
          reason,
          studentCount: targetState.masterStudents.length,
          mutasiCount: targetState.mutasiMasuk.length + targetState.mutasiKeluar.length,
          state: JSON.parse(JSON.stringify(targetState)),
        };
        setSnapshots((prev) => [snap, ...prev].slice(0, 10));
      }

      if (cfg.mode === 'download' || cfg.mode === 'both') {
        const backupWrapper = {
          app: `Sistem Informasi — ${targetState.identitas.namaSekolah}`,
          npsn: targetState.identitas.npsn,
          exportedAt: new Date().toISOString(),
          state: targetState,
        };
        const blob = new Blob([JSON.stringify(backupWrapper, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AutoBackup_SDN_Sindangsari_04_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    },
    []
  );

  const handleSaveServerConfig = useCallback(
    async (baseUrl: string, npsn: string, wsKey: string): Promise<boolean> => {
      const cleanUrl = (baseUrl || DEFAULT_DAPODIK_URL).trim().replace(/\/+$/, '');
      const cleanNpsn = (npsn || '20218166').trim();
      const cleanKey = wsKey.trim();

      if (!cleanUrl) {
        showToast('URL Aplikasi Dapodik wajib diisi.', 'error');
        return false;
      }

      const prevConfigured = Boolean(dapodikStatus?.configured);
      const isNowConfigured = Boolean(cleanKey) || prevConfigured;
      const maskedKey = cleanKey
        ? `${cleanKey.slice(0, 3)}***${cleanKey.slice(-3)}`
        : dapodikStatus?.keyPreview || null;

      setAutoSyncConfig((prev) => ({
        ...prev,
        baseUrl: cleanUrl,
        npsn: cleanNpsn,
      }));

      setDapodikStatus({
        configured: isNowConfigured,
        source: isNowConfigured ? 'session' : 'none',
        baseUrl: cleanUrl,
        npsn: cleanNpsn,
        keyPreview: maskedKey,
        lastSyncAt: dapodikStatus?.lastSyncAt || null,
        lastSyncSummary: dapodikStatus?.lastSyncSummary || null,
      });

      setLastSyncError(null);
      showToast(
        isNowConfigured
          ? 'Konfigurasi koneksi Dapodik berhasil disimpan.'
          : 'URL & NPSN disimpan. Isi Key Web Service Dapodik untuk sinkronisasi.',
        'success'
      );
      return true;
    },
    [dapodikStatus, showToast]
  );

  const handleTriggerDapodikSync = useCallback(
    async (
      scope: 'all' | 'sekolah' | 'rombel' | 'pd' | 'gtk' = 'all',
      overrideKey?: string,
      silent = false
    ) => {
      if (isSyncing) return;
      const startedAt = performance.now();
      setIsSyncing(true);
      setActiveSyncScope(scope);
      setLastSyncError(null);

      const baseUrl = (autoSyncConfig.baseUrl || DEFAULT_DAPODIK_URL).trim().replace(/\/+$/, '');
      const npsn = (autoSyncConfig.npsn || '20218166').trim();
      const keyParam = overrideKey?.trim() ? `&key=${encodeURIComponent(overrideKey.trim())}` : '';

      const endpointMap: Record<
        'sekolah' | 'rombel' | 'pd' | 'gtk',
        { key: 'sekolah' | 'rombels' | 'students' | 'ptk'; path: string }
      > = {
        sekolah: { key: 'sekolah', path: '/WebService/getSekolah' },
        rombel: { key: 'rombels', path: '/WebService/getRombonganBelajar' },
        pd: { key: 'students', path: '/WebService/getPesertaDidik' },
        gtk: { key: 'ptk', path: '/WebService/getGtk' },
      };

      const targetScopes: Array<'sekolah' | 'rombel' | 'pd' | 'gtk'> =
        scope === 'all' ? ['sekolah', 'rombel', 'pd', 'gtk'] : [scope];

      try {
        const collectedData: Record<string, any> = {};
        const errors: string[] = [];

        for (const s of targetScopes) {
          const cfg = endpointMap[s];
          const url = `${baseUrl}${cfg.path}?npsn=${encodeURIComponent(npsn)}${keyParam}`;
          try {
            const res = await fetch(url, {
              headers: { Accept: 'application/json' },
            });
            const payload = await parseResponseSafe(res);
            if (!res.ok) {
              throw new Error(payload?.message || `HTTP ${res.status} dari ${cfg.path}`);
            }
            const extracted =
              payload?.data ??
              payload?.rows ??
              (Array.isArray(payload) ? payload : payload);
            collectedData[cfg.key] = extracted;
          } catch (epErr: any) {
            errors.push(`${cfg.path}: ${epErr?.message || 'Gagal mengambil data'}`);
          }
        }

        const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
        const hasAnyData = Object.keys(collectedData).length > 0;

        if (!hasAnyData || errors.length === targetScopes.length) {
          const errMsg =
            errors[0] ||
            'Tidak ada data JSON yang diterima dari server Dapodik/proxy. Periksa URL, Key Web Service, dan CORS server.';
          setLastSyncError(errMsg);
          setSyncLogs((prev) =>
            [
              {
                id: `LOG-${Date.now()}`,
                timestamp: formatTimestampIndo(),
                scope: scope.toUpperCase(),
                success: false,
                durationMs,
                summary: errMsg,
              },
              ...prev,
            ].slice(0, 25)
          );
          if (!silent) showToast(errMsg, 'error');
          return;
        }

        const syncedAt = formatTimestampIndo();
        setAppState((prev) => {
          const merged = mergeDapodikSyncIntoState(
            prev,
            { syncedAt, data: collectedData },
            autoSyncConfig.keepLocalMutasi
          );
          triggerAutoBackupOnEvent(`Sinkronisasi Dapodik (${scope})`, merged);
          return merged;
        });

        const parts: string[] = [];
        if (collectedData.sekolah) parts.push('Identitas Sekolah');
        if (Array.isArray(collectedData.rombels)) {
          parts.push(
            `${collectedData.rombels.filter((r: any) => r?.isReguler !== false).length} Rombel`
          );
        }
        if (Array.isArray(collectedData.students)) {
          parts.push(`${collectedData.students.length} Siswa`);
        }
        if (Array.isArray(collectedData.ptk)) {
          parts.push(`${collectedData.ptk.length} GTK`);
        }
        if (errors.length > 0) parts.push(`${errors.length} peringatan`);
        const summary = parts.join(' · ') || 'Selesai';

        setDapodikStatus((prev) => ({
          configured: prev?.configured ?? Boolean(overrideKey?.trim()),
          source: prev?.source ?? (overrideKey?.trim() ? 'session' : 'none'),
          baseUrl,
          npsn,
          keyPreview: prev?.keyPreview ?? null,
          lastSyncAt: syncedAt,
          lastSyncSummary: summary,
        }));

        setSyncLogs((prev) =>
          [
            {
              id: `LOG-${Date.now()}`,
              timestamp: syncedAt,
              scope: scope.toUpperCase(),
              success: errors.length === 0,
              durationMs,
              summary,
            },
            ...prev,
          ].slice(0, 25)
        );

        if (!silent) {
          showToast(
            `Sinkronisasi Dapodik: ${summary}`,
            errors.length > 0 ? 'info' : 'success'
          );
        }
      } catch (err: any) {
        const msg = err?.message || 'Kesalahan jaringan saat menarik data Dapodik.';
        setLastSyncError(msg);
        if (!silent) showToast(msg, 'error');
      } finally {
        setIsSyncing(false);
        setActiveSyncScope(null);
      }
    },
    [
      isSyncing,
      autoSyncConfig.baseUrl,
      autoSyncConfig.npsn,
      autoSyncConfig.keepLocalMutasi,
      triggerAutoBackupOnEvent,
      showToast,
    ]
  );

  useEffect(() => {
    if (
      dapodikStatus?.configured &&
      autoSyncConfig.syncOnLoad &&
      !syncOnLoadTriggeredRef.current
    ) {
      syncOnLoadTriggeredRef.current = true;
      handleTriggerDapodikSync('all', undefined, true);
    }
  }, [dapodikStatus?.configured, autoSyncConfig.syncOnLoad, handleTriggerDapodikSync]);

  useEffect(() => {
    if (!autoSyncConfig.enabled || !dapodikStatus?.configured) {
      setNextSyncLabel(null);
      return;
    }
    const ms = Math.max(5, autoSyncConfig.intervalMinutes) * 60 * 1000;
    const updateLabel = () => {
      const nextDate = new Date(Date.now() + ms);
      setNextSyncLabel(
        nextDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateLabel();
    const timer = setInterval(() => {
      handleTriggerDapodikSync('all', undefined, true);
      updateLabel();
    }, ms);
    return () => clearInterval(timer);
  }, [
    autoSyncConfig.enabled,
    autoSyncConfig.intervalMinutes,
    dapodikStatus?.configured,
    handleTriggerDapodikSync,
  ]);

  useEffect(() => {
    const cfg = appState.autoBackupConfig;
    if (!cfg.enabled || cfg.trigger === 'on_change') return;
    const ms = cfg.trigger === 'interval_5m' ? 5 * 60 * 1000 : 15 * 60 * 1000;
    const timer = setInterval(() => {
      triggerAutoBackupOnEvent('Auto-Backup Terjadwal', appState);
    }, ms);
    return () => clearInterval(timer);
  }, [appState, triggerAutoBackupOnEvent]);

  const handleAddMutasiMasuk = (entry: MutasiMasukRecord) => {
    setAppState((prev) => {
      const next: AppState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: formatTimestampIndo() },
        mutasiMasuk: [entry, ...prev.mutasiMasuk],
      };
      triggerAutoBackupOnEvent(`Mutasi Masuk: ${entry.nama}`, next);
      return next;
    });
    showToast(`Mutasi masuk ${entry.nama} (${entry.rombel}) berhasil dicatat.`, 'success');
  };

  const handleDeleteMutasiMasuk = (id: string) => {
    setAppState((prev) => {
      const target = prev.mutasiMasuk.find((m) => m.id === id);
      const next: AppState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: formatTimestampIndo() },
        mutasiMasuk: prev.mutasiMasuk.filter((m) => m.id !== id),
      };
      if (target) triggerAutoBackupOnEvent(`Hapus Mutasi Masuk: ${target.nama}`, next);
      return next;
    });
    showToast('Catatan mutasi masuk dihapus.', 'info');
  };

  const handleAddMutasiKeluar = (entry: MutasiKeluarRecord) => {
    setAppState((prev) => {
      const next: AppState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: formatTimestampIndo() },
        mutasiKeluar: [entry, ...prev.mutasiKeluar],
      };
      triggerAutoBackupOnEvent(`Mutasi Keluar: ${entry.nama}`, next);
      return next;
    });
    showToast(`Mutasi keluar ${entry.nama} dari ${entry.rombel} berhasil dicatat.`, 'success');
  };

  const handleDeleteMutasiKeluar = (id: string) => {
    setAppState((prev) => {
      const target = prev.mutasiKeluar.find((k) => k.id === id);
      const next: AppState = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: formatTimestampIndo() },
        mutasiKeluar: prev.mutasiKeluar.filter((k) => k.id !== id),
      };
      if (target) triggerAutoBackupOnEvent(`Batalkan Mutasi Keluar: ${target.nama}`, next);
      return next;
    });
    showToast('Status aktif siswa dipulihkan.', 'info');
  };

  const handleManualSave = () => {
    setAppState((prev) => {
      const next = {
        ...prev,
        meta: { ...prev.meta, lastUpdated: formatTimestampIndo() },
      };
      triggerAutoBackupOnEvent('Simpan Manual', next);
      return next;
    });
    showToast('Seluruh perubahan data berhasil disimpan.', 'success');
  };

  const handleApplyUpload = (parsed: ParsedDapodikUpload, keepMutasi: boolean) => {
    setAppState((prev) => {
      const next: AppState = {
        ...prev,
        meta: {
          ...prev.meta,
          lastUpdated: formatTimestampIndo(),
          sourceText: `Upload Dapodik (${parsed.fileName})`,
        },
        masterStudents: parsed.students ? parsed.students : prev.masterStudents,
        ptk: parsed.ptk ? parsed.ptk : prev.ptk,
        identitas: parsed.identitas ? { ...prev.identitas, ...parsed.identitas } : prev.identitas,
        mutasiMasuk: keepMutasi ? prev.mutasiMasuk : [],
        mutasiKeluar: keepMutasi ? prev.mutasiKeluar : [],
      };
      triggerAutoBackupOnEvent(`Upload File Dapodik (${parsed.type})`, next);
      return next;
    });
    showToast(`Data ${parsed.fileName} berhasil diterapkan.`, 'success');
  };

  const handleDownloadBackupJson = () => {
    const nowStr = formatTimestampIndo();
    const updatedState: AppState = {
      ...appState,
      meta: { ...appState.meta, lastBackup: nowStr },
    };
    setAppState(updatedState);

    const backupWrapper = {
      app: `Sistem Informasi — ${updatedState.identitas.namaSekolah}`,
      npsn: updatedState.identitas.npsn,
      exportedAt: new Date().toISOString(),
      state: updatedState,
    };
    const blob = new Blob([JSON.stringify(backupWrapper, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_SDN_Sindangsari_04_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup database lengkap (.json) berhasil diunduh.', 'success');
  };

  const handleRestoreJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawState = parsed.state ? parsed.state : parsed;
      if (!rawState.identitas || !Array.isArray(rawState.masterStudents)) {
        throw new Error('Struktur file backup JSON tidak sesuai.');
      }
      const { bantuan: _b, sarana: _s, ...cleanRestored } = rawState;
      const base = createDefaultState();
      setAppState({
        ...base,
        ...cleanRestored,
        meta: {
          ...base.meta,
          ...(cleanRestored.meta || {}),
          sourceText: `Restore Backup (${file.name})`,
          lastUpdated: formatTimestampIndo(),
        },
      });
      setBackupModalOpen(false);
      showToast('Database berhasil dipulihkan dari file backup JSON.', 'success');
    } catch (err: any) {
      showToast(`Gagal memulihkan backup: ${err?.message || 'Format salah'}`, 'error');
    }
  };

  const handleRestoreSnapshot = (id: string) => {
    const snap = snapshots.find((s) => s.id === id);
    if (!snap) return;
    const base = createDefaultState();
    const { bantuan: _b, sarana: _s, ...cleanState } = snap.state as any;
    setAppState({
      ...base,
      ...cleanState,
      meta: {
        ...base.meta,
        ...(cleanState.meta || {}),
        sourceText: `Dipulihkan dari Snapshot (${snap.timestamp})`,
        lastUpdated: formatTimestampIndo(),
      },
    });
    setBackupModalOpen(false);
    showToast(`Database dipulihkan ke snapshot ${snap.timestamp}.`, 'success');
  };

  const handleFactoryReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAppState(createDefaultState());
    setBackupModalOpen(false);
    showToast('Database dikembalikan ke data awal SD Negeri Sindangsari 04.', 'info');
  };

  const handleDirectPrint = () => {
    setTimeout(() => window.print(), 120);
  };

  const totalMutasi = appState.mutasiMasuk.length + appState.mutasiKeluar.length;

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard & Ringkasan',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'rekap',
      label: 'Rekap Rombel & Mutasi',
      icon: <Table2 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'mutasi',
      label: 'Layanan Mutasi Siswa',
      icon: <ArrowLeftRight className="w-4 h-4 shrink-0" />,
      badge: totalMutasi,
    },
    {
      id: 'master',
      label: 'Database Master Siswa',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
      badge: aggregation.grand.akhirTotal,
    },
    {
      id: 'ptk',
      label: 'Guru & Tendik',
      icon: <Users className="w-4 h-4 shrink-0" />,
      badge: appState.ptk.length,
    },
    {
      id: 'identitas',
      label: 'Identitas & Sanitasi',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'sarpras',
      label: 'Sarana & Prasarana',
      icon: <Building2 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'tarik-data',
      label: 'Tarik Data Dapodik',
      icon: <CloudDownload className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'erapor',
      label: 'e-Rapor SD',
      icon: <MonitorCheck className="w-4 h-4 shrink-0" />,
    },
  ];

  const activeNavItem = navItems.find((n) => n.id === activeTab);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <div className="flex flex-1 min-h-screen no-print">
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          />
        )}

        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0B1F3A] text-slate-100 flex flex-col justify-between shrink-0 transition-transform duration-200 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex flex-col min-h-0 flex-1">
            <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
                  {!logoFailed ? (
                    <img
                      src={CUSTOM_LOGO_URL}
                      alt="Logo Sekolah"
                      onError={() => setLogoFailed(true)}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <svg viewBox="0 0 36 36" className="w-8 h-8" aria-label="Logo Sekolah">
                      <circle cx="18" cy="18" r="16" fill="#0B1F3A" />
                      <polygon
                        points="18,7 21,15 29,15 22.5,20 25,28 18,23 11,28 13.5,20 7,15 15,15"
                        fill="#FACC15"
                      />
                    </svg>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate">
                    {appState.identitas.namaSekolah}
                  </div>
                  <div className="text-[11px] text-sky-200/80 font-mono tabular-nums truncate">
                    NPSN {appState.identitas.npsn}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
                aria-label="Tutup Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="p-3 space-y-1 overflow-y-auto flex-1" aria-label="Navigasi Utama">
              {navItems.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-sky-600 text-white font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[11px] font-mono tabular-nums shrink-0 ${
                          active ? 'text-sky-100' : 'text-slate-400'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-white/10 text-[11px] text-slate-300 space-y-1">
            <div className="font-semibold text-white">Sistem Informasi Sekolah</div>
            <div className="text-slate-400">{appState.identitas.kurikulum}</div>
            <a
              href={DEVELOPER_WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block pt-1.5 text-sky-300 hover:text-sky-200 transition-colors"
            >
              {APP_COPYRIGHT}
            </a>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Buka Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  {activeNavItem?.label}
                </h1>
                <p className="text-xs text-slate-500 truncate hidden sm:block">
                  {appState.identitas.alamat}, {appState.identitas.kecamatan},{' '}
                  {appState.identitas.kabupaten}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('tarik-data')}
                title="Sinkronisasi Dapodik"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Tarik Data</span>
              </button>

              <button
                type="button"
                onClick={handleManualSave}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Simpan</span>
              </button>

              <button
                type="button"
                onClick={() => setPrintPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak / PDF</span>
              </button>

              <button
                type="button"
                onClick={() => setDapodikUploadOpen(true)}
                title="Upload File Dapodik"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Upload Dapodik</span>
              </button>

              <button
                type="button"
                onClick={() => setBackupModalOpen(true)}
                title="Backup & Restore"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Database className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Backup</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await exportToExcel(appState);
                    showToast('File Excel 4-Sheet berhasil diunduh.', 'success');
                  } catch {
                    showToast('Gagal membuat file Excel.', 'error');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Excel</span>
              </button>
            </div>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            <div className="bg-white rounded-xl px-4 py-2.5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  Sumber Data: <strong className="text-slate-900">{appState.meta.sourceText}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Diperbarui: <strong className="text-slate-800">{appState.meta.lastUpdated}</strong>
                </span>
                {appState.meta.lastDapodikSync && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-emerald-700 font-medium">
                      Sync Dapodik: {appState.meta.lastDapodikSync}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('tarik-data')}
                  className="text-sky-700 hover:text-sky-900 font-semibold underline cursor-pointer"
                >
                  Pengaturan Tarik Data
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleDirectPrint}
                  className="text-slate-700 hover:text-slate-950 font-semibold underline cursor-pointer"
                >
                  Cetak Langsung (PDF)
                </button>
              </div>
            </div>

            {activeTab === 'dashboard' && (
              <DashboardTab state={appState} aggregation={aggregation} />
            )}

            {activeTab === 'rekap' && (
              <RekapRombelTab state={appState} aggregation={aggregation} />
            )}

            {activeTab === 'mutasi' && (
              <MutasiTab
                state={appState}
                aggregation={aggregation}
                onAddMutasiMasuk={handleAddMutasiMasuk}
                onDeleteMutasiMasuk={handleDeleteMutasiMasuk}
                onAddMutasiKeluar={handleAddMutasiKeluar}
                onDeleteMutasiKeluar={handleDeleteMutasiKeluar}
              />
            )}

            {activeTab === 'master' && (
              <MasterSiswaTab state={appState} aggregation={aggregation} />
            )}

            {activeTab === 'ptk' && <PtkTab state={appState} />}

            {activeTab === 'identitas' && <IdentitasSanitasiTab state={appState} />}

            {activeTab === 'sarpras' && <SarprasTab state={appState} />}

            {activeTab === 'tarik-data' && (
              <TarikDataTab
                serverStatus={dapodikStatus}
                autoSyncConfig={autoSyncConfig}
                onUpdateAutoSyncConfig={(patch) =>
                  setAutoSyncConfig((prev) => ({ ...prev, ...patch }))
                }
                onSaveServerConfig={handleSaveServerConfig}
                onTriggerSync={(scope, overrideKey) =>
                  handleTriggerDapodikSync(scope, overrideKey, false)
                }
                isSyncing={isSyncing}
                activeSyncScope={activeSyncScope}
                syncLogs={syncLogs}
                lastError={lastSyncError}
                nextSyncLabel={nextSyncLabel}
              />
            )}

            {activeTab === 'erapor' && <ERaporTab state={appState} />}
          </main>
        </div>
      </div>

      <div className="print-only">
        <PrintableReportContent state={appState} aggregation={aggregation} />
      </div>

      <PrintPreviewModal
        open={printPreviewOpen}
        onClose={() => setPrintPreviewOpen(false)}
        state={appState}
        aggregation={aggregation}
        onDirectPrint={handleDirectPrint}
      />

      <DapodikUploadModal
        open={dapodikUploadOpen}
        onClose={() => setDapodikUploadOpen(false)}
        onApplyUpload={handleApplyUpload}
      />

      <BackupRestoreModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        state={appState}
        snapshots={snapshots}
        onDownloadJson={handleDownloadBackupJson}
        onRestoreJson={handleRestoreJson}
        onRestoreSnapshot={handleRestoreSnapshot}
        onFactoryReset={handleFactoryReset}
        onUpdateAutoBackupConfig={(cfg) =>
          setAppState((prev) => ({
            ...prev,
            autoBackupConfig: { ...prev.autoBackupConfig, ...cfg },
          }))
        }
      />

      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium border pointer-events-auto ${
              t.type === 'success'
                ? 'bg-emerald-900 text-emerald-50 border-emerald-700'
                : t.type === 'error'
                  ? 'bg-rose-900 text-rose-50 border-rose-700'
                  : 'bg-slate-900 text-slate-100 border-slate-700'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
