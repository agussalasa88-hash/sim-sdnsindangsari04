export interface BackupSnapshot<T = unknown> {
  id: string;
  createdAt: string;
  reason: string;
  data: T;
}

const SNAPSHOT_KEY = 'sdn_sindangsari_04_snapshots_v1';
const LAST_DOWNLOAD_KEY = 'sdn_sindangsari_04_last_json_dl_v1';
const MAX_SNAPSHOTS = 10;
const DOWNLOAD_COOLDOWN_MS = 60_000; // minimal jeda 1 menit antar unduhan otomatis

export function downloadJsonBackup(data: unknown, prefix = 'backup-sdn-sindangsari-04'): void {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${prefix}-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  try {
    localStorage.setItem(LAST_DOWNLOAD_KEY, String(Date.now()));
  } catch {
    // abaikan jika storage penuh
  }
}

export function saveSnapshot<T>(data: T, reason: string): BackupSnapshot<T>[] {
  const existing = loadSnapshots<T>();
  const next: BackupSnapshot<T>[] = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toLocaleString('id-ID'),
      reason,
      data,
    },
    ...existing,
  ].slice(0, MAX_SNAPSHOTS);

  try {
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(next));
  } catch {
    // jika kuota penuh, sisakan 3 snapshot terbaru
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(next.slice(0, 3)));
    } catch {
      // abaikan
    }
  }
  return next;
}

export function loadSnapshots<T = unknown>(): BackupSnapshot<T>[] {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function triggerAutoBackupOnEvent<T>(
  data: T,
  reason: string,
  options?: { autoDownloadJson?: boolean }
): BackupSnapshot<T>[] {
  const snapshots = saveSnapshot(data, reason);

  if (options?.autoDownloadJson) {
    let canDownload = true;
    try {
      const last = Number(localStorage.getItem(LAST_DOWNLOAD_KEY) || '0');
      canDownload = Date.now() - last >= DOWNLOAD_COOLDOWN_MS;
    } catch {
      canDownload = true;
    }
    if (canDownload) {
      downloadJsonBackup(data, 'auto-backup-sdn-sindangsari-04');
    }
  }

  return snapshots;
}

export function parseJsonBackupFile<T = unknown>(file: File): Promise<T> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '')) as T;
        resolve(parsed);
      } catch {
        reject(new Error('File JSON tidak valid atau rusak.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file backup.'));
    reader.readAsText(file);
  });
}
