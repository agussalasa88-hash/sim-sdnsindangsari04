import { Building2 } from 'lucide-react';
import { AppState } from '../types/school';

interface SarprasTabProps {
  state: AppState;
}

export function SarprasTab({ state }: SarprasTabProps) {
  const categories = Array.from(new Set(state.prasarana.map((p) => p.kategori)));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Daftar Prasarana & Ruangan Sekolah</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Total luas lahan {state.identitas.luasTanah} m² dengan {state.prasarana.length} unit
              ruangan tercatat di Dapodik
            </p>
          </div>
          <div className="text-xs font-medium text-slate-600 tabular-nums">
            {categories.length} Kategori Ruangan · Status Lahan: {state.identitas.kepemilikan}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-sm">
          {state.prasarana.map((item, idx) => (
            <div
              key={`${item.nama}-${idx}`}
              className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 text-sky-700">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{item.nama}</div>
                  <div className="text-xs text-slate-500">{item.kategori}</div>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-700 font-mono tabular-nums shrink-0">
                {item.ukuran}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
