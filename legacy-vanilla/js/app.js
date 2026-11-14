// ═══════════════════════════════════════
// ELDU SAJI POS - APP LOGIC
// ═══════════════════════════════════════

// ─── DATA STORE ───
let currentUser = null;
let menuItems = [
  { id: 1, name: 'Nasi Goreng', category: 'Makanan', price: 15000, icon: '🍳', image: null },
  { id: 2, name: 'Mie Goreng', category: 'Makanan', price: 17000, icon: '🍜', image: null },
  { id: 3, name: 'Roti Bakar', category: 'Makanan', price: 14000, icon: '🍞', image: null },
  { id: 4, name: 'Es Teh', category: 'Minuman', price: 5000, icon: '🧋', image: null },
  { id: 5, name: 'Kopi Susu', category: 'Minuman', price: 18000, icon: '☕', image: null },
  { id: 6, name: 'Jeruk Dingin', category: 'Minuman', price: 8000, icon: '🍊', image: null },
];
let nextMenuId = 7;

let transactions = [
  { id: 'TRX001', table: 8, status: 'Lunas', items: [{ name:'Nasi Goreng', qty:2, price:15000 }, { name:'Es Teh', qty:2, price:5000 }] },
  { id: 'TRX002', table: 5, status: 'Belum Lunas', items: [{ name:'Nasi Goreng', qty:1, price:15000 }, { name:'Es Teh', qty:2, price:5000 }] },
  { id: 'TRX003', table: 3, status: 'Lunas', items: [{ name:'Mie Goreng', qty:1, price:17000 }, { name:'Kopi Susu', qty:1, price:18000 }, { name:'Roti Bakar', qty:1, price:14000 }] },
];
let nextTrxNum = 4;

// Order state
let currentOrder = { items: [], saved: false };
let currentCatFilter = 'Semua';
let menuEditId = null;

// Payment state
let selectedPayTrx = null;
let payStatusSelected = null;
let payFilter = 'Semua';

// Riwayat state
let rwtFilter = { pegawai: 'Semua', owner: 'Semua' };
let selectedRwtPegawai = null;
let selectedRwtOwner = null;

// ─── HELPERS ───
function formatRp(n) {
  return 'Rp' + n.toLocaleString('id-ID').replace(/,/g, '.');
}

function trxTotal(trx) {
  return trx.items.reduce((s, i) => s + i.qty * i.price, 0);
}

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  setTimeout(() => { t.className = 'toast'; }, 3000);
}

function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('hidden');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('hidden');
}

function setActive(parent, btn) {
  if (!parent || !btn) return;
  parent.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ─── AUTHENTICATION ───
let loginTab = 'kasir'; // 'kasir' (Pegawai) | 'manajemen' (Owner)

function switchLoginTab(tab) {
  loginTab = tab;
  const tabKasir = document.getElementById('tab-kasir');
  const tabManajemen = document.getElementById('tab-manajemen');
  const fieldsKasir = document.getElementById('fields-kasir');
  const fieldsManajemen = document.getElementById('fields-manajemen');
  const loginErr = document.getElementById('login-error');

  if (tabKasir) tabKasir.className = 'role-tab' + (tab === 'kasir' ? ' active' : '');
  if (tabManajemen) tabManajemen.className = 'role-tab' + (tab === 'manajemen' ? ' active' : '');
  if (fieldsKasir) fieldsKasir.classList.toggle('hidden', tab !== 'kasir');
  if (fieldsManajemen) fieldsManajemen.classList.toggle('hidden', tab !== 'manajemen');
  if (loginErr) loginErr.style.display = 'none';
}

function togglePwd(id) {
  const inp = document.getElementById(id || 'login-password');
  if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
}

function doLogin() {
  const err = document.getElementById('login-error');
  let u, p;
  if (loginTab === 'kasir') {
    u = (document.getElementById('login-username')?.value || '').trim().toLowerCase();
    p = document.getElementById('login-password')?.value || '';
  } else {
    u = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
    p = document.getElementById('login-pin')?.value || '';
    if (u === 'owner@eldusaji.com') u = 'owner';
  }

  const validKasir = loginTab === 'kasir' && u === 'pegawai' && p === '12345';
  const validOwner = loginTab === 'manajemen' && u === 'owner' && p === '12345';

  if (validKasir || validOwner) {
    if (err) err.style.display = 'none';
    currentUser = u;
    document.getElementById('login-page')?.classList.add('hidden');
    if (u === 'owner') {
      document.getElementById('owner-shell')?.classList.remove('hidden');
      switchOwnerTab('rekap');
    } else {
      document.getElementById('pegawai-shell')?.classList.remove('hidden');
      switchPegawaiTab('pesanan', document.querySelector('.top-nav .nav-link'));
    }
  } else {
    if (err) {
      err.textContent = loginTab === 'kasir' ? 'Username atau password salah.' : 'Email atau PIN salah.';
      err.style.display = 'block';
    }
  }
}

function doLogout() {
  currentUser = null;
  currentOrder = { items: [], saved: false };
  ['login-page', 'pegawai-shell', 'owner-shell'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === 'login-page') el.classList.remove('hidden');
    else el.classList.add('hidden');
  });
  ['login-username', 'login-password', 'login-email', 'login-pin'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const err = document.getElementById('login-error');
  if (err) err.style.display = 'none';
  switchLoginTab('kasir');
}

