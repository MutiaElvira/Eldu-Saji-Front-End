import React, { useState } from 'react';
import { formatRp, calcTrxTotal } from '../data/initialData';

export default function RiwayatPegawaiPage({ transactions }) {
  const [filter, setFilter] = useState('Semua');
  const [selectedTrxId, setSelectedTrxId] = useState(transactions[0]?.id || null);

  const filteredTrx = transactions.filter(
    (t) => filter === 'Semua' || t.status === filter
  );

  const selectedTrx =
    transactions.find((t) => t.id === selectedTrxId) || filteredTrx[0];

  return (
    <div id="riwayat-pegawai-page" style={{ display: 'grid' }}>
      {/* Left List */}
      <div className="rwt-left">
        <div className="rwt-header">
          <h2>Riwayat Transaksi</h2>
          <p>Transaksi yang tersimpan, lengkap dengan status pembayarannya.</p>
        </div>

        <div className="rwt-filter-row">
          <div className="filter-tabs">
            {['Semua', 'Lunas', 'Belum Lunas'].map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-tab ${filter === st ? 'active' : ''}`}
                onClick={() => setFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <span className="filter-count">{filteredTrx.length} transaksi</span>
        </div>

        <div className="rwt-cards">
          {filteredTrx.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>Belum terdapat riwayat transaksi.</p>
            </div>
          ) : (
            filteredTrx.map((t) => (
              <div
                key={t.id}
                className={`rwt-card ${selectedTrx?.id === t.id ? 'selected' : ''}`}
                onClick={() => setSelectedTrxId(t.id)}
              >
                <div className="rwt-card-row">
                  <div>
                    <div className="rwt-card-id">{t.id}</div>
                    <div className="rwt-card-table">Meja {t.table}</div>
                  </div>
                  <div className="rwt-card-right">
                    <div className="rwt-card-amount">{formatRp(calcTrxTotal(t))}</div>
                    <span className={`badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}>
                      {t.status}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Detail */}
      <div className="rwt-detail">
        {!selectedTrx ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>Pilih transaksi dari daftar.</p>
          </div>
        ) : (
          <div>
            <div className="rwt-detail-header">
              <h3>{selectedTrx.id}</h3>
              <span className={`badge ${selectedTrx.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}>
                {selectedTrx.status}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div className="rwt-detail-meja" style={{ marginBottom: 0 }}>Meja {selectedTrx.table}</div>
              <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                {selectedTrx.time || '12:00'}
              </div>
            </div>

            <div className="rwt-items">
              {selectedTrx.items.map((i, idx) => (
                <div key={idx} className="rwt-item">
                  <div className="rwt-item-left">
                    <div className="ri-name">{i.name}</div>
                    <div className="ri-qty">
                      {i.qty} x {formatRp(i.price)}
                    </div>
                  </div>
                  <div className="rwt-item-price">{formatRp(i.qty * i.price)}</div>
                </div>
              ))}
            </div>

            <div className="rwt-total-row">
              <span className="rwt-total-label">Total harga</span>
              <span className="rwt-total-amount">{formatRp(calcTrxTotal(selectedTrx))}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
