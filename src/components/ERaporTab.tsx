import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { DEFAULT_ERAPOR_URL } from '../data/initialData';

export function ERaporTab() {
  const [iframeKey, setIframeKey] = useState(0);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isExpanded, setIsExpanded] = useState(false);
  const [serverStatus, setServerStatus] = useState<{
    checking: boolean;
    reachable: boolean | null;
    latencyMs?: number;
  }>({ checking: true, reachable: null });

  const checkServer = async () => {
    setServerStatus((prev) => ({ ...prev, checking: true }));
    try {
      const res = await fetch('/api/erapor/status');
      const data = await res.json();
      setServerStatus({
        checking: false,
        reachable: Boolean(data.reachable),
        latencyMs: data.latencyMs,
      });
    } catch {
      setServerStatus({ checking: false, reachable: false });
    }
  };

  useEffect(() => {
    checkServer();
  }, []);

  const frameWidthClass =
    viewportMode === 'mobile'
      ? 'max-w-[400px] mx-auto'
      : viewportMode === 'tablet'
        ? 'max-w-[820px] mx-auto'
        : 'w-full';

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col ${
        isExpanded ? 'fixed inset-3 z-50 shadow-2xl' : ''
      }`}
    >
      {/* Portal Toolbar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Portal e-Rapor SD Negeri Sindangsari 04
            </h2>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={`text-xs font-semibold tabular-nums ${
                serverStatus.checking
                  ? 'text-slate-500'
                  : serverStatus.reachable
                    ? 'text-emerald-700'
                    : 'text-rose-700'
              }`}
            >
              {serverStatus.checking
                ? 'Memeriksa server...'
                : serverStatus.reachable
                  ? `Server Aktif (${serverStatus.latencyMs} ms)`
                  : 'Server Tidak Terjangkau'}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono truncate mt-0.5">{DEFAULT_ERAPOR_URL}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Responsive Viewport Preview Controls */}
          <div className="hidden sm:flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setViewportMode('desktop')}
              title="Tampilan Desktop"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewportMode === 'desktop'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('tablet')}
              title="Tampilan Tablet"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewportMode === 'tablet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              title="Tampilan Mobile"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewportMode === 'mobile'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setIframeKey((k) => k + 1);
              checkServer();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isExpanded ? 'Kecilkan' : 'Layar Penuh'}</span>
          </button>

          <a
            href={DEFAULT_ERAPOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Buka Tab Baru</span>
          </a>
        </div>
      </div>

      {/* Embedded e-Rapor Web Frame */}
      <div className="bg-slate-100 p-2 sm:p-3 flex-1">
        <div
          className={`${frameWidthClass} bg-white rounded-lg border border-slate-200 overflow-hidden transition-all`}
        >
          <iframe
            key={iframeKey}
            src={DEFAULT_ERAPOR_URL}
            title="Portal e-Rapor SD Negeri Sindangsari 04"
            className={`w-full border-0 ${isExpanded ? 'h-[calc(100vh-110px)]' : 'h-[74vh] min-h-[540px]'}`}
            allow="clipboard-read; clipboard-write; fullscreen"
          />
        </div>
      </div>
    </div>
  );
}
