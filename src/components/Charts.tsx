import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { RombelSummaryRow } from '../types/school';

interface RombelBarChartProps {
  rows: RombelSummaryRow[];
}

export function RombelBarChart({ rows }: RombelBarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (instanceRef.current) {
      instanceRef.current.destroy();
    }

    instanceRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: rows.map((r) => r.rombel),
        datasets: [
          {
            label: 'Laki-laki (L)',
            data: rows.map((r) => r.akhirL),
            backgroundColor: '#0369a1',
            borderRadius: 5,
          },
          {
            label: 'Perempuan (P)',
            data: rows.map((r) => r.akhirP),
            backgroundColor: '#e11d48',
            borderRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 12,
              font: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' },
            },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 5 } },
        },
      },
    });

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
        instanceRef.current = null;
      }
    };
  }, [rows]);

  return <canvas ref={canvasRef} />;
}

interface PtkDoughnutChartProps {
  pns: number;
  pppk: number;
  honorer: number;
}

export function PtkDoughnutChart({ pns, pppk, honorer }: PtkDoughnutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (instanceRef.current) {
      instanceRef.current.destroy();
    }

    instanceRef.current = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: [`PNS (${pns})`, `PPPK (${pppk})`, `Honorer (${honorer})`],
        datasets: [
          {
            data: [pns, pppk, honorer],
            backgroundColor: ['#0369a1', '#16a34a', '#d97706'],
            borderWidth: 2,
            borderColor: '#ffffff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 14,
              font: { family: 'Plus Jakarta Sans', size: 12 },
            },
          },
        },
      },
    });

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
        instanceRef.current = null;
      }
    };
  }, [pns, pppk, honorer]);

  return <canvas ref={canvasRef} />;
}

interface RekapCompareChartProps {
  rows: RombelSummaryRow[];
}

export function RekapCompareChart({ rows }: RekapCompareChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const instanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (instanceRef.current) {
      instanceRef.current.destroy();
    }

    instanceRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: rows.map((r) => r.rombel),
        datasets: [
          {
            label: 'Siswa Awal (Dapodik)',
            data: rows.map((r) => r.awalTotal),
            backgroundColor: '#94a3b8',
            borderRadius: 5,
          },
          {
            label: 'Jumlah Akhir Aktif',
            data: rows.map((r) => r.akhirTotal),
            backgroundColor: '#0369a1',
            borderRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 12,
              font: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' },
            },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 5 } },
        },
      },
    });

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
        instanceRef.current = null;
      }
    };
  }, [rows]);

  return <canvas ref={canvasRef} />;
}