// ─── PEGAWAI NAVIGATION ───
function switchPegawaiTab(tab, btn) {
  ['pesanan-page', 'pembayaran-page', 'riwayat-pegawai-page'].forEach(id => {
    document.getElementById(id)?.classList.add('hidden');
  });
  document.querySelectorAll('.top-nav .nav-link').forEach(b => b.classList.remove('active'));

  const targetId = tab === 'pesanan' ? 'pesanan-page' : tab === 'pembayaran' ? 'pembayaran-page' : 'riwayat-pegawai-page';
  document.getElementById(targetId)?.classList.remove('hidden');
  if (btn) btn.classList.add('active');

  if (tab === 'pesanan') renderMenuGrid();
  if (tab === 'pembayaran') renderPayList();
  if (tab === 'riwayat') renderRwtPegawai();
}

// ─── OWNER NAVIGATION ───
function switchOwnerTab(tab) {
  ['rekap-page', 'menu-page', 'riwayat-owner-page'].forEach(id => {
    document.getElementById(id)?.classList.add('hidden');
  });
  ['owner-nav-rekap', 'owner-nav-menu', 'owner-nav-rwt'].forEach(id => {
    document.getElementById(id)?.classList.remove('active');
  });

  if (tab === 'rekap') {
    document.getElementById('rekap-page')?.classList.remove('hidden');
    document.getElementById('owner-nav-rekap')?.classList.add('active');
    renderRekap();
  } else if (tab === 'menu') {
    document.getElementById('menu-page')?.classList.remove('hidden');
    document.getElementById('owner-nav-menu')?.classList.add('active');
    renderMenuTable('Semua');
  } else {
    document.getElementById('riwayat-owner-page')?.classList.remove('hidden');
    document.getElementById('owner-nav-rwt')?.classList.add('active');
    renderRwtOwner();
  }
}

