import React, { useState } from 'react';
import { Plus, Image as ImageIcon } from 'lucide-react';
import { formatRp } from '../data/initialData';

export default function KelolaMenuPage({
  menuItems,
  onAddMenu,
  onUpdateMenu,
  onDeleteMenu,
  showToast
}) {
  const [filter, setFilter] = useState('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Makanan');
  const [price, setPrice] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  // Delete Confirm State
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = menuItems.filter(
    (m) => filter === 'Semua' || m.category === filter
  );

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setCategory('Makanan');
    setPrice('');
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description || '');
    setCategory(item.category);
    setPrice(item.price.toString());
    setImagePreview(item.image || null);
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const p = parseInt(price);
    if (!name.trim() || !p || p <= 0) {
      showToast('Isi semua data dengan benar!', 'error');
      return;
    }

    if (editingItem) {
      onUpdateMenu({
        ...editingItem,
        name: name.trim(),
        description: description.trim(),
        category,
        price: p,
        image: imagePreview
      });
      showToast('Menu berhasil diperbarui!', 'success');
    } else {
      onAddMenu({
        name: name.trim(),
        description: description.trim(),
        category,
        price: p,
        icon: category === 'Makanan' ? '🍽️' : '🧋',
        image: imagePreview
      });
      showToast('Menu baru berhasil ditambahkan!', 'success');
    }

    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onDeleteMenu(deleteTarget.id);
    showToast(`Menu "${deleteTarget.name}" berhasil dihapus`, 'success');
    setDeleteTarget(null);
  };

  return (
    <div id="menu-page">
      <div className="page-header-row">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 2 }}>
            Kelola Data Menu
          </h1>
          <p style={{ fontSize: 13, color: 'var(--gray-500)' }}>
            Tambah, ubah, atau hapus menu makanan dan minuman yang tampil di halaman kasir.
          </p>
        </div>
        <button type="button" className="btn-tambah" onClick={handleOpenAdd}>
          <Plus size={16} />
          Tambah Menu
        </button>
      </div>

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
          {['Semua', 'Makanan', 'Minuman'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-tab ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
          {filtered.length} menu
        </span>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="menu-table">
          <thead>
            <tr>
              <th>NAMA MENU</th>
              <th>KATEGORI</th>
              <th>HARGA</th>
              <th>AKSI</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {m.image ? (
                      <img src={m.image} alt={m.name} className="menu-table-thumb" />
                    ) : (
                      <div className="menu-table-thumb">
                        {m.icon || (m.category === 'Makanan' ? '🍽️' : '🧋')}
                      </div>
                    )}
                    <div>
                      <div className="menu-name-cell">{m.name}</div>
                      {m.description && (
                        <div style={{ fontSize: 11.5, color: 'var(--gray-500)', marginTop: 2, maxWidth: 260 }}>
                          {m.description}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`cat-badge ${m.category === 'Minuman' ? 'minuman' : ''}`}>
                    {m.category}
                  </span>
                </td>
                <td>{formatRp(m.price)}</td>
                <td>
                  <button
                    type="button"
                    className="btn-ubah"
                    onClick={() => handleOpenEdit(m)}
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    className="btn-hapus"
                    onClick={() => setDeleteTarget(m)}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingItem ? 'Ubah Menu' : 'Tambah Menu'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Nama Menu</label>
                <input
                  type="text"
                  placeholder="Contoh: Nasi Goreng Spesial"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Deskripsi Menu</label>
                <textarea
                  placeholder="Deskripsi singkat produk, bahan, atau rasa..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid var(--gray-200)',
                    borderRadius: 8,
                    fontSize: 14,
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div className="form-group">
                <label>Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Makanan">Makanan</option>
                  <option value="Minuman">Minuman</option>
                </select>
              </div>

              <div className="form-group">
                <label>Harga (Rp)</label>
                <input
                  type="number"
                  placeholder="Contoh: 15000"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              {/* Upload Foto Menu */}
              <div className="form-group">
                <label>Foto Menu</label>
                <label className="menu-img-upload-box">
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageChange}
                  />
                  {imagePreview ? (
                    <div>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="menu-img-preview-thumb"
                      />
                      <div style={{ fontSize: 11, color: 'var(--blue)', fontWeight: 600, marginTop: 6 }}>
                        Klik untuk Ganti Foto
                      </div>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon size={28} color="#94A3B8" style={{ margin: '0 auto' }} />
                      <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600, marginTop: 4 }}>
                        Klik untuk upload foto
                      </div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>
                        PNG, JPG atau WEBP
                      </div>
                    </div>
                  )}
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn-save">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Konfirmasi Hapus</h3>
            <p style={{ fontSize: 14, color: 'var(--gray-600)', marginBottom: 24 }}>
              Apakah Anda yakin ingin menghapus menu "{deleteTarget.name}"?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirmDelete}
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
