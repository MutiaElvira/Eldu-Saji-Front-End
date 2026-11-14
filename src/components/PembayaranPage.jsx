import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { formatRp, calcTrxTotal } from '../data/initialData';

export default function PembayaranPage({ transactions, onUpdateStatus, showToast }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  const [selectedTrxId, setSelectedTrxId] = useState(transactions[0]?.id || null);
  const [statusDraft, setStatusDraft] = useState(null);

  const selectedTrx = transactions.find((t) => t.id === selectedTrxId) || transactions[0];
  const currentStatus = statusDraft !== null ? statusDraft : selectedTrx?.status;

  const filteredTrx = transactions.filter((t) => {
    const matchesFilter = filter === 'Semua' || t.status === filter;
    const matchesSearch =
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      `meja ${t.table}`.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleSelectTrx = (id) => {
    setSelectedTrxId(id);
    setStatusDraft(null);
  };

  const handleSaveStatus = () => {
    if (!selectedTrx) return;
    onUpdateStatus(selectedTrx.id, currentStatus);
    setStatusDraft(null);
    showToast(`Status transaksi ${selectedTrx.id} berhasil diperbarui menjadi ${currentStatus}`, 'success');
  };

  return (
    <div id="pembayaran-page" style={{ display: 'grid' }}>
      {/* Left List */}
      <div className="pay-left">
        <div className="pay-header">
          <h2>Status Pembayaran</h2>
          <p>Pilih transaksi, lalu perbarui status pembayaran.</p>
        </div>

        <div className="search-wrap">
          <Search size={16} />
          <input
            className="search-input"
            placeholder="Cari kode transaksi, contoh TRX001..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {['Semua', 'Belum Lunas', 'Lunas'].map((st) => (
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

        <div className="trx-list">
          {filteredTrx.length === 0 ? (
            <div style={{ color: 'var(--gray-400)', fontSize: 13, padding: 16 }}>
              Transaksi tidak ditemukan.
            </div>
          ) : (
            filteredTrx.map((t) => (
              <div
                key={t.id}
                className={`trx-card ${selectedTrx?.id === t.id ? 'selected' : ''}`}
                onClick={() => handleSelectTrx(t.id)}
              >
                <div className="trx-card-left">
                  <div className="trx-id">{t.id}</div>
                  <div className="trx-table">Meja {t.table}</div>
                </div>
                <div className="trx-card-right">
                  <span className="trx-amount">{formatRp(calcTrxTotal(t))}</span>
                  <span className={`badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}>
                    {t.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Detail */}
      <div className="pay-detail card">
        {!selectedTrx ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>Pilih transaksi dari daftar di sebelah kiri.</p>
          </div>
        ) : (
          <div>
            <div className="pay-detail-header">
              <h3>{selectedTrx.id}</h3>
              <span className={`badge ${selectedTrx.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}>
                {selectedTrx.status}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div className="pay-detail-meja" style={{ marginBottom: 0 }}>Meja {selectedTrx.table}</div>
              <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                {selectedTrx.time || '12:00'}
              </div>
            </div>

            <div className="pay-detail-items">
              {selectedTrx.items.map((i, idx) => (
                <div key={idx} className="pay-item">
                  <div className="pay-item-left">
                    <div className="pitem-name">{i.name}</div>
                    <div className="pitem-qty">
                      {i.qty} x {formatRp(i.price)}
                    </div>
                  </div>
                  <div className="pay-item-price">{formatRp(i.qty * i.price)}</div>
                </div>
              ))}
            </div>

            <div className="pay-total-row">
              <span className="pay-total-label">Total yang harus dibayar</span>
              <span className="pay-total-amount">{formatRp(calcTrxTotal(selectedTrx))}</span>
            </div>

            {/* Status Pembayaran Edit */}
            <div className="pay-status-section">
              <div className="pay-status-label">Ubah status pembayaran</div>
              <div className="pay-status-buttons">
                <button
                  type="button"
                  className={`status-btn ${currentStatus === 'Belum Lunas' ? 'active-orange' : ''}`}
                  onClick={() => setStatusDraft('Belum Lunas')}
                >
                  Belum Lunas
                </button>
                <button
                  type="button"
                  className={`status-btn ${currentStatus === 'Lunas' ? 'active-green' : ''}`}
                  onClick={() => setStatusDraft('Lunas')}
                >
                  Lunas
                </button>
              </div>

              <div className="pay-actions">
                <button type="button" className="btn-pay-save" onClick={handleSaveStatus}>
                  Simpan Status
                </button>
                <button
                  type="button"
                  className="btn-pay-cancel"
                  onClick={() => setStatusDraft(null)}
                >
                  Batal
                </button>
              </div>

              {currentStatus === 'Belum Lunas' && (
                <div className="pay-hint">Pembayaran belum diterima</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