// ─── PESANAN - MENU GRID ───
function renderMenuGrid() {
  const searchInput = document.getElementById('menu-search');
  const q = (searchInput?.value || '').toLowerCase();
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  const filtered = menuItems.filter(m =>
    (currentCatFilter === 'Semua' || m.category === currentCatFilter) &&
    m.name.toLowerCase().includes(q)
  );

  if (!filtered.length) {
    grid.innerHTML = '<div style="color:var(--gray-400);font-size:13px;grid-column:1/-1;padding:24px;text-align:center">Menu tidak ditemukan.</div>';
    return;
  }

  grid.innerHTML = filtered.map(m => `
    <div class="menu-card">
      <div class="menu-card-img" style="background:${m.category === 'Makanan' ? '#EEF2FF' : '#E0F2FE'};color:${m.category === 'Makanan' ? '#2563EB' : '#0284C7'};overflow:hidden">
        ${m.image ? `<img src="${m.image}" style="width:100%;height:100%;object-fit:cover" alt="${m.name}"/>` : `<span style="font-size:38px">${m.icon || '🍽️'}</span>`}
      </div>
      <div class="menu-card-body">
        <div>
          <div class="menu-card-name">${m.name}</div>
          <div class="menu-card-price">${formatRp(m.price)}</div>
        </div>
        <button class="menu-add-btn" onclick="addToOrder(${m.id})">+</button>
      </div>
    </div>
  `).join('');
}

function filterMenu() {
  renderMenuGrid();
}

function setCatFilter(cat, btn) {
  currentCatFilter = cat;
  setActive(document.getElementById('menu-category-tabs'), btn);
  renderMenuGrid();
}

// ─── ORDER CART MANAGEMENT ───
function addToOrder(menuId) {
  const item = menuItems.find(m => m.id === menuId);
  if (!item) return;

  const existing = currentOrder.items.find(i => i.menuId === menuId);
  if (existing) {
    existing.qty++;
  } else {
    currentOrder.items.push({ menuId, name: item.name, price: item.price, qty: 1 });
  }
  currentOrder.saved = false;
  renderOrderPanel();
  showToast(item.name + ' ditambahkan ke pesanan', 'success');
}

function renderOrderPanel() {
  const container = document.getElementById('order-items');
  const badge = document.getElementById('order-status-badge');
  if (badge) {
    badge.textContent = currentOrder.saved ? 'Tersimpan' : 'Belum disimpan';
    badge.className = 'order-status-badge' + (currentOrder.saved ? ' saved' : '');
  }

  if (!container) return;

  if (!currentOrder.items.length) {
    container.innerHTML = '<div class="empty-order">Belum ada item. Tambahkan dari menu.</div>';
  } else {
    container.innerHTML = currentOrder.items.map((it, idx) => `
      <div class="order-item">
        <div class="order-item-top">
          <span class="order-item-name">${it.name}</span>
          <span class="order-item-total">${formatRp(it.qty * it.price)}</span>
        </div>
        <div class="order-item-sub">${formatRp(it.price)} per porsi</div>
        <div class="qty-row">
          <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
          <span class="qty-num">${it.qty}</span>
          <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
          <button class="qty-delete" onclick="removeOrderItem(${idx})">Hapus</button>
        </div>
      </div>
    `).join('');
  }

  const total = currentOrder.items.reduce((s, i) => s + i.qty * i.price, 0);
  const totalEl = document.getElementById('order-total');
  if (totalEl) totalEl.textContent = formatRp(total);
}

function changeQty(idx, delta) {
  currentOrder.items[idx].qty += delta;
  if (currentOrder.items[idx].qty <= 0) {
    currentOrder.items.splice(idx, 1);
  }
  currentOrder.saved = false;
  renderOrderPanel();
}

function removeOrderItem(idx) {
  currentOrder.items.splice(idx, 1);
  currentOrder.saved = false;
  renderOrderPanel();
}

function saveOrder() {
  const tableInput = document.getElementById('table-num');
  const tableNum = tableInput?.value;
  if (!tableNum) {
    showToast('Masukkan nomor meja terlebih dahulu.', 'error');
    return;
  }
  if (!currentOrder.items.length) {
    showToast('Tambahkan item ke pesanan terlebih dahulu.', 'error');
    return;
  }

  const id = 'TRX' + String(nextTrxNum++).padStart(3, '0');
  transactions.push({
    id,
    table: parseInt(tableNum),
    status: 'Belum Lunas',
    items: currentOrder.items.map(i => ({ name: i.name, qty: i.qty, price: i.price }))
  });
  currentOrder.saved = true;
  renderOrderPanel();
  showToast('Pesanan ' + id + ' berhasil disimpan!', 'success');
}

