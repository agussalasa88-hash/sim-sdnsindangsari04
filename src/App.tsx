// Helper aman: membaca teks dulu dan mengecek apakah respons benar-benar JSON
  const parseResponseSafe = async (res: Response) => {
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
  };

  // Simpan / perbarui konfigurasi koneksi Dapodik di sisi klien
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

  // Sinkronisasi data Dapodik langsung ke endpoint WebService / proxy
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
            // Dukung struktur respons umum Dapodik / proxy ({ rows / data / langsung array/objek })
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
