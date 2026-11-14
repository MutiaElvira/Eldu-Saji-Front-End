import React, { useState } from 'react';
import { formatRp, calcTrxTotal } from '../data/initialData';

export default function RiwayatOwnerPage({ transactions }) {
  const [filter, setFilter] = useState('Semua');
  const [selectedTrxId, setSelectedTrxId] = useState(transactions[0]?.id || null);

  const filtered = transactions.filter(
    (t) => filter === 'Semua' || t.status === filter
  );

  const selectedTrx =
    transactions.find((t) => t.id === selectedTrxId) || filtered[0];

  return (
    <div id="riwayat-owner-page">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 2 }}>
          Riwayat Transaksi
        </h1>
        <p style={{ fontSize: 13, color: 'var(--gray-500)' }}>
          Daftar seluruh transaksi yang tersimpan di sistem Eldu Saji POS.
        </p>
      </div>

      <div className="owner-rwt">
        <div className="owner-rwt-left">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 10
            }}
          >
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
            <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
              {filtered.length} transaksi
            </span>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="trx-table">
              <thead>
                <tr>
                  <th>TRANSAKSI</th>
                  <th>MEJA</th>
                  <th>TOTAL</th>
                  <th>PEMBAYARAN</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: 24, color: 'var(--gray-400)' }}>
                      Belum terdapat riwayat transaksi.
                    </td>
                  </tr>
                ) : (
                  filtered.map((t) => (
                    <tr
                      key={t.id}
                      className={selectedTrx?.id === t.id ? 'selected' : ''}
                      onClick={() => setSelectedTrxId(t.id)}
                    >
                      <td>{t.id}</td>
                      <td>Meja {t.table}</td>
                      <td>{formatRp(calcTrxTotal(t))}</td>
                      <td>
                        <span
                          className={`badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}
                        >
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sticky Detail Panel */}
        <div className="owner-rwt-detail">
          {!selectedTrx ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>Pilih transaksi untuk melihat rincian.</p>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 4
                }}
              >
                <h3>{selectedTrx.id}</h3>
                <span
                  className={`badge ${selectedTrx.status === 'Lunas' ? 'badge-green' : 'badge-orange'}`}
                >
                  {selectedTrx.status}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div className="meja-label" style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 0 }}>
                  Meja {selectedTrx.table}
                </div>
                <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                  {selectedTrx.time || '12:00'}
                </div>
              </div>

              {selectedTrx.items.map((i, idx) => (
                <div key={idx} className="o-rwt-item">
                  <div>
                    <div className="o-rwt-name">{i.name}</div>
                    <div className="o-rwt-qty">
                      {i.qty} x {formatRp(i.price)}
                    </div>
                  </div>
                  <div className="o-rwt-price">{formatRp(i.qty * i.price)}</div>
                </div>
              ))}

              <div
                className="o-rwt-total"
                style={{
                  borderTop: '1.5px solid var(--gray-200)',
                  marginTop: 12,
                  paddingTop: 12
                }}
              >
                <span className="o-rwt-total-label">Total harga</span>
                <span className="o-rwt-total-amount">
                  {formatRp(calcTrxTotal(selectedTrx))}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