function cancelOrder() {
  currentOrder = { items: [], saved: false };
  const tableInput = document.getElementById('table-num');
  if (tableInput) tableInput.value = '';
  renderOrderPanel();
  showToast('Pesanan dibatalkan.');
}

// ─── PEMBAYARAN (KASIR) ───
function getFilteredPayTrx() {
  const q = (document.getElementById('pay-search')?.value || '').toLowerCase();
  return transactions.filter(t =>
    (payFilter === 'Semua' || t.status === payFilter) &&
    (t.id.toLowerCase().includes(q) || ('meja ' + t.table).includes(q))
  );
}

function renderPayList() {
  const list = document.getElementById('pay-trx-list');
  if (!list) return;
  const filtered = getFilteredPayTrx();
  if (!filtered.length) {
    list.innerHTML = '<div style="color:var(--gray-400);font-size:13px;padding:16px">Tidak ada transaksi.</div>';
    return;
  }

  list.innerHTML = filtered.map(t => `
    <div class="trx-card ${selectedPayTrx && selectedPayTrx.id === t.id ? 'selected' : ''}" onclick="selectPayTrx('${t.id}')">
      <div class="trx-card-left">
        <div class="trx-id">${t.id}</div>
        <div class="trx-table">Meja ${t.table}</div>
      </div>
      <div class="trx-card-right">
        <span class="trx-amount">${formatRp(trxTotal(t))}</span>
        <span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span>
      </div>
    </div>
  `).join('');
}

function setPayFilter(f, btn) {
  payFilter = f;
  setActive(btn.closest('.filter-tabs'), btn);
  renderPayList();
}

function filterPayment() {
  renderPayList();
}

function selectPayTrx(id) {
  selectedPayTrx = transactions.find(t => t.id === id);
  payStatusSelected = selectedPayTrx ? selectedPayTrx.status : null;
  renderPayList();
  renderPayDetail();
}

function renderPayDetail() {
  const panel = document.getElementById('pay-detail-panel');
  if (!panel) return;
  if (!selectedPayTrx) {
    panel.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><p>Pilih transaksi dari daftar di sebelah kiri.</p></div>';
    return;
  }
  const t = selectedPayTrx;
  const total = trxTotal(t);

  panel.innerHTML = `
    <div class="pay-detail-header">
      <h3>${t.id}</h3>
      <span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span>
    </div>
    <div class="pay-detail-meja">Meja ${t.table}</div>
    <div class="pay-detail-items">
      ${t.items.map(i => `
        <div class="pay-item">
          <div class="pay-item-left">
            <div class="pitem-name">${i.name}</div>
            <div class="pitem-qty">${i.qty} x ${formatRp(i.price)}</div>
          </div>
          <div class="pay-item-price">${formatRp(i.qty * i.price)}</div>
        </div>
      `).join('')}
    </div>
    <div class="pay-total-row">
      <span class="pay-total-label">Total yang harus dibayar</span>
      <span class="pay-total-amount">${formatRp(total)}</span>
    </div>
    <div class="pay-status-section">
      <div class="pay-status-label">Ubah status pembayaran</div>
      <div class="pay-status-buttons">
        <button class="status-btn ${payStatusSelected === 'Belum Lunas' ? 'active-orange' : ''}" onclick="setPayStatus('Belum Lunas')">Belum Lunas</button>
        <button class="status-btn ${payStatusSelected === 'Lunas' ? 'active-green' : ''}" onclick="setPayStatus('Lunas')">Lunas</button>
      </div>
      <div class="pay-actions">
        <button class="btn-pay-save" onclick="savePayStatus()">Simpan</button>
        <button class="btn-pay-cancel" onclick="cancelPayEdit()">Batal</button>
      </div>
      ${payStatusSelected === 'Belum Lunas' ? '<div class="pay-hint">Pembayaran belum diterima</div>' : ''}
    </div>
  `;
}

