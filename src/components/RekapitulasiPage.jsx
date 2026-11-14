import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import {
  Receipt,
  CheckCircle,
  Clock,
  Calendar
} from 'lucide-react';
import { formatRp, calcTrxTotal } from '../data/initialData';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function RekapitulasiPage({ transactions, onGoToRiwayat }) {
  const lunasTrx = transactions.filter((t) => t.status === 'Lunas');
  const belumTrx = transactions.filter((t) => t.status === 'Belum Lunas');

  const totalAll = transactions.reduce((acc, t) => acc + calcTrxTotal(t), 0);
  const totalLunas = lunasTrx.reduce((acc, t) => acc + calcTrxTotal(t), 0);
  const totalBelum = belumTrx.reduce((acc, t) => acc + calcTrxTotal(t), 0);

  // Grafik Penjualan 7 Hari Terakhir
  const labels = ['Min 8', 'Sen 9', 'Sel 10', 'Rab 11', 'Kam 12', 'Jum 13', 'Sab 14'];
  const historicData = [210, 145, 160, 185, 175, 260, Math.round(totalAll / 1000)];
  const backgroundColors = labels.map((_, i) => (i === 6 ? '#2563EB' : '#BFDBFE'));

  const chartData = {
    labels,
    datasets: [
      {
        data: historicData,
        backgroundColor: backgroundColors,
        borderRadius: 6,
        borderSkipped: false
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => 'Rp' + (ctx.parsed.y * 1000).toLocaleString('id-ID')
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#F1F5F9' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  return (
    <div id="rekap-page">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 2 }}>
            Rekapitulasi Pendapatan
          </h1>
          <p style={{ fontSize: 13, color: 'var(--gray-500)' }}>
            Sabtu, 14 November 2026. Dihitung dari seluruh transaksi hari ini.
          </p>
        </div>
        <button type="button" className="date-btn">
          <Calendar size={14} />
          Hari ini
        </button>
      </div>

      {/* 3 Summary Cards */}
      <div className="rekap-summary">
        <div className="rekap-card blue">
          <div className="rekap-card-header">
            <span className="rekap-card-title">Total seluruh transaksi</span>
            <div className="rekap-card-icon">
              <Receipt size={16} color="white" />
            </div>
          </div>
          <div className="rekap-amount">{formatRp(totalAll)}</div>
          <div className="rekap-sub">{transactions.length} transaksi tercatat</div>
        </div>

        <div className="rekap-card">
          <div className="rekap-card-header">
            <span className="rekap-card-title" style={{ color: 'var(--gray-500)' }}>
              Pembayaran Lunas
            </span>
            <div className="rekap-card-icon gray">
              <CheckCircle size={16} color="#16A34A" />
            </div>
          </div>
          <div className="rekap-amount" style={{ color: 'var(--gray-900)' }}>
            {formatRp(totalLunas)}
          </div>
          <div className="rekap-sub" style={{ color: 'var(--gray-500)' }}>
            {lunasTrx.length} transaksi: {lunasTrx.map((t) => t.id).join(' dan ')}
          </div>
        </div>

        <div className="rekap-card">
          <div className="rekap-card-header">
            <span className="rekap-card-title" style={{ color: 'var(--gray-500)' }}>
              Pembayaran Belum Lunas
            </span>
            <div className="rekap-card-icon gray">
              <Clock size={16} color="#D97706" />
            </div>
          </div>
          <div className="rekap-amount" style={{ color: 'var(--gray-900)' }}>
            {formatRp(totalBelum)}
          </div>
          <div className="rekap-sub" style={{ color: 'var(--gray-500)' }}>
            {belumTrx.length} transaksi: {belumTrx.map((t) => t.id).join(', ')}
          </div>
        </div>
      </div>

      {/* Bottom section: Chart + Today Trx */}
      <div className="rekap-bottom">
        <div className="chart-card">
          <div className="chart-header">
            <span className="chart-title">Grafik Penjualan</span>
          </div>
          <div className="chart-sub">7 hari terakhir, dalam ribu rupiah</div>
          <div style={{ position: 'relative', height: 180, width: '100%' }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
          <div className="chart-note">
            Data hari-hari sebelumnya adalah tren historis. Batang hari ini mengikuti transaksi aktif.
          </div>
        </div>

        <div className="today-trx-card">
          <div className="today-trx-header">
            <span className="today-trx-title">Transaksi hari ini</span>
            <span className="today-trx-link" onClick={onGoToRiwayat}>
              Lihat semua
            </span>
          </div>

          {transactions.map((t) => (
            <div key={t.id} className="today-trx-item">
              <div>
                <div className="today-trx-id">{t.id}</div>
                <div className="today-trx-table">Meja {t.table}</div>
              </div>
              <div className="today-trx-right">
                <span className="today-trx-amount">{formatRp(calcTrxTotal(t))}</span>
                <span className={`badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}>
                  {t.status}
                </span>
              </div>
            </div>
          ))}

          <div className="today-trx-footer">
            <span className="today-trx-footer-label">Total</span>
            <span className="today-trx-footer-amount">{formatRp(totalAll)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
