import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { formatRp } from '../data/initialData';

export default function PesananPage({ menuItems, onSaveOrder, showToast }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [tableNum, setTableNum] = useState('');
  const [orderItems, setOrderItems] = useState([]);
  const [isSaved, setIsSaved] = useState(false);

  const filteredMenu = menuItems.filter((item) => {
    const matchesCat = category === 'Semua' || item.category === category;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleAddToCart = (item) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.menuId === item.id);
      if (existing) {
        return prev.map((i) => (i.menuId === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { menuId: item.id, name: item.name, price: item.price, qty: 1 }];
    });
    setIsSaved(false);
    showToast(`${item.name} ditambahkan`, 'success');
  };

  const handleChangeQty = (index, delta) => {
    setOrderItems((prev) => {
      const next = [...prev];
      next[index].qty += delta;
      if (next[index].qty <= 0) {
        next.splice(index, 1);
      }
      return next;
    });
    setIsSaved(false);
  };

  const handleRemoveItem = (index) => {
    setOrderItems((prev) => prev.filter((_, idx) => idx !== index));
    setIsSaved(false);
  };

  const orderTotal = orderItems.reduce((acc, it) => acc + it.qty * it.price, 0);

  const handleSave = () => {
    if (!tableNum) {
      showToast('Masukkan nomor meja terlebih dahulu!', 'error');
      return;
    }
    if (orderItems.length === 0) {
      showToast('Tambahkan menu ke pesanan terlebih dahulu!', 'error');
      return;
    }

    onSaveOrder({
      table: parseInt(tableNum),
      cashier: 'Pegawai',
      date: new Date().toLocaleDateString('id-ID'),
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      status: 'Belum Lunas',
      items: orderItems.map((i) => ({ name: i.name, qty: i.qty, price: i.price }))
    });
    setIsSaved(true);
    // Reset order setelah disimpan
    setOrderItems([]);
    setTableNum('');
  };

  const handleCancel = () => {
    setOrderItems([]);
    setTableNum('');
    setIsSaved(false);
    showToast('Pesanan dibatalkan');
  };

  return (
    <div id="pesanan-page" style={{ display: 'grid' }}>
      {/* Left Menu Section */}
      <div className="menu-panel">
        <div className="menu-search-row">
          <div className="search-wrap" style={{ flex: 1 }}>
            <Search size={16} />
            <input
              className="search-input"
              placeholder="Cari menu makanan atau minuman..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {['Semua', 'Makanan', 'Minuman'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-tab ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="menu-grid">
          {filteredMenu.length === 0 ? (
            <div style={{ color: 'var(--gray-400)', fontSize: 13, gridColumn: '1/-1', padding: 32, textAlign: 'center' }}>
              Menu tidak ditemukan.
            </div>
          ) : (
            filteredMenu.map((m) => (
              <div key={m.id} className="menu-card">
                <div
                  className="menu-card-img"
                  style={{
                    background: m.category === 'Makanan' ? '#EEF2FF' : '#E0F2FE',
                    color: m.category === 'Makanan' ? '#2563EB' : '#0284C7',
                    overflow: 'hidden'
                  }}
                >
                  {m.image ? (
                    <img src={m.image} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 38 }}>{m.icon || '🍽️'}</span>
                  )}
                </div>
                <div className="menu-card-body">
                  <div style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                    <div className="menu-card-name">{m.name}</div>
                    {m.description && (
                      <div className="menu-card-desc">{m.description}</div>
                    )}
                    <div className="menu-card-price">{formatRp(m.price)}</div>
                  </div>
                  <button type="button" className="menu-add-btn" onClick={() => handleAddToCart(m)}>
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Order Cart Panel */}
      <div className="order-panel">
        <div className="order-panel-header">
          <h3>Pesanan Baru</h3>
          <span className={`order-status-badge ${isSaved ? 'saved' : ''}`}>
            {isSaved ? 'Tersimpan' : 'Belum disimpan'}
          </span>
        </div>

        {/* Nomor Meja */}
        <div className="table-row">
          <span className="table-label">Nomor meja</span>
          <input
            className="table-input"
            type="number"
            placeholder="Contoh: 1"
            min="1"
            value={tableNum}
            onChange={(e) => setTableNum(e.target.value)}
          />
        </div>

        {/* Daftar Item Pesanan */}
        <div className="order-items" style={{ minHeight: 180, maxHeight: 320, overflowY: 'auto' }}>
          {orderItems.length === 0 ? (
            <div className="empty-order">Belum ada item. Tambahkan dari menu sebelah kiri.</div>
          ) : (
            orderItems.map((it, idx) => (
              <div key={idx} className="order-item">
                <div className="order-item-top">
                  <span className="order-item-name">{it.name}</span>
                  <span className="order-item-total">{formatRp(it.qty * it.price)}</span>
                </div>
                <div className="order-item-sub">{formatRp(it.price)} per porsi</div>
                <div className="qty-row">
                  <button type="button" className="qty-btn" onClick={() => handleChangeQty(idx, -1)}>
                    −
                  </button>
                  <span className="qty-num">{it.qty}</span>
                  <button type="button" className="qty-btn" onClick={() => handleChangeQty(idx, 1)}>
                    +
                  </button>
                  <button type="button" className="qty-delete" onClick={() => handleRemoveItem(idx)}>
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Total Harga */}
        <div className="order-total-row">
          <span className="order-total-label">Total harga</span>
          <span className="order-total-amount">{formatRp(orderTotal)}</span>
        </div>

        {/* Action Buttons */}
        <div className="order-actions">
          <button type="button" className="btn-save-order" onClick={handleSave}>
            Simpan Pesanan
          </button>
          <button type="button" className="btn-cancel-order" onClick={handleCancel}>
            Batalkan Pesanan
          </button>
        </div>
      </div>
    </div>
  );
}