function setPayStatus(s) {
  payStatusSelected = s;
  renderPayDetail();
}

function savePayStatus() {
  if (!selectedPayTrx) return;
  const trx = transactions.find(t => t.id === selectedPayTrx.id);
  if (!trx) return;
  trx.status = payStatusSelected;
  selectedPayTrx = trx;
  renderPayList();
  renderPayDetail();
  showToast('Status ' + trx.id + ' diperbarui menjadi ' + trx.status + '.', 'success');
}

function cancelPayEdit() {
  if (selectedPayTrx) {
    payStatusSelected = selectedPayTrx.status;
    renderPayDetail();
  }
}

// ─── RIWAYAT TRANSAKSI (PEGAWAI) ───
function renderRwtPegawai() {
  const list = document.getElementById('rwt-pegawai-list');
  const detail = document.getElementById('rwt-pegawai-detail');
  if (!list) return;

  const filtered = transactions.filter(t => rwtFilter.pegawai === 'Semua' || t.status === rwtFilter.pegawai);
  const countEl = document.getElementById('rwt-pegawai-count');
  if (countEl) countEl.textContent = filtered.length + ' transaksi';

  if (!filtered.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><p>Belum ada transaksi.</p></div>';
    if (detail) detail.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><p>Pilih transaksi dari daftar.</p></div>';
    return;
  }

  list.innerHTML = filtered.map(t => `
    <div class="rwt-card ${selectedRwtPegawai && selectedRwtPegawai.id === t.id ? 'selected' : ''}" onclick="selectRwtPegawai('${t.id}')">
      <div class="rwt-card-row">
        <div>
          <div class="rwt-card-id">${t.id}</div>
          <div class="rwt-card-table">Meja ${t.table}</div>
        </div>
        <div class="rwt-card-right">
          <div class="rwt-card-amount">${formatRp(trxTotal(t))}</div>
          <span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span>
        </div>
      </div>
    </div>
  `).join('');

  if (selectedRwtPegawai) renderRwtPegawaiDetail();
}

function selectRwtPegawai(id) {
  selectedRwtPegawai = transactions.find(t => t.id === id);
  renderRwtPegawai();
  renderRwtPegawaiDetail();
}

function renderRwtPegawaiDetail() {
  const detail = document.getElementById('rwt-pegawai-detail');
  if (!detail) return;
  if (!selectedRwtPegawai) {
    detail.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><p>Pilih transaksi dari daftar.</p></div>';
    return;
  }
  const t = selectedRwtPegawai;
  detail.innerHTML = `
    <div class="rwt-detail-header">
      <h3>${t.id}</h3>
      <span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span>
    </div>
    <div class="rwt-detail-meja">Meja ${t.table}</div>
    <div class="rwt-items">
      ${t.items.map(i => `
        <div class="rwt-item">
          <div class="rwt-item-left">
            <div class="ri-name">${i.name}</div>
            <div class="ri-qty">${i.qty} x ${formatRp(i.price)}</div>
          </div>
          <div class="rwt-item-price">${formatRp(i.qty * i.price)}</div>
        </div>
      `).join('')}
    </div>
    <div class="rwt-total-row">
      <span class="rwt-total-label">Total harga</span>
      <span class="rwt-total-amount">${formatRp(trxTotal(t))}</span>
    </div>
  `;
}

function setRwtFilter(f, btn, role) {
  rwtFilter[role] = f;
  setActive(btn.closest('.filter-tabs'), btn);
  if (role === 'pegawai') renderRwtPegawai();
  else renderRwtOwner();
}

// ─── KELOLA MENU (OWNER) ───
let menuFilterActive = 'Semua';
let currentModalImg = null;

function previewMenuImg(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    currentModalImg = e.target.result;
    const preview = document.getElementById('modal-img-preview');
    if (preview) {
      preview.innerHTML = `
        <img src="${currentModalImg}" class="menu-img-preview-thumb" alt="Preview"/>
        <div style="font-size:11px;color:var(--blue);font-weight:600;margin-top:6px">Ganti Foto</div>
      `;
    }
  };
  reader.readAsDataURL(file);
}

function resetMenuImgPreview(imgSrc) {
  currentModalImg = imgSrc || null;
  const preview = document.getElementById('modal-img-preview');
  if (!preview) return;
  if (imgSrc) {
    preview.innerHTML = `
      <img src="${imgSrc}" class="menu-img-preview-thumb" alt="Preview"/>
      <div style="font-size:11px;color:var(--blue);font-weight:600;margin-top:6px">Ganti Foto</div>
    `;
  } else {
    preview.innerHTML = `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
      <div style="font-size:12px;color:#64748B;font-weight:600;margin-top:4px">Klik untuk upload foto</div>
      <div style="font-size:11px;color:#94A3B8">PNG, JPG atau WEBP</div>
    `;
  }
  const fileInp = document.getElementById('modal-img-file');
  if (fileInp) fileInp.value = '';
}

function renderMenuTable(cat) {
  menuFilterActive = cat;
  const filtered = menuItems.filter(m => cat === 'Semua' || m.category === cat);
  const countEl = document.getElementById('menu-count-label');
  if (countEl) countEl.textContent = filtered.length + ' menu';

  const tbody = document.getElementById('menu-tbody');
  if (!tbody) return;

  tbody.innerHTML = filtered.map(m => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:12px">
          ${m.image ? `<img src="${m.image}" class="menu-table-thumb" alt="${m.name}"/>` : `<div class="menu-table-thumb">${m.icon || (m.category === 'Makanan' ? '🍽️' : '🧋')}</div>`}
          <span class="menu-name-cell">${m.name}</span>
        </div>
      </td>
      <td><span class="cat-badge ${m.category === 'Minuman' ? 'minuman' : ''}">${m.category}</span></td>
      <td>${formatRp(m.price)}</td>
      <td>
        <button class="btn-ubah" onclick="openEditMenu(${m.id})">Ubah</button>
        <button class="btn-hapus" onclick="confirmHapus(${m.id})">Hapus</button>
      </td>
    </tr>
  `).join('');
}

function setMenuFilter(cat, btn) {
  setActive(btn.closest('.filter-tabs'), btn);
  renderMenuTable(cat);
}

function openAddMenu() {
  menuEditId = null;
  document.getElementById('modal-title').textContent = 'Tambah Menu';
  document.getElementById('modal-name').value = '';
  document.getElementById('modal-cat').value = 'Makanan';
  document.getElementById('modal-price').value = '';
  resetMenuImgPreview(null);
  openModal('menu-modal');
}

function openEditMenu(id) {
  menuEditId = id;
  const m = menuItems.find(x => x.id === id);
  if (!m) return;
  document.getElementById('modal-title').textContent = 'Ubah Menu';
  document.getElementById('modal-name').value = m.name;
  document.getElementById('modal-cat').value = m.category;
  document.getElementById('modal-price').value = m.price;
  resetMenuImgPreview(m.image || null);
  openModal('menu-modal');
}

function saveMenu() {
  const name = (document.getElementById('modal-name')?.value || '').trim();
  const cat = document.getElementById('modal-cat')?.value || 'Makanan';
  const price = parseInt(document.getElementById('modal-price')?.value || 0);

  if (!name || !price || price <= 0) {
    showToast('Isi semua data dengan benar.', 'error');
    return;
  }
  const icon = cat === 'Makanan' ? '🍽️' : '🧋';

  if (menuEditId) {
    const idx = menuItems.findIndex(m => m.id === menuEditId);
    if (idx !== -1) {
      menuItems[idx] = { ...menuItems[idx], name, category: cat, price, image: currentModalImg };
      showToast('Menu berhasil diperbarui.', 'success');
    }
  } else {
    menuItems.push({ id: nextMenuId++, name, category: cat, price, icon, image: currentModalImg });
    showToast('Menu berhasil ditambahkan.', 'success');
  }

  closeModal('menu-modal');
  renderMenuTable(menuFilterActive);
}

let hapusTargetId = null;

function confirmHapus(id) {
  hapusTargetId = id;
  const m = menuItems.find(x => x.id === id);
  if (!m) return;
  document.getElementById('confirm-msg').textContent = `Apakah Anda yakin ingin menghapus "${m.name}"?`;
  document.getElementById('confirm-action-btn').onclick = doHapus;
  openModal('confirm-modal');
}

function doHapus() {
  menuItems = menuItems.filter(m => m.id !== hapusTargetId);
  closeModal('confirm-modal');
  renderMenuTable(menuFilterActive);
  showToast('Menu berhasil dihapus.', 'success');
}

// ─── RIWAYAT TRANSAKSI (OWNER) ───
function renderRwtOwner() {
  const tbody = document.getElementById('owner-trx-tbody');
  const countEl = document.getElementById('rwt-owner-count');
  if (!tbody) return;

  const filtered = transactions.filter(t => rwtFilter.owner === 'Semua' || t.status === rwtFilter.owner);
  if (countEl) countEl.textContent = filtered.length + ' transaksi';

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">📭</div><p>Belum ada transaksi.</p></div></td></tr>';
    const detail = document.getElementById('owner-rwt-detail');
    if (detail) detail.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><p>Pilih transaksi.</p></div>';
    return;
  }

  tbody.innerHTML = filtered.map(t => `
    <tr class="${selectedRwtOwner && selectedRwtOwner.id === t.id ? 'selected' : ''}" onclick="selectRwtOwner('${t.id}')">
      <td>${t.id}</td>
      <td>Meja ${t.table}</td>
      <td>${formatRp(trxTotal(t))}</td>
      <td><span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span></td>
    </tr>
  `).join('');

  if (selectedRwtOwner) renderRwtOwnerDetail();
}

function selectRwtOwner(id) {
  selectedRwtOwner = transactions.find(t => t.id === id);
  renderRwtOwner();
  renderRwtOwnerDetail();
}

function renderRwtOwnerDetail() {
  const detail = document.getElementById('owner-rwt-detail');
  if (!detail) return;
  if (!selectedRwtOwner) {
    detail.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><p>Pilih transaksi.</p></div>';
    return;
  }
  const t = selectedRwtOwner;
  detail.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px">
      <h3>${t.id}</h3>
      <span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span>
    </div>
    <div class="meja-label" style="font-size:13px;color:var(--gray-500);margin-bottom:16px">Meja ${t.table}</div>
    ${t.items.map(i => `
      <div class="o-rwt-item">
        <div><div class="o-rwt-name">${i.name}</div><div class="o-rwt-qty">${i.qty} x ${formatRp(i.price)}</div></div>
        <div class="o-rwt-price">${formatRp(i.qty * i.price)}</div>
      </div>
    `).join('')}
    <div class="o-rwt-total" style="border-top:1.5px solid var(--gray-200);margin-top:8px;padding-top:12px">
      <span class="o-rwt-total-label">Total harga</span>
      <span class="o-rwt-total-amount">${formatRp(trxTotal(t))}</span>
    </div>
  `;
}

// ─── REKAPITULASI (OWNER DASHBOARD) ───
let salesChartInstance = null;

function renderRekap() {
  const now = new Date(2026, 10, 14); // Sat 14 Nov 2026
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  
  const dateLabel = document.getElementById('rekap-date-label');
  if (dateLabel) {
    dateLabel.textContent = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}. Dihitung dari seluruh transaksi hari ini.`;
  }

  const lunas = transactions.filter(t => t.status === 'Lunas');
  const belum = transactions.filter(t => t.status === 'Belum Lunas');
  const totalAll = transactions.reduce((s, t) => s + trxTotal(t), 0);
  const totalLunas = lunas.reduce((s, t) => s + trxTotal(t), 0);
  const totalBelum = belum.reduce((s, t) => s + trxTotal(t), 0);

  const summaryEl = document.getElementById('rekap-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div class="rekap-card blue">
        <div class="rekap-card-header">
          <span class="rekap-card-title">Total seluruh transaksi</span>
          <div class="rekap-card-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="9" y1="7" x2="15" y2="7"/><line x1="9" y1="11" x2="15" y2="11"/><line x1="9" y1="15" x2="13" y2="15"/></svg></div>
        </div>
        <div class="rekap-amount">${formatRp(totalAll)}</div>
        <div class="rekap-sub">${transactions.length} transaksi tercatat</div>
      </div>
      <div class="rekap-card">
        <div class="rekap-card-header">
          <span class="rekap-card-title" style="color:var(--gray-500)">Pembayaran Lunas</span>
          <div class="rekap-card-icon gray"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
        </div>
        <div class="rekap-amount" style="color:var(--gray-900)">${formatRp(totalLunas)}</div>
        <div class="rekap-sub" style="color:var(--gray-500)">${lunas.length} transaksi: ${lunas.map(t => t.id).join(' dan ')}</div>
      </div>
      <div class="rekap-card">
        <div class="rekap-card-header">
          <span class="rekap-card-title" style="color:var(--gray-500)">Pembayaran Belum Lunas</span>
          <div class="rekap-card-icon gray"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
        </div>
        <div class="rekap-amount" style="color:var(--gray-900)">${formatRp(totalBelum)}</div>
        <div class="rekap-sub" style="color:var(--gray-500)">${belum.length} transaksi: ${belum.map(t => t.id).join(', ')}</div>
      </div>
    `;
  }

  // Chart Rendering
  const chartCanvas = document.getElementById('sales-chart');
  if (chartCanvas && typeof Chart !== 'undefined') {
    const labels = ['Min 8', 'Sen 9', 'Sel 10', 'Rab 11', 'Kam 12', 'Jum 13', 'Sab 14'];
    const historicData = [210, 145, 160, 185, 175, 260, Math.round(totalAll / 1000)];
    const colors = labels.map((_, i) => i === 6 ? '#2563EB' : '#BFDBFE');

    if (salesChartInstance) salesChartInstance.destroy();
    salesChartInstance = new Chart(chartCanvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ data: historicData, backgroundColor: colors, borderRadius: 6, borderSkipped: false }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => 'Rp' + (ctx.parsed.y * 1000).toLocaleString('id-ID')
            }
          }
        },
        scales: {
          y: { beginAtZero: true, ticks: { callback: v => v }, grid: { color: '#F1F5F9' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Today transactions list
  const todayTrxCard = document.getElementById('today-trx-card');
  if (todayTrxCard) {
    todayTrxCard.innerHTML = `
      <div class="today-trx-header">
        <span class="today-trx-title">Transaksi hari ini</span>
        <span class="today-trx-link" onclick="switchOwnerTab('riwayat')">Lihat semua</span>
      </div>
      ${transactions.map(t => `
        <div class="today-trx-item">
          <div>
            <div class="today-trx-id">${t.id}</div>
            <div class="today-trx-table">Meja ${t.table}</div>
          </div>
          <div class="today-trx-right">
            <span class="today-trx-amount">${formatRp(trxTotal(t))}</span>
            <span class="badge ${t.status === 'Lunas' ? 'badge-green' : 'badge-orange'}">${t.status}</span>
          </div>
        </div>
      `).join('')}
      <div class="today-trx-footer">
        <span class="today-trx-footer-label">Total</span>
        <span class="today-trx-footer-amount">${formatRp(totalAll)}</span>
      </div>
    `;
  }
}

// ─── GLOBAL EVENT LISTENERS ───
document.addEventListener('DOMContentLoaded', () => {
  // Close modal on backdrop click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.add('hidden');
    });
  });

  // Enter key trigger for login inputs
  ['login-username', 'login-password', 'login-email', 'login-pin'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  });

  // Initialize view
  renderMenuGrid();
});
